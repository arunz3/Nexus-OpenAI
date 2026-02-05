def test_health(client):
    """Test health check endpoint."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_sync_status(client):
    """Test sync status endpoint."""
    response = client.get("/api/sync/status")
    assert response.status_code == 200
    data = response.json()
    assert "status" in data
    assert "last_sync" in data
    assert data["status"] in ["Idle", "Running", "Error"]

def test_get_history(client, mocker):
    """Test get chat history."""
    mocker.patch("api.chat.history_service.get_history", return_value=[
        {"id": "test-1", "title": "Test Title", "updated_at": 1600000000}
    ])
    response = client.get("/api/history")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["id"] == "test-1"

def test_get_session_history(client, mocker):
    """Test get messages for a specific session."""
    mocker.patch("api.chat.history_service.get_session_messages", return_value=[
        {"role": "user", "content": "hello", "citations": []},
        {"role": "bot", "content": "hi there", "citations": []}
    ])
    response = client.get("/api/history/test-1")
    assert response.status_code == 200
    assert len(response.json()) == 2
    assert response.json()[0]["role"] == "user"

def test_delete_session(client, mocker):
    """Test deleting a session."""
    mocker.patch("api.chat.history_service.delete_session")
    response = client.delete("/api/history/test-1")
    assert response.status_code == 200
    assert response.json() == {"status": "deleted"}

def test_chat_endpoint(client, mocker):
    """Test standard chat endpoint."""
    mocker.patch("api.chat.rag_service.process_chat", return_value={
        "answer": "This is a test answer.",
        "citations": ["source-1"],
        "session_id": "test-session"
    })
    
    payload = {"query": "test query", "session_id": "test-session", "temporary": False}
    response = client.post("/api/chat", json=payload)
    
    assert response.status_code == 200
    data = response.json()
    assert data["answer"] == "This is a test answer."
    assert "test-session" in data["session_id"]

def test_chat_file_endpoint(client, mocker):
    """Test chat with file endpoint."""
    mocker.patch("api.chat.parse_file_content", return_value="File content text")
    mocker.patch("api.chat.rag_service.process_chat_with_file", return_value={
        "answer": "Answer based on file",
        "citations": [],
        "session_id": "file-session"
    })
    
    files = {"file": ("test.txt", b"dummy content", "text/plain")}
    data = {"query": "what is in this file?", "session_id": "file-session"}
    
    response = client.post("/api/chat/file", data=data, files=files)
    
    assert response.status_code == 200
    assert response.json()["answer"] == "Answer based on file"
