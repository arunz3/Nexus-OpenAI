
import os
from dotenv import load_dotenv
from openai import AzureOpenAI

load_dotenv()

api_key = os.getenv("AZURE_OPENAI_API_KEY")
endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
api_version = os.getenv("AZURE_OPENAI_API_VERSION")
deployment = os.getenv("AZURE_OPENAI_CHAT_DEPLOYMENT")

print(f"Testing connection to: {endpoint}")
print(f"Deployment: {deployment}")
print(f"API Version: {api_version}")

client = AzureOpenAI(
    api_key=api_key,
    api_version=api_version,
    azure_endpoint=endpoint
)

try:
    response = client.chat.completions.create(
        model=deployment,
        messages=[{"role": "user", "content": "Hello"}],
        max_completion_tokens=5
    )
    print("Success!")
    print(response.choices[0].message.content)

except Exception as e:
    print(f"Error: {e}")
