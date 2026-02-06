from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Azure OpenAI Config
    AZURE_OPENAI_API_KEY: str = ""
    AZURE_OPENAI_ENDPOINT: str = ""
    AZURE_OPENAI_API_VERSION: str = "2023-12-01-preview"
    AZURE_OPENAI_CHAT_DEPLOYMENT: str = "gpt-4"
    AZURE_OPENAI_EMBEDDING_DEPLOYMENT: str = "text-embedding-3-small"
    
    # Azure AI Search Config
    AZURE_SEARCH_ENDPOINT: str = ""
    AZURE_SEARCH_KEY: str = ""
    AZURE_SEARCH_INDEX_NAME: str = "sharepoint-index"
    
    # Azure Identity / Entra ID (for SharePoint Indexer)
    AZURE_TENANT_ID: str = ""
    AZURE_CLIENT_ID: str = ""
    AZURE_CLIENT_SECRET: str = ""
    
    # SharePoint Config
    SHAREPOINT_SITE_URL: str = ""
    
    # ServiceNow Config
    SN_INSTANCE: str = ""
    SN_USERNAME: str = ""
    SN_PASSWORD: str = ""

    # Jira Config
    JIRA_INSTANCE: str = ""
    JIRA_USERNAME: str = ""
    JIRA_API_TOKEN: str = ""
    
    # Logic Settings
    MAX_HISTORY: int = 20

settings = Settings()
