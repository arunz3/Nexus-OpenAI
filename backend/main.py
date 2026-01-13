from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from rag import router as rag_router
from index import router as index_router

app = FastAPI(title="Custom RAG Chatbot API")

origins = [
    "http://localhost:5173", # Vite default
    "http://localhost:5174", # Alternate port
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(rag_router, prefix="/api", tags=["RAG"])
app.include_router(index_router, prefix="/api", tags=["Indexing"])

@app.get("/health")
def health_check():
    return {"status": "ok"}
