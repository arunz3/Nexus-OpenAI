from fastapi import APIRouter, BackgroundTasks, HTTPException
from services.sharepoint import sharepoint_service
from models.schemas import IndexRequest
from core.config import settings

router = APIRouter()

@router.post("/index")
def trigger_indexing(request: IndexRequest, background_tasks: BackgroundTasks):
    site_url = request.site_url or settings.SHAREPOINT_SITE_URL
    if not site_url:
        raise HTTPException(status_code=400, detail="SharePoint Site URL is required.")
    
    background_tasks.add_task(sharepoint_service.sync_site, site_url)
    return {"message": f"Sync started for: {site_url}"}
