import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { SettingsModal } from './components/SettingsModal'; // New Import
import { chat, getHistory, getSession, deleteSession, triggerIndex } from './api';
import type { ChatMessage } from './api';

function App() {
  const queryClient = useQueryClient();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [model, setModel] = useState('gpt-4');
  const [query, setQuery] = useState('');

  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [siteUrl, setSiteUrl] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>(() => {
    return (localStorage.getItem('theme') as any) || 'dark';
  });

  // Theme Effect
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark', 'light');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
    localStorage.setItem('theme', theme);
  }, [theme]);


  // Responsive Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  // Resize listener for sidebar
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsSidebarOpen(true);
      } else {
        // Only close if it was open via large screen
        // But usually on mobile we want it closed by default
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 1. Fetch History
  const { data: sessions = [] } = useQuery({
    queryKey: ['history'],
    queryFn: getHistory
  });

  // 2. Fetch Current Session Messages
  const { data: messages = [], isLoading: isLoadingMessages } = useQuery({
    queryKey: ['session', currentSessionId],
    queryFn: () => getSession(currentSessionId!),
    enabled: !!currentSessionId,
  });

  // 3. Mutation: Send Message
  const chatMutation = useMutation({
    mutationFn: async (userQuery: string) => {
      // Optimistic update logic handles UI, this just sends request
      return await chat(userQuery, currentSessionId || undefined, model);
    },
    onSuccess: (data) => {
      // If new session, set ID
      if (!currentSessionId) {
        setCurrentSessionId(data.session_id);
      }
      // Invalidate queries to refresh history and messages
      queryClient.invalidateQueries({ queryKey: ['history'] });
      queryClient.invalidateQueries({ queryKey: ['session', data.session_id] });
    }
  });

  // 4. Mutation: Delete Session
  const deleteMutation = useMutation({
    mutationFn: deleteSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      if (currentSessionId) setCurrentSessionId(null);
    }
  });

  // 5. Mutation: Indexing
  const indexMutation = useMutation({
    mutationFn: triggerIndex,
    onSuccess: () => alert("Indexing started successfully!"),
    onError: () => alert("Failed to start indexing.")
  });

  const handleSelectSession = (id: string) => {
    setCurrentSessionId(id);
  };

  const handleNewChat = () => {
    setCurrentSessionId(null);
    setModel('gpt-4');
  };

  const handleDeleteSession = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteMutation.mutate(id);
  };

  const handleSend = () => {
    if (!query.trim()) return;

    const userQ = query;
    setQuery('');

    // We rely on React Query's cache + Optimistic Updates or just re-fetch
    // For simplicity, we'll let re-fetch handle it, but to avoid lag 
    // we can manually insert user message into a local temporary state if needed
    // OR we just use the mutation's state. 
    // BUT the standard useQuery flow will only update after response. 
    // Let's implement a simple optimistic append for the User message part.

    const userMsg: ChatMessage = { role: 'user', content: userQ };

    // Manually update cache for immediate feedback
    queryClient.setQueryData(['session', currentSessionId], (old: ChatMessage[] = []) => {
      return [...old, userMsg];
    });

    chatMutation.mutate(userQ);
  };

  const handleIndexSave = (url: string) => {
    setSiteUrl(url);
    if (url && confirm(`Start indexing for SharePoint site: ${url}?`)) {
      indexMutation.mutate(url);
    }
  };

  // Combine real messages with potential optimistic or loading states
  // Actually chatMutation.data could contain the latest answer, but best to rely on invalidate/refetch

  // Handling "Loading" state for the bot response specifically
  const isBotThinking = chatMutation.isPending;

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex h-screen bg-[var(--bg-color)] text-[var(--text-color)] font-sans overflow-hidden transition-colors duration-300 relative">
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewChat={handleNewChat}
        onSelectSession={(id) => {
          handleSelectSession(id);
          if (window.innerWidth <= 768) setIsSidebarOpen(false);
        }}
        onDeleteSession={handleDeleteSession}
        onIndexClick={() => setIsSettingsOpen(true)}
        isOpen={isSidebarOpen}
        onToggle={toggleSidebar}
      />

      <ChatArea
        messages={messages}
        loading={isBotThinking || isLoadingMessages}
        query={query}
        setQuery={setQuery}
        onSend={handleSend}
        model={model}
        setModel={setModel}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={toggleSidebar}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        siteUrl={siteUrl}
        onSaveSiteUrl={handleIndexSave}
        theme={theme}
        onSetTheme={setTheme}
        currentModel={model}
        onSetModel={setModel}
      />
    </div>
  );
}

export default App;
