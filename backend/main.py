from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.chat import router as chat_router
from api.ingest import router as ingest_router
import threading
import time
from datetime import datetime
from services.sharepoint import sharepoint_service
from core.config import settings

app = FastAPI(title="Powerede GenAI Backend")

print(f"LOADING CONFIG: Endpoint='{settings.AZURE_OPENAI_ENDPOINT}', Model='{settings.AZURE_OPENAI_CHAT_DEPLOYMENT}'")

# Background Sync State
sync_state = {
    "last_sync": "Never",
    "status": "Idle",
    "error": None
}

def background_sync_worker():
    # Initial sleep to let the server start
    time.sleep(10)
    while True:
        site_url = settings.SHAREPOINT_SITE_URL
        if site_url:
            try:
                sync_state["status"] = "Running"
                sync_state["error"] = None
                print(f"[{datetime.now()}] BACKGROUND SYNC: Starting for {site_url}")
                sharepoint_service.sync_site(site_url)
                sync_state["last_sync"] = datetime.now().isoformat()
                sync_state["status"] = "Idle"
                print(f"[{datetime.now()}] BACKGROUND SYNC: Completed successfully.")
            except Exception as e:
                sync_state["status"] = "Error"
                sync_state["error"] = str(e)
                print(f"[{datetime.now()}] BACKGROUND SYNC ERROR: {e}")
        else:
            print(f"[{datetime.now()}] BACKGROUND SYNC: No default site configured. Skipping.")
        
        # Sleep for 1 hour
        time.sleep(3600)

@app.on_event("startup")
def start_background_tasks():
    thread = threading.Thread(target=background_sync_worker, daemon=True)
    thread.start()

origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:3000",
    "https://indicators-dash-jewel-shipment.trycloudflare.com"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router, prefix="/api", tags=["Chat"])
app.include_router(ingest_router, prefix="/api", tags=["Ingestion"])

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/api/sync/status")
def get_sync_status():
    return sync_state
