import pytest
import os
import sys

# Set dummy environment variables BEFORE importing anything from core.config or main
os.environ["AZURE_OPENAI_API_KEY"] = "dummy"
os.environ["AZURE_OPENAI_ENDPOINT"] = "https://dummy.openai.azure.com/"
os.environ["AZURE_SEARCH_ENDPOINT"] = "https://dummy.search.windows.net"
os.environ["AZURE_SEARCH_KEY"] = "dummy"

# Add the backend directory to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient

@pytest.fixture(autouse=True)
def mock_startup_tasks(mocker):
    """Prevent background sync thread from starting during tests."""
    # Mock the startup event or the thread itself
    return mocker.patch("main.start_background_tasks")

@pytest.fixture
def client():
    """Test client for FastAPI app."""
    from main import app
    with TestClient(app) as c:
        yield c

@pytest.fixture
def mock_rag_service(mocker):
    """Fixture to mock the entire RAG service logic."""
    return mocker.patch("services.rag.rag_service")

@pytest.fixture
def mock_history_service(mocker):
    """Fixture to mock the entire history service logic."""
    return mocker.patch("services.rag.history_service")
