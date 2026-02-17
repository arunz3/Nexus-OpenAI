# Powerede GenAI POC - Technical Documentation

## 1. Executive Summary

**Project Name:** Powerede GenAI POC (Proof of Concept)
**Purpose:** To demonstrate a fully autonomous, Retrieval-Augmented Generation (RAG) chatbot capable of:
1.  **Conversational Intelligence:** Answering questions based on internal knowledge (SharePoint, Files).
2.  **Operational Action:** Executing tasks in enterprise systems (ServiceNow, Jira) directly via chat.
3.  **Multi-Modal Interactions:** Handling file uploads and analyzing their content.

This POC showcases the feasibility of moving beyond simple "search bots" to "agentic assistants" that can solve real-world IT support and operational challenges.

---

## 2. High-Level Architecture

The solution uses a modern, decoupled architecture:

*   **Frontend:** A responsive Single Page Application (SPA) built with **React**, **Vite**, and **Tailwind CSS**. It provides a sleek, chat-based interface.
*   **Backend:** A high-performance **FastAPI (Python)** server. It acts as the central orchestrator.
*   **AI Engine:** Powered by **Azure OpenAI** (GPT-4/GPT-4o) for reasoning and **Azure AI Search** for long-term memory (Vector Store).
*   **Integrations:**
    *   **Microsoft Graph API:** For crawling SharePoint Sites and Drives.
    *   **ServiceNow REST API:** for Incident/Catalog management.
    *   **Jira REST API:** For issue tracking.

---

## 3. Core Components & Logic

### 3.1 The "Brain" (Orchestrator) 🧠
*   **Location:** `backend/services/rag.py`
*   **Function:** This service manages the entire conversation flow.
    1.  **Intent Recognition:** It uses OpenAI Function Calling to determine if the user wants to *chat* (RAG) or *do* something (Tool Execution).
    2.  **Context Retrieval:** If it's a question, it queries Azure AI Search for relevant documents.
    3.  **Tool Execution:** If an action is required (e.g., "Create a ticket"), it dynamically executes Python functions that wrapp external APIs.
    4.  **Response Generation:** It synthesizes the retrieved information and tool outputs into a natural language response.

### 3.2 The "Crawler" (Knowledge Ingestion) 🕷️
*   **Location:** `backend/services/sharepoint.py`
*   **Function:** Keeps the AI's knowledge fresh.
    *   **Background Worker:** A dedicated thread (`background_sync_worker` in `main.py`) runs periodically (default: every 1 hour) to check for updates.
    *   **Graph API Integration:** Scans SharePoint Sites for **Pages** (News, Wikis) and **Drives** (PDFs, Word Docs).
    *   **Embedding Pipeline:** Splits content into chunks and generates vector embeddings using Azure OpenAI (`text-embedding-3-small`).
    *   **Atomic Updates:** Uses a "purge and upload" strategy to ensure the search index stays consistent with the source.

### 3.3 The "Hands" (Integrations) 🛠️
*   **ServiceNow:** `backend/services/servicenow.py`
    *   **Capabilities:** Create Incident, Check Status, Search Knowledge Base, Catalog Ordering.
    *   **Auth:** Uses granular username/password authentication for the POC.
*   **Jira:** `backend/services/jira.py`
    *   **Capabilities:** Create Issue, Search Issues (JQL).
    *   **Auth:** Uses API Token authentication.

---

## 4. Key Features Implemented

| Feature | Status | Description |
| :--- | :--- | :--- |
| **RAG Chat** | ✅ Active | Context-aware answers from SharePoint/Files. |
| **File Upload** | ✅ Active | User can drag & drop files; Bot reads and answers questions about them. |
| **ServiceNow Agent** | ✅ Active | Can create incidents, check status, and order catalog items. |
| **Jira Agent** | ✅ Active | Can create and find Jira tickets. |
| **Citations** | ✅ Active | Responses include source links to the original documents. |
| **History** | ⚠️ Basic | Simple file-based JSON storage (`history_store.json`). Not production-ready. |

---

## 5. Setup & Configuration

### Prerequisites
*   **Python 3.9+**
*   **Node.js 18+**
*   **Azure Subscription:** With OpenAI and AI Search resources deployed.
*   **ServiceNow Instance:** Developer instance or Sandbox.

### Backend Configuration (`.env`)
The system requires specific environment variables to function. Ensure these are set in `backend/.env`:

```ini
# Azure OpenAI
AZURE_OPENAI_API_KEY=...
AZURE_OPENAI_ENDPOINT=...
AZURE_OPENAI_CHAT_DEPLOYMENT=gpt-4
AZURE_OPENAI_EMBEDDING_DEPLOYMENT=text-embedding-3-small

# Azure AI Search
AZURE_SEARCH_ENDPOINT=...
AZURE_SEARCH_KEY=...
AZURE_SEARCH_INDEX_NAME=sharepoint-index

# Integrations
SHAREPOINT_SITE_URL=...
SN_INSTANCE=...
SN_USERNAME=...
SN_PASSWORD=...
```

### Running the Application

**1. Start Backend:**
```bash
cd backend
python -m venv venv
# Activate venv (Windows: .\venv\Scripts\activate)
pip install -r requirements.txt
uvicorn main:app --reload
```

**2. Start Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 6. Known Limitations & Roadmap (POC Context)

Since this is a Proof of Concept, several trade-offs were made for speed:

1.  **Authentication:** Currently uses a shared service account or hardcoded credentials for backend integrations. **Production Requirement:** Implement User-Delegated Auth (OAuth2 On-Behalf-Of flow) so actions are performed as the logged-in user.
2.  **Security:** Minimal role-based access control (RBAC). The bot has admin-level access to the configured SharePoint site. **Production Requirement:** Implement Document-Level Security (Security Trimming) in Azure Search.
3.  **Scalability:** The background sync is a simple loop. **Production Requirement:** Move to an Event-Driven architecture (Azure Event Grid) or proper Job Queue (Celery/BullMQ) for reliable crawling.
4.  **History:** Stored in a local JSON file. **Production Requirement:** Move to a proper database (CosmosDB, PostgreSQL).

---

## 7. Developer Notes / Modification Guide

*   **Adding a new Tool:**
    1.  Define the function logic in a new or existing service file (e.g., `services/new_tool.py`).
    2.  Add the tool definition (JSON schema) to `self.tools` in `backend/services/rag.py`.
    3.  Add the execution logic to the `process_chat` loop in `backend/services/rag.py`.
*   **Changing the AI Persona:**
    *   Modify the `system_prompt` variable in `rag.py` to change how the bot behaves (e.g. tone, strictness).
