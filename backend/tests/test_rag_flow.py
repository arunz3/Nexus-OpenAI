import pytest
from services.rag import RagService

@pytest.fixture
def mock_clients(mocker):
    """Fixture to mock Azure OpenAI and Search constructors."""
    mock_oa = mocker.patch("openai.AzureOpenAI")
    mock_search = mocker.patch("services.rag.SearchClient")
    return mock_oa, mock_search

def test_rag_process_chat_success(mocker, mock_clients):
    """Test the full RAG process flow with successful retrieval and generation."""
    mock_oa_class, mock_search_class = mock_clients
    
    # Instance Mocks
    mock_oa_inst = mock_oa_class.return_value
    mock_search_inst = mock_search_class.return_value
    
    # Mock Embeddings
    mock_oa_inst.embeddings.create.return_value = mocker.Mock(data=[mocker.Mock(embedding=[0.1]*1536)])
    
    # Mock Search Results
    mock_search_inst.search.return_value = [
        {"content": "Powerede is a GenAI platform.", "source_url": "https://powerede.com", "title": "Intro"}
    ]
    
    # Mock Chat Completion
    mock_chat_res = mocker.Mock()
    mock_chat_res.choices = [mocker.Mock(message=mocker.Mock(content="Powerede is a GenAI platform."))]
    mock_oa_inst.chat.completions.create.return_value = mock_chat_res
    
    # Execute
    rag = RagService()
    response = rag.process_chat("What is Powerede?", "session-123", temporary=True)
    
    # Verify
    assert response.answer == "Powerede is a GenAI platform."
    assert "https://powerede.com" in response.citations
    assert mock_search_inst.search.called

def test_rag_process_chat_no_search(mocker, mock_clients):
    """Test RAG flow when search client is explicitly disabled in logic."""
    mock_oa_class, mock_search_class = mock_clients
    mock_oa_inst = mock_oa_class.return_value
    
    mock_chat_res = mocker.Mock()
    mock_chat_res.choices = [mocker.Mock(message=mocker.Mock(content="Generic answer."))]
    mock_oa_inst.chat.completions.create.return_value = mock_chat_res
    
    rag = RagService()
    rag.search_client = None # Force disable search
    
    response = rag.process_chat("Hello", "session-456", temporary=True)
    
    assert response.answer == "Generic answer."
    assert not mock_oa_inst.embeddings.create.called
