from fastapi import APIRouter, UploadFile, File, Form
from typing import List
from services.rag import rag_service, history_service
from models.schemas import ChatRequest, ChatResponse, SessionSummary, Message
import uuid
from utils.parsers import parse_file_content

router = APIRouter()

@router.get("/history", response_model=List[SessionSummary])
def get_history():
    return history_service.get_history()

@router.get("/history/{session_id}", response_model=List[Message])
def get_session_history(session_id: str):
    return history_service.get_session_messages(session_id)

@router.delete("/history/{session_id}")
def delete_session(session_id: str):
    history_service.delete_session(session_id)
    return {"status": "deleted"}

@router.delete("/history")
def clear_all_sessions():
    """Clear all chat history"""
    history_service.clear_all_history()
    return {"status": "cleared"}

@router.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest):
    session_id = request.session_id or str(uuid.uuid4())
    sn_auth_dict = request.sn_auth.model_dump() if request.sn_auth else None
    jira_auth_dict = request.jira_auth.model_dump() if request.jira_auth else None
    return rag_service.process_chat(
        request.query, 
        session_id, 
        request.temporary, 
        sn_auth=sn_auth_dict, 
        jira_auth=jira_auth_dict,
        language=request.language
    )

@router.post("/chat/file")
async def chat_file_endpoint(
    session_id: str = Form(None),
    query: str = Form(...),
    model: str = Form("gpt-4"),
    file: UploadFile = File(...)
):
    session_id = session_id or str(uuid.uuid4())
    
    # Read file content
    content = await file.read()
    
    # Parse based on extension
    text_content = parse_file_content(file.filename, content)
    
    if not text_content:
        return {
            "answer": "I couldn't extract any text from this file.",
            "citations": [],
            "session_id": session_id
        }
    
    # Pass to RAG service with file context
    return rag_service.process_chat_with_file(query, session_id, file_context=text_content, filename=file.filename)
