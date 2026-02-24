import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useIsAuthenticated, useMsal } from "@azure/msal-react";
import { InteractionStatus } from "@azure/msal-browser";
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { SettingsModal } from './components/SettingsModal';
import { ServiceNowConnectModal } from './components/ServiceNowConnectModal';
import { JiraConnectModal } from './components/JiraConnectModal';
import { ToolsModal } from './components/ToolsModal';
import { chat, getHistory, getSession, deleteSession, triggerIndex, clearAllHistory, type SNAuth, type JiraAuth } from './api';
import { LanguageProvider, useLanguage } from './lib/LanguageContext';
import { ToastProvider } from './components/ui/Toast';
import { showToast } from './lib/toast';

interface MainLayoutProps {
  theme: 'dark' | 'light' | 'system';
  setTheme: (t: 'dark' | 'light' | 'system') => void;
}

function MainLayout({ theme, setTheme }: MainLayoutProps) {

  const queryClient = useQueryClient();
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [isTemporary, setIsTemporary] = useState(false);

  // Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [siteUrls, setSiteUrls] = useState<string[]>(['https://powerede.sharepoint.com/sites/AI-SharePoint_POC/SitePages/Home(1).aspx']);

  // ServiceNow Auth State
  const [snAuth, setSnAuth] = useState<SNAuth | null>(() => {
    const saved = localStorage.getItem('sn_auth');
    return saved ? JSON.parse(saved) : null;
  });
  const [isSNModalOpen, setIsSNModalOpen] = useState(false);

  // Jira Auth State
  const [jiraAuth, setJiraAuth] = useState<JiraAuth | null>(() => {
    const saved = localStorage.getItem('jira_auth');
    return saved ? JSON.parse(saved) : null;
  });
  const [isJiraModalOpen, setIsJiraModalOpen] = useState(false);

  // Tools Modal
  const [isToolsModalOpen, setIsToolsModalOpen] = useState(false);

  const handleDisconnectSN = () => {
    setSnAuth(null);
    localStorage.removeItem('sn_auth');
    showToast("ServiceNow account has been disconnected.", "danger", "Alert!");
  };

  const handleDisconnectJira = () => {
    setJiraAuth(null);
    localStorage.removeItem('jira_auth');
    showToast("Jira Software account has been disconnected.", "danger", "Alert!");
  };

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

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [pendingUserMsg, setPendingUserMsg] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const { data: sessions = [] } = useQuery({
    queryKey: ['history'],
    queryFn: getHistory
  });

  const { data: messages = [], isLoading: isLoadingMessages } = useQuery({
    queryKey: ['session', currentSessionId],
    queryFn: () => getSession(currentSessionId!),
    enabled: !!currentSessionId,
  });

  const { language } = useLanguage();

  const chatMutation = useMutation({
    mutationFn: async ({ userQuery, file }: { userQuery: string; file: File | null }) => {
      if (file) {
        // Use dynamic import for chatWithFile if needed or just use consistent import
        const { chatWithFile } = await import('./api');
        return await chatWithFile(userQuery, file, currentSessionId || undefined, 'o4-mini');
      }
      return await chat(userQuery, currentSessionId || undefined, 'o4-mini', isTemporary, snAuth || undefined, jiraAuth || undefined, language);
    },
    onSuccess: (data) => {
      if (!currentSessionId) {
        setCurrentSessionId(data.session_id);
      }
      queryClient.invalidateQueries({ queryKey: ['history'] });
      queryClient.invalidateQueries({ queryKey: ['session', data.session_id] });
      setPendingUserMsg(null);
      setPendingFile(null);
    },
    onError: () => {
      setPendingUserMsg(null);
      setPendingFile(null);
      alert("Failed to send message.");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      if (currentSessionId) setCurrentSessionId(null);
    }
  });

  const indexMutation = useMutation({
    mutationFn: triggerIndex,
    onSuccess: () => alert("Indexing started successfully!"),
    onError: () => alert("Failed to start indexing.")
  });

  const clearHistoryMutation = useMutation({
    mutationFn: clearAllHistory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      setCurrentSessionId(null);
    }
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
    setPendingUserMsg(fileToSend ? `[Attached: ${fileToSend.name}] ${userQ}` : userQ);

    chatMutation.mutate({ userQuery: userQ, file: fileToSend });
  };

  const handleIndexSave = (urls: string[]) => {
    setSiteUrls(urls);
    const added = urls.find(u => !siteUrls.includes(u));
    if (added && confirm(`Start indexing for newly added site: ${added}?`)) {
      indexMutation.mutate(added);
    }
    showToast("SharePoint site configuration updated successfully.", "success", "Success alert!");
  };

  const isBotThinking = chatMutation.isPending;

  const handleExport = () => {
    if (messages.length === 0) return;
    const text = messages.map(m => `${m.role === 'user' ? 'USER' : 'BOT'}: ${m.content}${m.citations ? '\nSources: ' + m.citations.join(', ') : ''}`).join('\n\n---\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const date = new Date().toISOString().split('T')[0];
    a.download = `Powerede-GenAI-Export-${date}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      setPendingUserMsg(lastUserMsg.content);
      chatMutation.mutate({ userQuery: lastUserMsg.content, file: null });
    }
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const { instance, inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();

  // If MSAL is still initializing, don't show the login page yet to prevent flickering
  if (inProgress !== InteractionStatus.None) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[var(--bg-color)] text-[var(--text-color)]">
        <div className="animate-pulse font-medium text-sm tracking-widest uppercase opacity-40">Verifying session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage theme={theme} />;
  }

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
        onClearHistory={() => {
          if (window.confirm("Are you sure you want to clear ALL chat history?")) {
            clearHistoryMutation.mutate();
          }
        }}
        onIndexClick={() => setIsSettingsOpen(true)}
        isOpen={isSidebarOpen}
        onToggle={toggleSidebar}
        isLight={theme === 'light'}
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
        onFileUpload={setPendingFile}
        selectedFile={pendingFile}
        isTemporary={isTemporary}
        onToggleTemporary={() => setIsTemporary(!isTemporary)}
        onExport={handleExport}
        onRegenerate={handleRegenerate}
        onConnectSN={() => setIsToolsModalOpen(true)}
        isLight={theme === 'light'}
        userName={instance.getActiveAccount()?.name || 'User'}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        siteUrls={siteUrls}
        onSaveSiteUrls={handleIndexSave}
        onSyncSite={(url) => indexMutation.mutate(url)}
        theme={theme}
        onSetTheme={setTheme}
        snConnected={!!snAuth}
        jiraConnected={!!jiraAuth}
        onConnectSN={() => setIsSNModalOpen(true)}
        onConnectJira={() => setIsJiraModalOpen(true)}
        onDisconnectSN={handleDisconnectSN}
        onDisconnectJira={handleDisconnectJira}
      />

      <ServiceNowConnectModal
        isOpen={isSNModalOpen}
        onClose={() => setIsSNModalOpen(false)}
        onConnect={(auth) => {
          setSnAuth(auth);
          localStorage.setItem('sn_auth', JSON.stringify(auth));
          showToast("ServiceNow connected successfully.", "success", "Success alert!");
        }}
        onDisconnect={handleDisconnectSN}
        currentAuth={snAuth}
        isLight={theme === 'light'}
      />

      <JiraConnectModal
        isOpen={isJiraModalOpen}
        onClose={() => setIsJiraModalOpen(false)}
        onConnect={(auth) => {
          setJiraAuth(auth);
          localStorage.setItem('jira_auth', JSON.stringify(auth));
          showToast("Jira Software connected successfully.", "success", "Success alert!");
        }}
        onDisconnect={handleDisconnectJira}
        currentAuth={jiraAuth}
        isLight={theme === 'light'}
      />

      <ToolsModal
        isOpen={isToolsModalOpen}
        onClose={() => setIsToolsModalOpen(false)}
        isLight={theme === 'light'}
        snConnected={!!snAuth}
        jiraConnected={!!jiraAuth}
        onConnectSN={() => setIsSNModalOpen(true)}
        onConnectJira={() => setIsJiraModalOpen(true)}
        onDisconnectSN={handleDisconnectSN}
        onDisconnectJira={handleDisconnectJira}
      />
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light' | 'system') || 'light';
  });

  return (
    <LanguageProvider>
      <ToastProvider>
        <MainLayout theme={theme} setTheme={setTheme} />
      </ToastProvider>
    </LanguageProvider>
  );
}
