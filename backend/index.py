from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional
import openai
from azure.core.credentials import AzureKeyCredential
from azure.search.documents import SearchClient
from azure.search.documents.indexes import SearchIndexClient, SearchIndexerClient
from azure.search.documents.indexes.models import (
    SearchIndex,
    SimpleField,
    SearchFieldDataType,
    SearchableField,
    SearchField,
    VectorSearch,
    HnswAlgorithmConfiguration,
    VectorSearchProfile,
    SemanticConfiguration,
    SemanticPrioritizedFields,
    SemanticField,
    SemanticSearch,
    SearchIndexerDataContainer,
    SearchIndexerDataSourceConnection,
    SearchIndexer
)
from config import settings
import uuid
import time

router = APIRouter()

# Initialize Azure OpenAI Client
client = openai.AzureOpenAI(
    api_key=settings.AZURE_OPENAI_API_KEY,
    api_version=settings.AZURE_OPENAI_API_VERSION,
    azure_endpoint=settings.AZURE_OPENAI_ENDPOINT
)

class IndexRequest(BaseModel):
    site_url: Optional[str] = None

def create_index_if_not_exists():
    """Creates the Azure AI Search index with Vector support if it doesn't exist."""
    if not settings.AZURE_SEARCH_ENDPOINT or not settings.AZURE_SEARCH_KEY:
        return
    
    index_client = SearchIndexClient(
        endpoint=settings.AZURE_SEARCH_ENDPOINT,
        credential=AzureKeyCredential(settings.AZURE_SEARCH_KEY)
    )
    
    # Define Schema
    fields = [
        SimpleField(name="id", type=SearchFieldDataType.String, key=True),
        SearchableField(name="content", type=SearchableFieldDataType.String),
        SearchableField(name="title", type=SearchableFieldDataType.String),
        SimpleField(name="source_url", type=SearchFieldDataType.String),
        SearchField(
            name="contentVector",
            type=SearchFieldDataType.Collection(SearchFieldDataType.Single),
            searchable=True,
            vector_search_dimensions=1536, # text-embedding-3-small or ada-002
            vector_search_profile_name="myHnswProfile"
        )
    ]
    
    vector_search = VectorSearch(
        algorithms=[HnswAlgorithmConfiguration(name="myHnswAlgorithm")],
        profiles=[VectorSearchProfile(name="myHnswProfile", algorithm_configuration_name="myHnswAlgorithm")]
    )
    
    index = SearchIndex(
        name=settings.AZURE_SEARCH_INDEX_NAME,
        fields=fields,
        vector_search=vector_search
    )
    
    try:
        index_client.create_or_update_index(index)
        print(f"Index {settings.AZURE_SEARCH_INDEX_NAME} is ready.")
    except Exception as e:
        print(f"Failed to create index: {e}")

async def setup_sharepoint_indexer(site_url: str):
    """
    Configures Azure AI Search SharePoint Indexer.
    Note: Requires SharePoint site permissions and Azure AD App registration.
    """
    create_index_if_not_exists()
    
    indexer_client = SearchIndexerClient(
        endpoint=settings.AZURE_SEARCH_ENDPOINT,
        credential=AzureKeyCredential(settings.AZURE_SEARCH_KEY)
    )
    
    container = SearchIndexerDataContainer(name="allSiteLibraries") # or specific library
    
    # Create Data Source
    data_source_connection = SearchIndexerDataSourceConnection(
        name="sharepoint-datasource",
        type="sharepoint",
        connection_string=f"SharePointSiteUrl={site_url};ApplicationId={settings.AZURE_CLIENT_ID};ApplicationSecret={settings.AZURE_CLIENT_SECRET};TenantId={settings.AZURE_TENANT_ID}",
        container=container
    )
    
    try:
        indexer_client.create_or_update_data_source_connection(data_source_connection)
        
        # Create Indexer
        indexer = SearchIndexer(
            name="sharepoint-indexer",
            data_source_name="sharepoint-datasource",
            target_index_name=settings.AZURE_SEARCH_INDEX_NAME,
            description="Indexer to crawl SharePoint site"
        )
        
        indexer_client.create_or_update_indexer(indexer)
        
        # Run Indexer
        indexer_client.run_indexer("sharepoint-indexer")
        print(f"SharePoint indexer setup and triggered for {site_url}")
        
    except Exception as e:
        print(f"Failed to setup SharePoint indexer: {e}")

@router.post("/index")
async def trigger_indexing(request: IndexRequest, background_tasks: BackgroundTasks):
    if not settings.AZURE_SEARCH_ENDPOINT or not settings.AZURE_SEARCH_KEY:
        raise HTTPException(status_code=500, detail="Azure AI Search credentials not configured.")
        
    site_url = request.site_url or settings.SHAREPOINT_SITE_URL
    if not site_url:
        raise HTTPException(status_code=400, detail="SharePoint Site URL is required.")
        
    background_tasks.add_task(setup_sharepoint_indexer, site_url)
    return {"message": f"SharePoint indexing started for site: {site_url}"}
