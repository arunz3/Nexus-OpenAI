import { useRef, useEffect, useState } from 'react';
import { Loader2, Mic, Activity, Megaphone, Users, PanelLeftOpen, Bell, Mail } from 'lucide-react';
import { cn } from '../lib/utils';
import type { ChatMessage } from '../api';
import { ChatInput } from './ChatInput';
import { MessageItem } from './MessageItem';

interface ChatAreaProps {
    messages: ChatMessage[];
    loading: boolean;
    query: string;
    setQuery: (q: string) => void;
    onSend: () => void;
    isSidebarOpen: boolean;
    onToggleSidebar: () => void;
    pendingUserMsg?: string | null;
    onFileUpload?: (file: File | null) => void;
    selectedFile?: File | null;
    isTemporary: boolean;
    onToggleTemporary: () => void;
    onExport?: () => void;
    onRegenerate?: () => void;
    onConnectSN?: () => void;
    isLight: boolean;
    userName?: string;
}


export function ChatArea({
    messages,
    loading,
    query,
    setQuery,
    onSend,
    isSidebarOpen,
    onToggleSidebar,
    pendingUserMsg,
    onFileUpload,
    selectedFile,
    isTemporary,
    onToggleTemporary,
    onExport,
    onRegenerate,
    onConnectSN,
    isLight,
    userName = 'User'
}: ChatAreaProps) {
    const bottomRef = useRef<HTMLDivElement>(null);
    const [isListening, setIsListening] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);

    const [notifications, setNotifications] = useState<{
        id: number;
        user: string;
        avatar: string;
        message: string;
        time: string;
        type: string;
        unread: boolean;
    }[]>(() => {
        const saved = localStorage.getItem('user_notifications');
        return saved ? JSON.parse(saved) : [];
    });

    const processedMessagesRef = useRef(0);

    // Watch for new incidents in messages
    useEffect(() => {
        if (!loading && messages.length > processedMessagesRef.current) {
            const lastMsg = messages[messages.length - 1];
            if (lastMsg.role === 'bot') {
                const incidentMatch = lastMsg.content.match(/INC\d+/i);
                if (incidentMatch) {
                    const incidentId = incidentMatch[0].toUpperCase();
                    // Check if we already have a notification for this incident to be safe
                    const alreadyNotified = notifications.some(n => n.message.includes(incidentId));

                    if (!alreadyNotified) {
                        const newNotif = {
                            id: Date.now(),
                            user: "ServiceNow",
                            avatar: "/servicenow_logo.png",
                            message: `New Incident created ${incidentId}`,
                            time: "Just now",
                            type: 'incident',
                            unread: true
                        };
                        setNotifications(prev => [newNotif, ...prev]);
                    }
                }
            }
            processedMessagesRef.current = messages.length;
        }
    }, [messages, loading, notifications]);

    useEffect(() => {
        localStorage.setItem('user_notifications', JSON.stringify(notifications));
    }, [notifications]);

    const handleClearNotifications = () => {
        setNotifications([]);
    };

    // Combine real messages with pending message for display
    const displayMessages = [...messages];
    if (pendingUserMsg) {
        displayMessages.push({ role: 'user', content: pendingUserMsg });
    }

    const isChatEmpty = displayMessages.length === 0;

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [displayMessages, loading]);

    const handleVoiceToggle = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert("Speech recognition is not supported in this browser.");
            return;
        }

        if (isListening) {
            setIsListening(false);
            return;
        }

        setIsListening(true);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const win = window as unknown as Window & { webkitSpeechRecognition: any; SpeechRecognition: any };
        const SpeechRecognition = win.webkitSpeechRecognition || win.SpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => {
            const transcript = event.results[0][0].transcript;
            setQuery(transcript);
            setIsListening(false);
        };

        recognition.onend = () => setIsListening(false);
        recognition.start();
    };

    const suggestions = [
        { icon: Activity, label: "Project Status", sub: "What is the current status of the Atlas Phoenix project?" },
        { icon: Megaphone, label: "New Announcements", sub: "Show me the latest company news and Announcements" },
        { icon: Users, label: "Office Directory", sub: "Find contact info for the Support Center in Austin" },
    ];

    return (
        <div className="flex-1 flex flex-col h-full bg-[var(--bg-color)] relative font-sans transition-colors duration-300">

            {/* Top Navigation - Left Side */}
            <div className="absolute top-6 left-6 z-20 flex items-center gap-3">
                {!isSidebarOpen && (
                    <button
                        onClick={onToggleSidebar}
                        className="flex items-center gap-2 p-2.5 bg-[var(--sidebar-bg)] border border-[var(--border-color)] rounded-2xl shadow-sm hover:shadow-md text-[var(--text-color)] opacity-60 hover:opacity-100 transition-all group"
                        title="Open Sidebar"
                    >
                        <PanelLeftOpen className="w-5 h-5" />
                        <span className="text-[10px] font-bold uppercase tracking-widest pr-1">History</span>
                    </button>
                )}

                <div className="flex items-center gap-2 text-[var(--text-color)] text-xs font-bold py-2.5 px-4 bg-[var(--sidebar-bg)] border border-[var(--border-color)] rounded-2xl shadow-sm">
                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isTemporary ? 'bg-zinc-500' : 'bg-[#29BDAB]'}`} />
                    <span className="uppercase tracking-widest">{isTemporary ? 'Temp Chat' : 'Powerede GenAI'}</span>
                </div>
            </div>

            {/* Top Navigation - Right Side */}
            <div className="absolute top-6 right-6 z-20 flex items-center gap-2">
                <div className="relative">
                    <button
                        onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                        className={cn(
                            "relative p-2.5 rounded-xl border shadow-sm hover:shadow-md transition-all flex items-center justify-center min-w-[40px]",
                            isNotificationOpen
                                ? "bg-[var(--text-color)] text-[var(--bg-color)] border-[var(--text-color)]"
                                : "bg-[var(--sidebar-bg)] border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-color)] opacity-60 hover:opacity-100"
                        )}
                        title="Notifications"
                    >
                        <Bell className="w-4.5 h-4.5" />
                        {notifications.some(n => n.unread) && (
                            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-[var(--bg-color)] rounded-full" />
                        )}
                    </button>

                    {isNotificationOpen && (
                        <div className={cn(
                            "absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl shadow-2xl border overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50",
                            isLight ? "bg-white border-black/10 shadow-black/5" : "bg-[#1C1C1E] border-white/10 shadow-black/40"
                        )}>
                            <div className={cn(
                                "px-4 py-3 flex items-center justify-between border-b",
                                isLight ? "bg-black/5 border-black/5" : "bg-white/5 border-white/5"
                            )}>
                                <span className={cn("text-xs font-bold uppercase tracking-widest", isLight ? "text-black/60" : "text-white/60")}>Notifications</span>
                                <div className="flex items-center gap-2">
                                    {notifications.length > 0 && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleClearNotifications();
                                            }}
                                            className="text-[9px] font-black text-[#29BDAB] hover:text-[#22A696] uppercase tracking-widest transition-colors mr-2"
                                        >
                                            Clear All
                                        </button>
                                    )}
                                    <span className="px-2 py-0.5 rounded-full bg-[#29BDAB] text-[8px] font-black text-white uppercase">
                                        {notifications.filter(n => n.unread).length} New
                                    </span>
                                </div>
                            </div>

                            <div className="divide-y divide-[var(--border-color)] max-h-[400px] overflow-y-auto">
                                {notifications.length > 0 ? (
                                    notifications.map(n => (
                                        <div key={n.id} className={cn(
                                            "p-4 flex gap-3 hover:bg-[var(--hover-bg)] transition-colors cursor-pointer group",
                                            n.unread && (isLight ? "bg-blue-500/5" : "bg-blue-500/10")
                                        )}>
                                            <div className="relative shrink-0">
                                                <img src={n.avatar} className="w-10 h-10 rounded-full object-cover" alt={n.user} />
                                                <div className={cn(
                                                    "absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 flex items-center justify-center",
                                                    isLight ? "border-white" : "border-[#1C1C1E]",
                                                    n.type === 'message' ? "bg-teal-500" : (n.type === 'incident' ? "bg-green-500" : "bg-zinc-500")
                                                )}>
                                                    {n.type === 'message' ? <Mail className="w-2.5 h-2.5 text-white" /> : (n.type === 'incident' ? <Activity className="w-2.5 h-2.5 text-white" /> : <Users className="w-2.5 h-2.5 text-white" />)}
                                                </div>
                                            </div>
                                            <div className="flex-1 min-w-0 text-left">
                                                <div className={cn("text-xs leading-relaxed", isLight ? "text-black/80" : "text-white/80")}>
                                                    <span className="font-bold">{n.user}</span> {n.type === 'message' ? 'sent a message' : (n.type === 'incident' ? 'created an incident' : 'started following you')}:
                                                    <span className="opacity-60 block mt-0.5 italic">"{n.message}"</span>
                                                </div>
                                                <div className="text-[9px] font-bold text-[#29BDAB] mt-2 uppercase tracking-tighter opacity-70">{n.time}</div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-10 text-center">
                                        <div className="w-12 h-12 bg-[var(--text-color)]/5 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <Bell className="w-5 h-5 opacity-20" />
                                        </div>
                                        <div className={cn("text-[10px] font-bold uppercase tracking-[0.2em] opacity-30", isLight ? "text-black" : "text-white")}>
                                            All Caught Up
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button className={cn(
                                "w-full py-3 text-[10px] font-bold uppercase tracking-widest border-t transition-colors",
                                isLight ? "bg-black/5 border-black/5 text-black/40 hover:text-black" : "bg-white/5 border-white/5 text-white/40 hover:text-white"
                            )}>
                                View All Activity
                            </button>
                        </div>
                    )}
                </div>

                <button
                    onClick={onToggleTemporary}
                    className={cn(
                        "p-2.5 rounded-xl border shadow-sm hover:shadow-md transition-all flex items-center justify-center min-w-[40px]",
                        isTemporary
                            ? "bg-[var(--text-color)] text-[var(--bg-color)] border-[var(--text-color)]"
                            : "bg-[var(--sidebar-bg)] border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-color)] opacity-60 hover:opacity-100"
                    )}
                    title="Toggle Temporary Chat"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={cn("w-4.5 h-4.5", !isTemporary && "opacity-50")}
                    >
                        <path d="M14 18a2 2 0 0 0-4 0" />
                        <path d="m19 11-2.11-6.657a2 2 0 0 0-2.752-1.148l-1.276.61A2 2 0 0 1 12 4H8.5a2 2 0 0 0-1.925 1.456L5 11" />
                        <path d="M2 11h20" />
                        <circle cx="17" cy="18" r="3" />
                        <circle cx="7" cy="18" r="3" />
                    </svg>
                </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-none pb-32">
                {isChatEmpty ? (
                    <div className="h-full flex flex-col items-center pt-20 sm:pt-32 md:pt-40 p-6 sm:p-10">
                        {/* Hero Section */}
                        <div className="mb-10 flex flex-col items-center animate-in fade-in slide-in-from-top-4 duration-1000">
                            <div className="relative mb-3">
                                <img
                                    src={isLight ? "/logo-light.png" : "/logo-dark.png"}
                                    alt="Powerede"
                                    className="h-12 w-auto object-contain"
                                />
                                <div className="absolute -top-2 -right-6 px-1.5 py-0.5 bg-[#29BDAB] text-[6px] font-black text-white rounded-full tracking-tighter shadow-sm">GenAI</div>
                            </div>
                            <h1 className="text-[var(--text-color)] opacity-40 text-[8px] font-bold tracking-[0.5em] uppercase text-center max-w-xs cursor-default">
                                Powerede GenAI
                            </h1>
                        </div>

                        {/* Centered Input (Empty State) */}
                        <div className="w-full max-w-2xl mb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000">
                            <ChatInput
                                query={query}
                                setQuery={setQuery}
                                onSend={onSend}
                                onVoiceToggle={handleVoiceToggle}
                                isListening={isListening}
                                onFileUpload={onFileUpload!}
                                selectedFile={selectedFile || null}
                                onConnectSN={onConnectSN!}
                            />
                        </div>

                        {/* Suggestions Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl w-full px-4 animate-in fade-in duration-1000 delay-300">
                            {suggestions.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => setQuery(s.label + ": " + s.sub)}
                                    className="text-left bg-[var(--input-bg)]/40 border border-[var(--border-color)] hover:border-[#29BDAB]/40 rounded-2xl p-4 transition-all group hover:bg-[var(--hover-bg)] shadow-sm"
                                >
                                    <div className="flex items-center gap-3 mb-1.5">
                                        <div className="w-7 h-7 bg-[#29BDAB]/5 rounded-lg flex items-center justify-center group-hover:bg-[#29BDAB] group-hover:text-white transition-all text-[#29BDAB]">
                                            <s.icon className="w-3.5 h-3.5" />
                                        </div>
                                        <div className="text-[var(--text-color)] font-bold text-xs transition-colors">{s.label}</div>
                                    </div>
                                    <div className="text-[var(--text-secondary)] text-[10px] leading-snug font-medium line-clamp-2 opacity-60 group-hover:opacity-100">{s.sub}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col pt-24 sm:pt-32">
                        {displayMessages.map((msg, i) => (
                            <MessageItem
                                key={i}
                                msg={msg}
                                modelName="Powerede-Vision"
                                onExport={onExport}
                                onRegenerate={onRegenerate}
                                userName={userName}
                            />
                        ))}

                        {loading && (
                            <div className="w-full py-10">
                                <div className="max-w-4xl mx-auto px-4 md:px-6 flex items-start gap-4 md:gap-5">
                                    <div className="w-10 h-10 rounded-xl bg-[#29BDAB]/90 text-white flex items-center justify-center shrink-0 shadow-lg shadow-[#29BDAB]/10 relative overflow-hidden group">
                                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    </div>

                                    <div className="flex flex-col gap-3 mt-0.5">
                                        <div className="text-[10px] sm:text-[11px] font-black text-[#29BDAB] uppercase tracking-[0.2em] sm:tracking-[0.3em] flex items-center gap-2">
                                            <span className="opacity-80">Thinking</span>
                                            <span className="flex gap-1">
                                                <span className="w-1 h-1 rounded-full bg-[#29BDAB] animate-bounce [animation-delay:-0.3s]" />
                                                <span className="w-1 h-1 rounded-full bg-[#29BDAB] animate-bounce [animation-delay:-0.15s]" />
                                                <span className="w-1 h-1 rounded-full bg-[#29BDAB] animate-bounce" />
                                            </span>
                                        </div>

                                        <div className="space-y-2 pt-1">
                                            <div className="h-2.5 w-64 sm:w-80 bg-[var(--text-color)]/5 rounded-full animate-pulse" />
                                            <div className="h-2.5 w-40 sm:w-48 bg-[var(--text-color)]/5 rounded-full animate-pulse opacity-60" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} className="h-4" />
                    </div>
                )}
            </div>

            {!isChatEmpty && (
                <div className="absolute bottom-6 sm:bottom-10 left-0 right-0 z-30 animate-in slide-in-from-bottom-10 duration-500">
                    <ChatInput
                        query={query}
                        setQuery={setQuery}
                        onSend={onSend}
                        onVoiceToggle={handleVoiceToggle}
                        isListening={isListening}
                        onFileUpload={onFileUpload!}
                        selectedFile={selectedFile || null}
                        onConnectSN={onConnectSN!}
                    />
                </div>
            )}

            {isListening && (
                <div className="fixed inset-0 z-[100] bg-[var(--bg-color)]/80 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
                    <div className="relative mb-8">
                        <div className="absolute inset-0 bg-red-500/20 rounded-full blur-3xl animate-pulse scale-150" />
                        <div className="relative w-24 h-24 sm:w-32 sm:h-32 bg-red-500 rounded-full flex items-center justify-center text-white shadow-2xl animate-bounce">
                            <Mic className="w-8 h-8 sm:w-12 sm:h-12" />
                        </div>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-[var(--text-color)] tracking-tighter mb-2 text-center">Listening...</h2>
                    <button
                        onClick={handleVoiceToggle}
                        className="mt-12 px-8 py-3 bg-[var(--text-color)] text-[var(--bg-color)] rounded-2xl font-bold text-xs uppercase tracking-widest hover:scale-105 transition-all"
                    >
                        Interrupt
                    </button>
                </div>
            )}
        </div>
    );
}
