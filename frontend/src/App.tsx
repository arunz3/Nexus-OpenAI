import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { SettingsModal } from './components/SettingsModal'; // New Import
import { chat, getHistory, getSession, deleteSession, triggerIndex } from './api';

function App() {
  const queryClient = useQueryClient();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const [query, setQuery] = useState('');

  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [siteUrls, setSiteUrls] = useState<string[]>(['https://powerede.sharepoint.com/sites/AI-SharePoint_POC/SitePages/Home(1).aspx']);
  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light' | 'system') || 'dark';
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

  // Pending state for immediate UI feedback
  const [pendingUserMsg, setPendingUserMsg] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null); // New file state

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
    mutationFn: async ({ userQuery, file }: { userQuery: string; file: File | null }) => {
      // Optimistic update logic handles UI, this just sends request
      if (file) {
        // Dynamic import of chatWithFile to avoid circular deps or just import it at top
        const { chatWithFile } = await import('./api');
        return await chatWithFile(userQuery, file, currentSessionId || undefined, 'o4-mini');
      }
      return await chat(userQuery, currentSessionId || undefined, 'o4-mini');
    },
    onSuccess: (data) => {
      // If new session, set ID
      if (!currentSessionId) {
        setCurrentSessionId(data.session_id);
      }
      // Invalidate queries to refresh history and messages
      queryClient.invalidateQueries({ queryKey: ['history'] });
      queryClient.invalidateQueries({ queryKey: ['session', data.session_id] });
      setPendingUserMsg(null);
      setPendingFile(null); // Clear file on success
    },
    onError: () => {
      setPendingUserMsg(null);
      setPendingFile(null);
      alert("Failed to send message.");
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
    setPendingUserMsg(null);
    setPendingFile(null);
  };

  const handleNewChat = () => {
    setCurrentSessionId(null);
    setPendingUserMsg(null);
    setPendingFile(null);
  };

  const handleDeleteSession = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteMutation.mutate(id);
  };

  const handleSend = () => {
    if (!query.trim() && !pendingFile) return;

    const userQ = query;
    const fileToSend = pendingFile;

    setQuery('');
    // Optimistic feedback: show query. IF checking file, maybe show [File] prefix?
    // For now simple text preview.
    setPendingUserMsg(fileToSend ? `[Attached: ${fileToSend.name}] ${userQ}` : userQ);

    chatMutation.mutate({ userQuery: userQ, file: fileToSend });
  };

  const handleIndexSave = (urls: string[]) => {
    setSiteUrls(urls);
    // Find newly added URL to trigger sync
    const added = urls.find(u => !siteUrls.includes(u));
    if (added && confirm(`Start indexing for newly added site: ${added}?`)) {
      indexMutation.mutate(added);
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
        pendingUserMsg={pendingUserMsg}
        loading={isBotThinking || isLoadingMessages}
        query={query}
        setQuery={setQuery}
        onSend={handleSend}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={toggleSidebar}
        siteUrl={siteUrls.length > 0 ? siteUrls[0] : ''}
        siteCount={siteUrls.length}
        onFileUpload={setPendingFile}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        siteUrls={siteUrls}
        onSaveSiteUrls={handleIndexSave}
        theme={theme}
        onSetTheme={setTheme}
      />
    </div>
  );
}

export default App;
