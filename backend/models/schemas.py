from pydantic import BaseModel
from typing import List, Optional, Dict

# --- Chat Models ---
class SNAuth(BaseModel):
    instance: str
    username: str
    password: str

class ChatRequest(BaseModel):
    query: str
    session_id: Optional[str] = None
    model: str = "o4-mini"
    temporary: bool = False
<<<<<<< Updated upstream
=======
    sn_auth: Optional[SNAuth] = None
>>>>>>> Stashed changes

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
