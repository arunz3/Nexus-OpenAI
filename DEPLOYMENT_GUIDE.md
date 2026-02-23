# Powerede GenAI Platform: Deployment Guide (Azure)

This guide outlines the most cost-effective and enterprise-ready ways to deploy the **Powerede GenAI Platform** on Azure, using **Azure DevOps** for automation.

---

## 1. Architecture Overview
To keep costs low while maintaining enterprise security:
*   **Frontend**: Hosted on **Azure Static Web Apps (Free/Standard)**.
*   **Backend**: Hosted on **Azure App Service (B1 Linux)** (FastAPI).
*   **Database**: Chat history is currently stored in `history_store.json` (Local File). *Recommendation: Move to Azure Table Storage or Cosmos DB (Serverless) for production.*
*   **Connectivity**: The Frontend uses a proxy (`/api`) to communicate with the Backend to avoid CORS issues.

---

## 2. Option A: Low-Cost "Lift & Shift" (Recommended)
This is the easiest path for your current structure.

### Component 1: Frontend (Azure Static Web App)
**Cost:** ~$0 - $9 / month (Free tier available)
1.  Create a **Static Web App** in the Azure Portal.
2.  Link it to your **Azure DevOps** repository.
3.  **Proxying**: Create a `staticwebapp.config.json` in your `/frontend` folder to route `/api` to your backend.

### Component 2: Backend (Azure App Service)
**Cost:** ~$13 / month (B1 Basic Linux)
1.  Create a **Linux App Service** with Python 3.9+.
2.  Set the **Startup Command**: `uvicorn main:app --host 0.0.0.0 --port 8000`.
3.  Add your `.env` variables (Azure OpenAI Key, Endpoint, etc.) to the **Environment Variables** (Configuration) section in the Azure Portal.

---

## 3. Option B: Serverless (Lowest Potential Cost)
Best if the app is only used occasionally.
*   **Frontend**: Azure Static Web App.
*   **Backend**: Azure Functions (Python).
    *   *Note: This would require refactoring some `main.py` logic into Azure Function triggers.*

---

## 4. Azure DevOps CI/CD Pipeline
Save this as `azure-pipelines.yml` in your root directory to automate deployment.

```yaml
trigger:
- main

variables:
  azureServiceConnection: 'MyAzureConnection'
  backendAppName: 'powerede-backend'
  frontendAppName: 'powerede-frontend'

stages:
- stage: Build
  jobs:
  - job: Frontend
    steps:
    - task: NodeTool@0
      inputs: { versionSpec: '20.x' }
    - script: |
        cd frontend
        npm install
        npm run build
      displayName: 'Build React Frontend'

  - job: Backend
    steps:
    - task: UsePythonVersion@0
      inputs: { versionSpec: '3.9' }
    - script: |
        cd backend
        python -m venv venv
        source venv/bin/activate
        pip install -r requirements.txt
      displayName: 'Prepare Backend'

- stage: Deploy
  condition: succeeded()
  jobs:
  - deployment: AzureDeploy
    pool: { vmImage: 'ubuntu-latest' }
    environment: 'production'
    strategy:
      runOnce:
        deploy:
          steps:
          - task: AzureWebApp@1
            inputs:
              azureSubscription: $(azureServiceConnection)
              appName: $(backendAppName)
              package: '$(System.DefaultWorkingDirectory)/backend'
```

---

## 5. Bridging the "Two Links" Gap
Currently, you run Frontend on `5173` and Backend on `8000`. 

**In Production:**
1.  The **Frontend URL** (e.g., `powerede-portal.azurestaticapps.net`) will be the only link others use.
2.  Requests to `/api/*` will be handled by the **Static Web App Proxy**, which forwards them to the **Backend URL** (e.g., `powerede-api.azurewebsites.net`).
3.  **CORS**: Ensure your FastAPI backend allows the Static Web App URL in its CORS middleware.

---

## 6. Pre-Deployment Checklist
* [ ] **Update Redirect URIs**: In your Entra ID (Azure AD) app registration, add your production Frontend URL to the allowed Redirect URIs.
* [ ] **Set Environment Variables**: Ensure all keys from your local `.env` are added as "Application Settings" in the Azure App Service.
* [ ] **Secure Secret Management**: For production, move secrets like `AZURE_OPENAI_API_KEY` to **Azure Key Vault**.

---

### Need Help Setting This Up?
I can help you create the specific `staticwebapp.config.json` or the deployment scripts whenever you are ready!
