import requests
from requests.auth import HTTPBasicAuth
from core.config import settings
import json

class JiraService:
    def __init__(self, instance_url: str = None, username: str = None, api_token: str = None):
        instance = (instance_url or settings.JIRA_INSTANCE or "").strip().rstrip('/')
        if instance:
            if not instance.startswith(('http://', 'https://')):
                instance = f"https://{instance}"
            # Ensure it ends with .atlassian.net if it's just a subdomain
            from urllib.parse import urlparse
            parsed = urlparse(instance)
            if parsed.netloc and '.' not in parsed.netloc:
                 instance = instance.replace(parsed.netloc, f"{parsed.netloc}.atlassian.net")
        
        self.instance = instance
        # Jira Cloud uses Email + API Token for Basic Auth
        self.auth = HTTPBasicAuth(
            username or settings.JIRA_USERNAME, 
            api_token or settings.JIRA_API_TOKEN
        )
        self.headers = {
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

    def _get_api_url(self, path: str):
        return f"{self.instance}/rest/api/3/{path.lstrip('/')}"

    def create_issue(self, project_key: str, summary: str, description: str, issue_type: str = "Task"):
        """
        Create a new issue in Jira.
        """
        url = self._get_api_url("issue")
        
        # Jira format for description in v3 is complex (ADF). 
        # For simplicity, we'll try v2 if available or construct a simple ADF paragraph.
        # Here is a simple ADF text block
        adf_description = {
            "type": "doc",
            "version": 1,
            "content": [
                {
                    "type": "paragraph",
                    "content": [
                        {
                            "type": "text",
                            "text": description
                        }
                    ]
                }
            ]
        }

        payload = {
            "fields": {
                "project": {
                    "key": project_key
                },
                "summary": summary,
                "description": adf_description,
                "issuetype": {
                    "name": issue_type
                }
            }
        }
        
        try:
            response = requests.post(url, auth=self.auth, headers=self.headers, json=payload, timeout=10)
            # If 400, it might be due to ADF format. 
            if response.status_code == 400:
                print(f"Jira 400 Error: {response.text}")
            
            response.raise_for_status()
            data = response.json()
            return {
                "success": True,
                "key": data.get("key"),
                "id": data.get("id"),
                "message": f"Issue {data.get('key')} created successfully.",
                "link": f"{self.instance}/browse/{data.get('key')}"
            }
        except Exception as e:
            print(f"Jira Create Issue Error: {e}")
            return {"success": False, "error": str(e)}

    def get_issue(self, issue_key: str):
        """Get details of a Jira issue."""
        url = self._get_api_url(f"issue/{issue_key}")
        
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, timeout=10)
            response.raise_for_status()
            data = response.json()
            fields = data.get("fields", {})
            
            return {
                "success": True,
                "key": data.get("key"),
                "summary": fields.get("summary"),
                "status": fields.get("status", {}).get("name"),
                "assignee": fields.get("assignee", {}).get("displayName", "Unassigned"),
                "link": f"{self.instance}/browse/{data.get('key')}"
            }
        except Exception as e:
            print(f"Jira Get Issue Error: {e}")
            return {"success": False, "error": str(e)}

    def search_issues(self, jql: str):
        """Search issues using JQL."""
        url = self._get_api_url(f"search")
        params = {
            "jql": jql,
            "maxResults": 5,
            "fields": "summary,status,assignee"
        }
        
        try:
            response = requests.get(url, auth=self.auth, headers=self.headers, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            issues = data.get("issues", [])
            
            results = []
            for issue in issues:
                fields = issue.get("fields", {})
                results.append({
                    "key": issue.get("key"),
                    "summary": fields.get("summary"),
                    "status": fields.get("status", {}).get("name"),
                    "link": f"{self.instance}/browse/{issue.get('key')}"
                })
            
            return {"success": True, "issues": results}
        except Exception as e:
            print(f"Jira Search Error: {e}")
            return {"success": False, "error": str(e)}

jira_service = JiraService()
