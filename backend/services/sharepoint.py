import requests
import msal
import uuid
import openai
from azure.core.credentials import AzureKeyCredential
from azure.search.documents import SearchClient
from azure.search.documents.indexes import SearchIndexClient
from azure.search.documents.indexes.models import (
    SearchIndex,
    SimpleField,
    SearchField,
    SearchFieldDataType,
    SearchableField,
    VectorSearch,
    HnswAlgorithmConfiguration,
    VectorSearchProfile
)
from core.config import settings
from utils.parsers import parse_file_content

class SharePointService:
    def __init__(self):
        self.settings = settings
        self.oa_client = openai.AzureOpenAI(
            api_key=settings.AZURE_OPENAI_API_KEY,
            api_version=settings.AZURE_OPENAI_API_VERSION,
            azure_endpoint=settings.AZURE_OPENAI_ENDPOINT
        )
        self.search_client = SearchClient(
            endpoint=settings.AZURE_SEARCH_ENDPOINT,
            index_name=settings.AZURE_SEARCH_INDEX_NAME,
            credential=AzureKeyCredential(settings.AZURE_SEARCH_KEY)
        )
        self.index_client = SearchIndexClient(
            endpoint=settings.AZURE_SEARCH_ENDPOINT,
            credential=AzureKeyCredential(settings.AZURE_SEARCH_KEY)
        )

    def _get_access_token(self):
        app = msal.ConfidentialClientApplication(
            self.settings.AZURE_CLIENT_ID,
            authority=f"https://login.microsoftonline.com/{self.settings.AZURE_TENANT_ID}",
            client_credential=self.settings.AZURE_CLIENT_SECRET,
        )
        result = app.acquire_token_for_client(scopes=["https://graph.microsoft.com/.default"])
        if "access_token" in result:
            return result["access_token"]
        else:
            raise Exception(f"Failed to get token: {result.get('error_description')}")

    def create_index_if_not_exists(self):
        """Creates the Azure AI Search index with Vector support if it doesn't exist."""
        if not self.settings.AZURE_SEARCH_ENDPOINT or not self.settings.AZURE_SEARCH_KEY:
            return
        
        fields = [
            SimpleField(name="id", type=SearchFieldDataType.String, key=True),
            SearchableField(name="content", type=SearchFieldDataType.String),
            SearchableField(name="title", type=SearchFieldDataType.String),
            SimpleField(name="source_url", type=SearchFieldDataType.String),
            SimpleField(name="site_url", type=SearchFieldDataType.String, filterable=True),
            SearchField(
                name="contentVector",
                type=SearchFieldDataType.Collection(SearchFieldDataType.Single),
                searchable=True,
                vector_search_dimensions=1536, # text-embedding-3-small
                vector_search_profile_name="myHnswProfile"
            )
        ]
        
        vector_search = VectorSearch(
            algorithms=[HnswAlgorithmConfiguration(name="myHnswAlgorithm")],
            profiles=[VectorSearchProfile(name="myHnswProfile", algorithm_configuration_name="myHnswAlgorithm")]
        )
        
        index = SearchIndex(
            name=self.settings.AZURE_SEARCH_INDEX_NAME,
            fields=fields,
            vector_search=vector_search
        )
        
        try:
            self.index_client.create_or_update_index(index)
            print(f"Index {self.settings.AZURE_SEARCH_INDEX_NAME} is ready.")
        except Exception as e:
            print(f"Failed to create index: {e}")

    def sync_site(self, site_url: str):
        print(f"INFO: Starting SharePoint Sync for: {site_url}")
        self.create_index_if_not_exists()
        
        # Purge old records for this site
        try:
            # Escape single quotes for OData filter
            safe_url = site_url.replace("'", "''")
            results = self.search_client.search("*", select=["id"], filter=f"site_url eq '{safe_url}'", top=1000)
            ids_to_del = [{"id": r["id"]} for r in results]
            if ids_to_del:
                print(f"DEBUG: Purging {len(ids_to_del)} old records for site {site_url}...")
                self.search_client.delete_documents(ids_to_del)
            else:
                print(f"DEBUG: No old records found to purge for site {site_url}.")
        except Exception as e:
            print(f"DEBUG: Purge warning (likely first sync): {e}")

        token = self._get_access_token()
        headers = {"Authorization": f"Bearer {token}"}
        
        # Resolve Site ID
        try:
            # Basic parsing logic for SharePoint URLs
            # URL format: https://tenant.sharepoint.com/sites/SiteName
            parts = site_url.split("//")[1].split("/")
            hostname = parts[0]
            site_path = ""
            if "sites" in parts:
                idx = parts.index("sites")
                if len(parts) > idx + 1:
                    site_path = f"/sites/{parts[idx+1]}"
            if not site_path:
                 site_path = "/" + "/".join(parts[1:]).rstrip('/')

            site_meta_url = f"https://graph.microsoft.com/v1.0/sites/{hostname}:{site_path}"
            resp = requests.get(site_meta_url, headers=headers)
            site_data = resp.json()
            site_id = site_data.get("id")
            
            if not site_id:
                # Fallback search by site name
                site_name = parts[-1] if parts[-1] else (parts[-2] if len(parts) > 1 else "")
                print(f"Info: Site ID not found via path. Searching for site name: {site_name}")
                search_url = f"https://graph.microsoft.com/v1.0/sites?search={site_name}"
                s_resp = requests.get(search_url, headers=headers)
                vals = s_resp.json().get('value', [])
                if vals: 
                    site_id = vals[0]['id']
            
            if not site_id:
                raise Exception(f"Could not resolve Site ID for URL: {site_url}. Metadata Response: {site_data}")
                
            print(f"IndexSync: Resolved Site ID: {site_id}")
        except Exception as e:
            print(f"CRITICAL ERROR RESOLVING SHAREPOINT SITE: {e}")
            return

        valid_docs = []

        # Crawl Drives
        drives_url = f"https://graph.microsoft.com/v1.0/sites/{site_id}/drives"
        drives = requests.get(drives_url, headers=headers).json().get("value", [])
        
        for drive in drives:
            drive_id = drive.get("id")
            items_url = f"https://graph.microsoft.com/v1.0/drives/{drive_id}/root/children"
            items = requests.get(items_url, headers=headers).json().get("value", [])
            queue = list(items)
            
            while queue:
                item = queue.pop(0)
                if "folder" in item:
                    f_url = f"https://graph.microsoft.com/v1.0/drives/{drive_id}/items/{item['id']}/children"
                    children = requests.get(f_url, headers=headers).json().get("value", [])
                    queue.extend(children)
                
                if "file" in item:
                    name = item["name"]
                    web_url = item.get("webUrl")
                    
                    if name.lower().endswith(('.pdf', '.docx', '.txt', '.md', '.pptx')):
                        print(f"Processing: {name}")
                        download_url = item.get("@microsoft.graph.downloadUrl")
                        if not download_url: continue
                        
                        try:
                            content_resp = requests.get(download_url)
                            text_content = parse_file_content(name, content_resp.content)
                            
                            if not text_content or len(text_content.strip()) < 10:
                                continue

                            from utils.parsers import chunk_text
                            chunks = chunk_text(text_content)
                            print(f"DEBUG: Split {name} into {len(chunks)} chunks.")

                            for i, chunk in enumerate(chunks):
                                try:
                                    # Embed each chunk
                                    emb_res = self.oa_client.embeddings.create(
                                        model=self.settings.AZURE_OPENAI_EMBEDDING_DEPLOYMENT,
                                        input=chunk[:8000] # Ensure chunk fits embedding model
                                    )
                                    
                                    valid_docs.append({
                                        "id": str(uuid.uuid4()),
                                        "title": f"{name} (Part {i+1})",
                                        "content": chunk, # Full chunk content
                                        "source_url": web_url,
                                        "site_url": site_url,
                                        "contentVector": emb_res.data[0].embedding
                                    })
                                except Exception as ignored:
                                    print(f"Error embedding chunk {i} of {name}: {ignored}")

                        except Exception as e:
                            print(f"Error processing {name}: {e}")

        # Upload
        if valid_docs:
            print(f"Uploading {len(valid_docs)} documents...")
            self.search_client.upload_documents(valid_docs)
            print("Upload complete.")
        else:
            print("No documents found.")

sharepoint_service = SharePointService()
