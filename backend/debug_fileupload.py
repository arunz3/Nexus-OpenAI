import requests
import os

# Create a dummy file
filename = "test_upload.txt"
with open(filename, "w") as f:
    f.write("This is a test file content for the Zayo GenAI Assistant. It contains confidential info about Project Alpha.")

url = "http://localhost:8000/api/chat/file"
files = {'file': (filename, open(filename, 'rb'), 'text/plain')}
data = {
    'query': 'What is Project Alpha?',
    'session_id': 'debug-session-123',
    'model': 'gpt-4'
}

try:
    print(f"Sending request to {url}...")
    response = requests.post(url, files=files, data=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
finally:
    # Cleanup
    pass
