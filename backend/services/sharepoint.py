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
        import time
        
        def log(msg):
            try:
                print(msg)
                with open("debug_flow.txt", "a") as f:
                    f.write(f"{msg}\n")
            except: pass

        def embed_with_retry(text_chunk, max_retries=5):
            for attempt in range(max_retries):
                try:
                    return self.oa_client.embeddings.create(
                        model=self.settings.AZURE_OPENAI_EMBEDDING_DEPLOYMENT,
                        input=text_chunk
                    )
                except Exception as e:
                    if "429" in str(e) or "RateLimit" in str(e):
                        wait_time = (2 ** attempt) + 1
                        log(f"WARNING: Rate limit hit. Retrying in {wait_time}s... (Attempt {attempt+1}/{max_retries})")
                        time.sleep(wait_time)
                    else:
                        raise e
            raise Exception("Max retries exceeded for embedding.")

        log(f"INFO: Starting SharePoint Sync for: {site_url}")
        self.create_index_if_not_exists()
        
        try:
            token = self._get_access_token()
            headers = {"Authorization": f"Bearer {token}"}
        except Exception as e:
            log(f"CRITICAL: Failed to get access token: {e}")
            return
        
        # Resolve Site ID and Clean URL
        try:
            parts = site_url.split("//")[1].split("/")
            hostname = parts[0]
            site_path = ""
            if "sites" in parts:
                idx = parts.index("sites")
                if len(parts) > idx + 1:
                    site_path = f"/sites/{parts[idx+1]}"
            if not site_path:
                 site_path = "/" + "/".join(parts[1:]).rstrip('/')

            # Construct the clean root URL (e.g. https://tenant.sharepoint.com/sites/MySite)
            clean_site_url = f"https://{hostname}{site_path}"
            log(f"DEBUG: Normalized Site URL: {clean_site_url}")

            site_meta_url = f"https://graph.microsoft.com/v1.0/sites/{hostname}:{site_path}"
            resp = requests.get(site_meta_url, headers=headers)
            site_data = resp.json()
            site_id = site_data.get("id")
            
            if not site_id:
                # Fallback search by site name
                site_name = parts[-1] if parts[-1] else (parts[-2] if len(parts) > 1 else "")
                log(f"Info: Site ID not found via path. Searching for site name: {site_name}")
                search_url = f"https://graph.microsoft.com/v1.0/sites?search={site_name}"
                s_resp = requests.get(search_url, headers=headers)
                vals = s_resp.json().get('value', [])
                if vals: 
                    site_id = vals[0]['id']
            
            if not site_id:
                raise Exception(f"Could not resolve Site ID for URL: {site_url}. Metadata Response: {site_data}")
                
            log(f"IndexSync: Resolved Site ID: {site_id}")
        except Exception as e:
            log(f"CRITICAL ERROR RESOLVING SHAREPOINT SITE: {e}")
            return
            
        valid_docs = []

        # Use clean_site_url for storage
        storage_site_url = clean_site_url

        # Helper for pagination
        def fetch_all_items(url):
            all_items = []
            while url:
                log(f"DEBUG: Fetching URL: {url}")
                resp = requests.get(url, headers=headers)
                data = resp.json()
                items = data.get("value", [])
                all_items.extend(items)
                url = data.get("@odata.nextLink") # Get next page URL
            return all_items

        # --- Crawl Pages ---
        try:
            log(f"DEBUG: Fetching Site Pages for site ID: {site_id}")
            pages_url = f"https://graph.microsoft.com/v1.0/sites/{site_id}/pages"
            pages = fetch_all_items(pages_url)
            log(f"DEBUG: Found {len(pages)} total pages.")

            embedded_file_items = []
            for page in pages:
                page_id = page.get("id")
                name = page.get("name") or page.get("title") or "Untitled Page"
                web_url = page.get("webUrl")
                
                log(f"Processing Page: {name}")
                # Get full page content with layout expanded
                page_detail_url = f"https://graph.microsoft.com/v1.0/sites/{site_id}/pages/{page_id}/microsoft.graph.sitePage?expand=canvasLayout"
                p_detail_resp = requests.get(page_detail_url, headers=headers)
                page_data = p_detail_resp.json()
                
                # Extract text and also look for embedded file links
                page_text, embedded_files = self._extract_content_from_page(page_data)
                
                if embedded_files:
                    log(f"DEBUG: Found {len(embedded_files)} embedded files in page {name}.")
                    embedded_file_items.extend(embedded_files)

                if page_text and len(page_text.strip()) > 50:
                    from utils.parsers import chunk_text
                    chunks = chunk_text(page_text)
                    log(f"DEBUG: Split page {name} into {len(chunks)} chunks.")

                    for i, chunk in enumerate(chunks):
                        try:
                            # Embed with retry
                            emb_res = embed_with_retry(chunk[:8000])
                            
                            valid_docs.append({
                                "id": str(uuid.uuid4()),
                                "title": f"{name}",
                                "content": chunk,
                                "source_url": web_url,
                                "site_url": storage_site_url,
                                "contentVector": emb_res.data[0].embedding
                            })
                            log(f"Prepared chunk {i+1} for {name}")
                        except Exception as e:
                            log(f"Error embedding page chunk {i} of {name}: {e}")
                else:
                    log(f"Skipping page {name} (text length: {len(page_text.strip()) if page_text else 0})")
        except Exception as e:
            log(f"Error crawling SharePoint pages: {e}")

        # --- Crawl Drives ---
        try:
            drives_url = f"https://graph.microsoft.com/v1.0/sites/{site_id}/drives"
            drives = fetch_all_items(drives_url)
            log(f"DEBUG: Found {len(drives)} drives: {[d.get('name') for d in drives]}")
            
            for drive in drives:
                drive_id = drive.get("id")
                items_url = f"https://graph.microsoft.com/v1.0/drives/{drive_id}/root/children"
                items = fetch_all_items(items_url)
                
                # Merge normal drive items with any embedded files found in this specific drive
                # Note: embedded_files discovery might happen before we know the drive_id, 
                # but usually embedded files in File Viewer have a unique ID we can resolve.
                # For simplicity, we'll just process the queue and if an item is a file, we index it.
                queue = list(items)
                
                # Add embedded files that belong to this drive
                for emb in embedded_file_items:
                    if emb.get("driveId") == drive_id or not emb.get("driveId"):
                        # If driveId is mission, we try to process it here; otherwise match.
                        # This is a bit heuristic but works for most internal links.
                        queue.append(emb)

                while queue:
                    item = queue.pop(0)
                    
                    # If it's an embedded reference from a page, it might lack a downloadUrl
                    # We need to resolve it by fetching the drive item detail
                    if "file" in item and not item.get("@microsoft.graph.downloadUrl"):
                         try:
                             # Resolve the item properly to get the download URL
                             # Graph API handles both item IDs and paths if formatted correctly
                             item_id = item.get("id")
                             if item_id:
                                 l_resp = requests.get(f"https://graph.microsoft.com/v1.0/drives/{drive_id}/items/{item_id}", headers=headers)
                                 item = l_resp.json()
                         except: pass

                    if "folder" in item:
                        f_url = f"https://graph.microsoft.com/v1.0/drives/{drive_id}/items/{item['id']}/children"
                        children = fetch_all_items(f_url)
                        queue.extend(children)
                    
                    if "file" in item:
                        name = item["name"]
                        web_url = item.get("webUrl")
                        
                        if name.lower().endswith(('.pdf', '.docx', '.txt', '.md', '.pptx', '.xlsx', '.xls')):
                            log(f"Processing File: {name}...")
                            download_url = item.get("@microsoft.graph.downloadUrl")
                            if not download_url: continue
                            
                            try:
                                content_resp = requests.get(download_url)
                                text_content = parse_file_content(name, content_resp.content)
                                
                                if not text_content or len(text_content.strip()) < 10:
                                    continue

                                from utils.parsers import chunk_text
                                chunks = chunk_text(text_content)
                                # SAFETY LIMIT: Cap large files to prevent hang
                                if len(chunks) > 50:
                                    log(f"WARNING: File {name} has {len(chunks)} chunks. Capping to 50 for stability.")
                                    chunks = chunks[:50]
                                
                                log(f"DEBUG: Processing {len(chunks)} chunks for {name}...")

                                for i, chunk in enumerate(chunks):
                                    try:
                                        emb_res = embed_with_retry(chunk[:8000])
                                        valid_docs.append({
                                            "id": str(uuid.uuid4()),
                                            "title": f"{name} (Part {i+1})",
                                            "content": chunk, 
                                            "source_url": web_url,
                                            "site_url": storage_site_url,
                                            "contentVector": emb_res.data[0].embedding
                                        })
                                        if (i+1) % 10 == 0: log(f"Progress: {i+1}/{len(chunks)} chunks for {name}")
                                    except Exception as ignored:
                                        log(f"Error embedding chunk {i} of {name}: {ignored}")
                            except Exception as e:
                                log(f"Error processing {name}: {e}")
        except Exception as e:
            log(f"Error crawling drives: {e}")

        # --- Atomic Switch (Purge Then Upload) ---
        if valid_docs:
            log(f"SUCCESS: Prepared {len(valid_docs)} documents/chunks. Starting atomic index update...")
            
            # Purge phase
            storage_site_url_safe = storage_site_url.replace("'", "''")
            site_url_safe = site_url.replace("'", "''")
            
            try:
                for url_to_purge in set([site_url_safe, storage_site_url_safe]):
                    log(f"DEBUG: Purging records for site_url '{url_to_purge}'...")
                    while True:
                        results = self.search_client.search("*", select=["id"], filter=f"site_url eq '{url_to_purge}'", top=1000)
                        ids_to_del = [{"id": r["id"]} for r in results]
                        if ids_to_del:
                            self.search_client.delete_documents(ids_to_del)
                            time.sleep(0.5)
                        else:
                            break
            except Exception as e:
                log(f"WARNING: Purge error: {e}")

            # Upload phase
            batch_size = 50
            for i in range(0, len(valid_docs), batch_size):
                batch = valid_docs[i:i + batch_size]
                log(f"Uploading batch {i//batch_size + 1} ({len(batch)} items)...")
                try:
                    self.search_client.upload_documents(batch)
                    print(f"UPLOADED BATCH {i//batch_size + 1}")
                except Exception as e:
                    log(f"Batch upload FAILED: {e}")
            log("Sync Complete.")
        else:
            log("No documents found. Skipping purge and upload.")

    def _extract_content_from_page(self, page_data: dict) -> tuple[str, list[dict]]:
        """Extracts text content and embedded file references from a SharePoint modern page."""
        text_parts = []
        embedded_files = []
        
        # Add Title
        title = page_data.get("title")
        if title:
            text_parts.append(f"PAGE TITLE: {title}\n")

        # Explore canvasLayout
        layout = page_data.get("canvasLayout")
        if not layout:
            return "\n".join(text_parts), []

        # Helper to process a list of webparts
        def process_webparts(webparts):
            import re
            for wp in webparts:
                wp_type = wp.get("@odata.type", "")
                
                # 1. Text Web Part
                html_source = ""
                text_wp_nested = wp.get("textWebPart")
                if text_wp_nested:
                    html_source = text_wp_nested.get("htmlContent") or text_wp_nested.get("innerHtml")
                
                if not html_source and "#microsoft.graph.textWebPart" in wp_type:
                    html_source = wp.get("innerHtml") or wp.get("htmlContent")

                if html_source:
                    clean_text = re.sub(r'</tr>', '\n', html_source)
                    clean_text = re.sub(r'</td>', ' | ', clean_text)
                    clean_text = re.sub(r'<[^>]*>', ' ', clean_text)
                    clean_text = " ".join(clean_text.split())
                    if clean_text:
                        text_parts.append(clean_text)
                    continue

                # 2. Embedded File Detection (File Viewer / Document)
                # print(f"CHECKING FOR FILE IN: {wp_type}")
                if any(x in wp_type.lower() for x in ["fileviewer", "document"]):
                    file_id = wp.get("uniqueId") or wp.get("id")
                    file_name = wp.get("title") or wp.get("name") or "Embedded Document"
                    file_url = wp.get("serverRelativeUrl") or wp.get("webUrl")
                    
                    if file_id or file_url:
                        # print(f"CORE: Found embedded file {file_name}")
                        embedded_files.append({
                            "id": file_id,
                            "name": file_name,
                            "webUrl": file_url,
                            "file": {} # Mark as file for the sync queue
                        })
                        text_parts.append(f"[ATTACHED DOCUMENT: {file_name}]")

        # Horizontal Sections
        sections = layout.get("horizontalSections", [])
        for section in sections:
            columns = section.get("columns", [])
            for col in columns:
                webparts = col.get("webparts", [])
                process_webparts(webparts)

        # Vertical Section (Sidebar)
        vertical_section = layout.get("verticalSection")
        if vertical_section:
            columns = vertical_section.get("columns", [])
            for col in columns:
                 webparts = col.get("webparts", [])
                 process_webparts(webparts)
        
        extracted = "\n\n".join(text_parts)
        return extracted, embedded_files

sharepoint_service = SharePointService()

sharepoint_service = SharePointService()
