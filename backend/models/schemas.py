from pydantic import BaseModel
from typing import List, Optional, Dict

# --- Chat Models ---
class SNAuth(BaseModel):
    instance: str
    username: str
    password: str

class JiraAuth(BaseModel):
    instance: str
    username: str
    api_token: str

class ChatRequest(BaseModel):
    query: str
    session_id: Optional[str] = None
    model: str = "o4-mini"
    temporary: bool = False
    sn_auth: Optional[SNAuth] = None
    jira_auth: Optional[JiraAuth] = None
    language: str = "en"

class Message(BaseModel):
    role: str
    content: str
    citations: Optional[List[str]] = None

class ChatResponse(BaseModel):
    answer: str
    citations: List[str]
    session_id: str

class SessionSummary(BaseModel):
    id: str
    title: str
    updated_at: float

# --- Ingest Models ---
class IndexRequest(BaseModel):
    site_url: Optional[str] = None
