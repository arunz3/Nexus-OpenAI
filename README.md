# Custom RAG Chatbot with Azure OpenAI

This project is a Proof of Concept (POC) for a Retrieval-Augmented Generation (RAG) chatbot using Azure OpenAI and Azure AI Search. It features a React-based frontend and a FastAPI-based backend.

## Project Structure

- `backend/`: FastAPI server for RAG logic, indexing, and chat history.
- `frontend/`: React + Vite + Tailwind CSS dashboard.

## Features

- **RAG Chatbot**: Powered by Azure OpenAI and Azure AI Search for context-aware responses.
- **ServiceNow Integration**:
    - Create and track incidents.
    - Search Knowledge Base (KB) articles.
    - **Service Catalog**: Browse catalogs, categories, and items.
    - **Order Management**: Directly order catalog items via chat.
    - **Admin Operations**: Create new service catalogs and catalog items.
- **Jira Integration**: Create and search Jira issues.
- **File Analysis**: Upload and chat with PDF, Docx, and CSV files.
- **Multi-language Support**: Seamlessly switch between languages.
- **Modern UI**: Dark mode support, floating chat widget, and responsive design.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [Python](https://www.python.org/) (3.9 or higher)
- [Git](https://git-scm.com/)

---

## 1. Clone the Repository

```bash
git clone <repository-url>
cd POC-OPENAI-GPT
```

---

## 2. Backend Setup

### Create a Virtual Environment
```bash
cd backend
python -m venv venv
```

### Activate the Virtual Environment
- **Windows:**
  ```powershell
  .\venv\Scripts\activate
  ```
- **macOS/Linux:**
  ```bash
  source venv/bin/activate
  ```

### Install Dependencies
```bash
pip install -r requirements.txt
```

### Configure Environment Variables
1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and fill in your Azure credentials:
   - `AZURE_OPENAI_API_KEY`
   - `AZURE_OPENAI_ENDPOINT`
   - `AZURE_SEARCH_ENDPOINT`
   - `AZURE_SEARCH_KEY`
   - etc.

### Run the Backend
```bash
uvicorn main:app --reload
```
The API will be available at `http://localhost:8000`. You can access the API documentation at `http://localhost:8000/docs`.

---

## 3. Frontend Setup

### Install Dependencies
```bash
cd ../frontend
npm install
```

### Run the Frontend
```bash
npm run dev
```
The frontend will be available at `http://localhost:5173`.

---

## Build and Deployment

### Frontend Build
To create a production build of the frontend:
```bash
npm run build
```

### Backend Deployment
The backend can be deployed as an Azure App Service or any containerized environment. Ensure all environment variables from `.env` are configured in the deployment environment.
