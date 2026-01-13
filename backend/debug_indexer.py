import sys
import logging

# Configure logging to stdout
logging.basicConfig(level=logging.DEBUG, stream=sys.stdout)

try:
    from services.sharepoint import sharepoint_service
except Exception as e:
    print(f"CRITICAL: Failed to import sharepoint_service: {e}")
    sys.exit(1)

# specific site URL from previous context
SITE_URL = "https://powerede.sharepoint.com/sites/AI-SharePoint_POC/SitePages/Home(1).aspx"

print(f"Starting manual sync for: {SITE_URL}")

try:
    sharepoint_service.sync_site(SITE_URL)
    print("Manual sync completed successfully.")
except Exception as e:
    print(f"Manual sync failed: {e}")
    import traceback
    traceback.print_exc()
