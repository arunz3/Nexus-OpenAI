import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
});

// Types matched with Backend Pydantic models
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

export const chat = async (query: string, sessionId?: string, model: string = "gpt-4") => {
    const response = await api.post<ChatResponse>('/chat', {
        query,
        session_id: sessionId,
        model
    });
    return response.data;
};

export const triggerIndex = async (siteUrl: string) => {
    const response = await api.post('/index', { site_url: siteUrl });
    return response.data;
};

export default api;
