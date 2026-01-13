from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict
import openai
from azure.core.credentials import AzureKeyCredential
from azure.search.documents import SearchClient
from azure.search.documents.models import VectorizedQuery
from config import settings
from history_store import history_store
import uuid
import json

router = APIRouter()

# Initialize Azure OpenAI Client
client = openai.AzureOpenAI(
    api_key=settings.AZURE_OPENAI_API_KEY,
    api_version=settings.AZURE_OPENAI_API_VERSION,
    azure_endpoint=settings.AZURE_OPENAI_ENDPOINT
)

def get_search_client():
    if not settings.AZURE_SEARCH_ENDPOINT or not settings.AZURE_SEARCH_KEY:
        return None
    credential = AzureKeyCredential(settings.AZURE_SEARCH_KEY)
    client = SearchClient(
        endpoint=settings.AZURE_SEARCH_ENDPOINT,
        index_name=settings.AZURE_SEARCH_INDEX_NAME,
        credential=credential
    )
    return client

# --- Models ---
class ChatRequest(BaseModel):
    query: str
    session_id: Optional[str] = None
    model: str = "gpt-4"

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

# --- Endpoints ---

@router.get("/history", response_model=List[SessionSummary])
async def get_history():
    return history_store.get_history()

@router.get("/history/{session_id}", response_model=List[Message])
async def get_session_history(session_id: str):
    return history_store.get_session_messages(session_id)

@router.delete("/history/{session_id}")
async def delete_session(session_id: str):
    history_store.delete_session(session_id)
    return {"status": "deleted"}

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    search_client = get_search_client()
    
    session_id = request.session_id or str(uuid.uuid4())
    
    # 1. Save User Message
    history_store.save_message(session_id, "user", request.query)

    citations = []
    context = ""
    
    try:
        # 2. Retrieve Documents (RAG) using Azure AI Search
        if search_client:
            try:
                # Generate embedding for the query
                emb_res = client.embeddings.create(
                    model=settings.AZURE_OPENAI_EMBEDDING_DEPLOYMENT, 
                    input=request.query
                )
                vec = emb_res.data[0].embedding
                
                # Perform vector + text hybrid search
                # Assuming index has 'contentVector' for embeddings and 'content' for text
                vq = VectorizedQuery(vector=vec, k_nearest_neighbors=3, fields="contentVector")
                results = search_client.search(
                    search_text=request.query,
                    vector_queries=[vq],
                    select=["content", "source_url"],
                    top=3
                )
                for res in results:
                    context += f"{res.get('content')}\n\n"
                    # Only add unique citations
                    url = res.get("source_url", "Internal Source")
                    if url not in citations:
                        citations.append(url)
            except Exception as e:
                print(f"Search failed: {e}")
                
        # 3. Generate Answer with OpenAI
        system_prompt = (
            "You are Zayo's Enterprise GenAI Assistant. "
            "You help employees with internal documentation and network information. "
            "Always be professional, concise, and accurate. "
            "If you use context, cite it properly. If you don't know, say so."
        )
        if context:
            system_prompt += f"\n\nINTERNAL CONTEXT:\n{context}"
            
        messages = [{"role": "system", "content": system_prompt}]
        
        # Pull history for conversational context
        full_hist = history_store.get_session_messages(session_id)
        # Limit history to last 10 messages for token efficiency
        recent_msgs = full_hist[-11:] # includes the user message we just added
        for m in recent_msgs:
            messages.append({"role": m["role"], "content": m["content"]})

        completion = client.chat.completions.create(
            model=settings.AZURE_OPENAI_CHAT_DEPLOYMENT,
            messages=messages,
            temperature=0.7
        )
        
        answer = completion.choices[0].message.content
        
        # 4. Save Bot Message
        history_store.save_message(session_id, "bot", answer, citations)

        return ChatResponse(answer=answer, citations=citations, session_id=session_id)

    except Exception as e:
        print(f"Chat Error: {e}")
        error_msg = f"I encountered an error while processing your request. Please try again later."
        return ChatResponse(answer=error_msg, citations=[], session_id=session_id)
