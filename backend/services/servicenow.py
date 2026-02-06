import requests
from requests.auth import HTTPBasicAuth
from core.config import settings

class ServiceNowService:
    def __init__(self, instance_url: str = None, username: str = None, password: str = None):
        instance = (instance_url or settings.SN_INSTANCE).strip().rstrip('/')
        if instance:
            # If no scheme, add https://
            if not instance.startswith(('http://', 'https://')):
                instance = f"https://{instance}"
            
            # If it's just an instance ID (no dots), append .service-now.com
            from urllib.parse import urlparse
            parsed = urlparse(instance)
            if parsed.netloc and '.' not in parsed.netloc:
                instance = instance.replace(parsed.netloc, f"{parsed.netloc}.service-now.com")
        
        self.instance = instance
        self.auth = HTTPBasicAuth(username or settings.SN_USERNAME, password or settings.SN_PASSWORD)
        self.headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

    def _get_api_url(self, path: str):
        return f"{self.instance}/api/{path.lstrip('/')}"

    def create_incident(self, short_description: str, description: str, urgency: str = "3", impact: str = "3"):
        """
        Create a new incident in ServiceNow.
        Urgency/Impact: 1=High, 2=Medium, 3=Low
        """
        url = self._get_api_url("now/table/incident")
        payload = {
            "short_description": short_description,
            "description": description,
            "urgency": urgency,
            "impact": impact
        }
        
        try:
            response = requests.post(url, auth=self.auth, headers=self.headers, json=payload, timeout=10)
            response.raise_for_status()
            data = response.json().get("result", {})
            return {
                "success": True,
                "number": data.get("number"),
                "sys_id": data.get("sys_id"),
                "message": f"Incident {data.get('number')} created successfully.",
                "link": f"{self.instance}/nav_to.do?uri=incident.do?sys_id={data.get('sys_id')}"
            }
        except Exception as e:
            print(f"ServiceNow Create Incident Error: {e}")
            return {"success": False, "error": str(e)}

    def get_incident_status(self, number: str):
        """Get the status/state of an incident by its number."""
        url = self._get_api_url(f"now/table/incident?sysparm_query=number={number}&sysparm_limit=1")
        
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            response.raise_for_status()
            results = response.json().get("result", [])
            if not results:
                return {"success": False, "error": f"Incident {number} not found."}
            
            data = results[0]
            # ServiceNow states are often numeric; mapping common ones
            state_map = {
                "1": "New",
                "2": "In Progress",
                "3": "On Hold",
                "6": "Resolved",
                "7": "Closed",
                "8": "Canceled"
            }
            state_val = data.get("state")
            state_text = state_map.get(state_val, state_val)
            
            return {
                "success": True,
                "number": data.get("number"),
                "state": state_text,
                "short_description": data.get("short_description"),
                "assigned_to": data.get("assigned_to", {}).get("display_value", "Unassigned"),
                "link": f"{self.instance}/nav_to.do?uri=incident.do?sys_id={data.get('sys_id')}"
            }
        except Exception as e:
            print(f"ServiceNow Get Status Error: {e}")
            return {"success": False, "error": str(e)}

    def search_kb(self, query: str):
        """Search Knowledge Base articles."""
        # Using the standard table API for kb_knowledge as a base fallback
        # sysparm_query=workflow_state=published^textLIKEquery
        url = self._get_api_url(f"now/table/kb_knowledge?sysparm_query=workflow_state=published^textLIKE{query}^ORshort_descriptionLIKE{query}&sysparm_limit=3")
        
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            response.raise_for_status()
            results = response.json().get("result", [])
            
            articles = []
            for r in results:
                articles.append({
                    "number": r.get("number"),
                    "short_description": r.get("short_description"),
                    "text": r.get("text", "")[:200] + "...",
                    "link": f"{self.instance}/nav_to.do?uri=kb_view.do?sys_kb_id={r.get('sys_id')}"
                })
            
            return {"success": True, "articles": articles}
        except Exception as e:
            print(f"ServiceNow Search KB Error: {e}")
            return {"success": False, "error": str(e)}

    def get_catalog_item_variables(self, catalog_item_id: str):
        """
        Get the variables/options for a specific catalog item.
        Using table: item_option_new
        """
        # Query 1: Get fields (sys_id, name, question_text, type)
        url = self._get_api_url(f"now/table/item_option_new?sysparm_query=cat_item={catalog_item_id}&sysparm_fields=sys_id,name,question_text,type&sysparm_limit=200")
        
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            response.raise_for_status()
            variables = response.json().get("result", [])
            
            # Enrich variables with choices if they are choice type (Type 5 usually, but checking all just in case or simple heuristic)
            # Actually, standard logic is to check type. Type 5=Select Box, 3=Multiple Choice, etc.
            # For simplicity, we can fetch choice options for all returned variables.
            
            final_vars = []
            for var in variables:
                var_data = {
                    "sys_id": var.get("sys_id"),
                    "name": var.get("name"), # internal name
                    "label": var.get("question_text"), # UI label
                    "type": var.get("type"),
                    "choices": []
                }
                
                # Fetch choices for this variable
                choices = self.get_variable_choices(var.get("sys_id"))
                if choices:
                    var_data["choices"] = choices
                    
                final_vars.append(var_data)
                
            return {"success": True, "variables": final_vars}
        except Exception as e:
            print(f"ServiceNow Get Variables Error: {e}")
            return {"success": False, "error": str(e)}

    def get_variable_choices(self, variable_id: str):
        """
        Get choice values for a specific question/variable.
        Using table: question_choice
        """
        url = self._get_api_url(f"now/table/question_choice?sysparm_query=question={variable_id}&sysparm_fields=value,text,label&sysparm_limit=100")
        
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            if response.status_code != 200:
                return []
            
            results = response.json().get("result", [])
            return [{"label": r.get("label") or r.get("text"), "value": r.get("value")} for r in results]
        except Exception:
            return []


    # --- Service Catalog Support ---

    def list_service_catalogs(self):
        """Get list of available service catalogs."""
        url = self._get_api_url("sn_sc/servicecatalog/catalogs")
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"ServiceNow List Catalogs Error: {e}")
            return {"success": False, "error": str(e)}

    def list_categories(self, catalog_sys_id: str = None):
        """Get categories for a specific catalog."""
        params = f"?sysparm_catalog={catalog_sys_id}" if catalog_sys_id else ""
        url = self._get_api_url(f"sn_sc/servicecatalog/categories{params}")
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"ServiceNow List Categories Error: {e}")
            return {"success": False, "error": str(e)}

    def search_catalog_items(self, query: str = None, category_sys_id: str = None):
        """Search or list catalog items."""
        query_params = []
        if query:
            query_params.append(f"sysparm_text={query}")
        if category_sys_id:
            query_params.append(f"sysparm_category={category_sys_id}")
        
        params = "?" + "&".join(query_params) if query_params else ""
        url = self._get_api_url(f"sn_sc/servicecatalog/items{params}")
        
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            response.raise_for_status()
            results = response.json().get("result", [])
            
            items = []
            for res in results:
                items.append({
                    "name": res.get("name"),
                    "short_description": res.get("short_description"),
                    "sys_id": res.get("sys_id"),
                    "link": f"{self.instance}/nav_to.do?uri=com.glideapp.servicecatalog_cat_item_view.do?sysparm_id={res.get('sys_id')}"
                })
            
            return {"success": True, "items": items}
        except Exception as e:
            print(f"ServiceNow Search Catalog Items Error: {e}")
            return {"success": False, "error": str(e)}

    def order_catalog_item(self, item_sys_id: str, variables: dict = None):
        """Order a specific catalog item."""
        url = self._get_api_url(f"sn_sc/servicecatalog/items/{item_sys_id}/order_now")
        payload = {
            "sysparm_quantity": "1"
        }
        if variables:
            payload["variables"] = variables
            
        try:
            response = requests.post(url, auth=self.auth, headers=self.headers, json=payload, timeout=10)
            response.raise_for_status()
            data = response.json().get("result", {})
            return {
                "success": True,
                "request_number": data.get("request_number"),
                "request_id": data.get("request_id"),
                "message": f"Order {data.get('request_number')} submitted successfully.",
                "link": f"{self.instance}/nav_to.do?uri=sc_request.do?sys_id={data.get('request_id')}"
            }
        except Exception as e:
            print(f"ServiceNow Order Item Error: {e}")
            return {"success": False, "error": str(e)}

    def get_catalog_item_details(self, item_sys_id: str):
        """Get details and variables for a catalog item."""
        url = self._get_api_url(f"sn_sc/servicecatalog/items/{item_sys_id}")
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"ServiceNow Item Details Error: {e}")
            return {"success": False, "error": str(e)}

    def create_catalog_item(self, name: str, short_description: str, category_sys_id: str = None, catalog_sys_id: str = None):
        """
        Create a new catalog item (using Table API). 
        Note: This is more of an admin operation.
        """
        url = self._get_api_url("now/table/sc_cat_item")
        payload = {
            "name": name,
            "short_description": short_description,
        }
        if category_sys_id:
            payload["category"] = category_sys_id
        if catalog_sys_id:
            payload["sc_catalogs"] = catalog_sys_id
            
        try:
            response = requests.post(url, auth=self.auth, headers=self.headers, json=payload, timeout=10)
            response.raise_for_status()
            data = response.json().get("result", {})
            return {
                "success": True,
                "name": data.get("name"),
                "sys_id": data.get("sys_id"),
                "message": f"Catalog item '{name}' created successfully.",
                "link": f"{self.instance}/nav_to.do?uri=sc_cat_item.do?sys_id={data.get('sys_id')}"
            }
        except Exception as e:
            print(f"ServiceNow Create Catalog Item Error: {e}")
            return {"success": False, "error": str(e)}

    def create_service_catalog(self, title: str, description: str = ""):
        """Create a new top-level service catalog."""
        url = self._get_api_url("now/table/sc_catalog")
        payload = {
            "title": title,
            "description": description
        }
        try:
            response = requests.post(url, auth=self.auth, headers=self.headers, json=payload, timeout=10)
            response.raise_for_status()
            data = response.json().get("result", {})
            return {
                "success": True,
                "title": data.get("title"),
                "sys_id": data.get("sys_id"),
                "message": f"Service Catalog '{title}' created successfully.",
                "link": f"{self.instance}/nav_to.do?uri=sc_catalog.do?sys_id={data.get('sys_id')}"
            }
        except Exception as e:
            print(f"ServiceNow Create Catalog Error: {e}")
            return {"success": False, "error": str(e)}

servicenow_service = ServiceNowService()
