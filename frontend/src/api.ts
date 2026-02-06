import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
});

// Types matched with Backend Pydantic models
export interface SNAuth {
    instance: string;
    username: string;
    password: string;
}

export interface JiraAuth {
    instance: string;
    username: string;
    api_token: string;
}

export interface SessionSummary {
    id: string;
    title: string;
    updated_at: number;
}

export interface ChatMessage {
    role: 'user' | 'bot';
    content: string;
    citations?: string[];
}

export interface ChatResponse {
    answer: string;
    citations: string[];
    session_id: string;
}

// API Methods
export const getHistory = async () => {
    const response = await api.get<SessionSummary[]>('/history');
    return response.data;
};

export const getSession = async (sessionId: string) => {
    const response = await api.get<ChatMessage[]>(`/history/${sessionId}`);
    return response.data;
};

export const deleteSession = async (sessionId: string) => {
    await api.delete(`/history/${sessionId}`);
};

export const clearAllHistory = async () => {
    await api.delete('/history');
};

export const chat = async (
    query: string,
    sessionId?: string,
    model: string = "gpt-4",
    temporary: boolean = false,
    snAuth?: SNAuth,
    jiraAuth?: JiraAuth,
    language: string = "en"
) => {
    const response = await api.post<ChatResponse>('/chat', {
        query,
        session_id: sessionId,
        model,
        temporary,
        sn_auth: snAuth,
        jira_auth: jiraAuth,
        language
    });
    return response.data;
};

export const chatWithFile = async (query: string, file: File, sessionId?: string, model: string = "gpt-4") => {
    const formData = new FormData();
    formData.append("query", query);
    formData.append("file", file);
    formData.append("model", model);
    if (sessionId) {
        formData.append("session_id", sessionId);
    }

    // Axios serialization/params are slightly different for FormData but passing it as body works
    const response = await api.post<ChatResponse>('/chat/file', formData);
    return response.data;
};

export const triggerIndex = async (siteUrl: string) => {
    const response = await api.post('/index', { site_url: siteUrl });
    return response.data;
};

export default api;
