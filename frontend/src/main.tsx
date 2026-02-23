import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.tsx'

import { PublicClientApplication } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import { msalConfig } from './lib/authConfig';

const msalInstance = new PublicClientApplication(msalConfig);

import React from 'react';

// Simple Error Boundary Component
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-red-500">
          <h1 className="text-2xl font-bold mb-4">Something went wrong.</h1>
          <pre className="bg-gray-100 p-4 rounded overflow-auto max-w-full">
            {this.state.error?.toString()}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const queryClient = new QueryClient();

async function startApp() {
  try {
    const rootElement = document.getElementById('root');
    if (!rootElement) throw new Error("Root element not found");

    // Show initial loading state
    rootElement.innerHTML = '<div style="display:flex;justify-content:center;align-items:center;height:100vh;">Initializing authentication...</div>';

    await msalInstance.initialize();

    // Handle redirect promise
    const tokenResponse = await msalInstance.handleRedirectPromise();
    if (tokenResponse) {
      console.log("Redirect token processed");
      msalInstance.setActiveAccount(tokenResponse.account);
    } else {
      // If no token in response, check if we have active account
      const account = msalInstance.getActiveAccount();
      if (!account) {
        const accounts = msalInstance.getAllAccounts();
        if (accounts.length > 0) {
          msalInstance.setActiveAccount(accounts[0]);
        }
      }
    }

    createRoot(rootElement).render(
      <StrictMode>
        <ErrorBoundary>
          <MsalProvider instance={msalInstance}>
            <QueryClientProvider client={queryClient}>
              <App />
            </QueryClientProvider>
          </MsalProvider>
        </ErrorBoundary>
      </StrictMode>
    );

  } catch (error: any) {
    console.error("Bootstrap Error:", error);
    const rootElement = document.getElementById('root');
    if (rootElement) {
      createRoot(rootElement).render(
        <div style={{ padding: 20, color: 'red' }}>
          <h1>Bootstrap Error</h1>
          <p>Failed to initialize application.</p>
          <pre>{error?.message || error?.toString()}</pre>
          <button onClick={() => { localStorage.clear(); sessionStorage.clear(); window.location.reload(); }} style={{ marginTop: 10, padding: '8px 16px', border: '1px solid currentColor' }}>
            Clear Cache & Reload
          </button>
        </div>
      );
    }
  }
}

// Start the application
startApp();
