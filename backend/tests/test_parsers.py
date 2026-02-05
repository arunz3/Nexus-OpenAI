from utils.parsers import parse_file_content, chunk_text

def test_parse_text_file():
    """Test parsing a plain text file."""
    content = b"Hello World"
    result = parse_file_content("test.txt", content)
    assert result == "Hello World"

def test_chunk_text_basic():
    """Test basic text chunking."""
    text = "A" * 1000
    # chunk_size 400, overlap 100
    chunks = chunk_text(text, chunk_size=400, overlap=100)
    
    assert len(chunks) > 1
    for chunk in chunks:
        assert len(chunk) <= 400

def test_chunk_text_empty():
    """Test chunking empty text."""
    assert chunk_text("") == []
    assert chunk_text(None) == []

def test_chunk_text_respects_newlines():
    """Test that chunking tries to respect newlines."""
    text = ("Line 1\n" * 50) # 350 chars
    chunks = chunk_text(text, chunk_size=100, overlap=20)
    assert len(chunks) > 1
    # Check that first chunk ends with a newline
    assert chunks[0].endswith("\n") or chunks[0].endswith("Line 1")
