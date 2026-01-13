import os
from azure.core.credentials import AzureKeyCredential
from azure.search.documents import SearchClient
from dotenv import load_dotenv

load_dotenv()

def verify_latest_content():
    endpoint = os.getenv("AZURE_SEARCH_ENDPOINT")
    key = os.getenv("AZURE_SEARCH_KEY")
    index_name = os.getenv("AZURE_SEARCH_INDEX_NAME")
    
    client = SearchClient(endpoint, index_name, AzureKeyCredential(key))
    
    # Query for 'Azure Digital Twins' specifically to see what the vector search sees
    query = "Azure Digital Twins"
    print(f"--- Searching index for: '{query}' ---")
    
    try:
        results = client.search(query, top=3, select=["title", "content", "source_url"])
        found = False
        for i, res in enumerate(results):
            found = True
            print(f"\nRESULT {i+1}:")
            print(f"Title: {res.get('title')}")
            print(f"Site: {res.get('site_url')}")
            print(f"Content Snippet: {str(res.get('content'))[:300]}...")
        
        if not found:
            print("No matching documents found in index for this query.")
    except Exception as e:
        print(f"Search failed: {e}")

if __name__ == "__main__":
    verify_latest_content()
