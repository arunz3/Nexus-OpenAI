import { useRef, useEffect, useState } from 'react';
import { Ghost, Loader2, Mic, Activity, Megaphone, Users, PanelLeftOpen } from 'lucide-react';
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
    siteCount?: number;
    pendingUserMsg?: string | null;
    onFileUpload?: (file: File | null) => void;
    selectedFile?: File | null;
    isTemporary: boolean;
    onToggleTemporary: () => void;
    onExport?: () => void;
    onRegenerate?: () => void;
}


export function ChatArea({
    messages,
    loading,
    query,
    setQuery,
    onSend,
    isSidebarOpen,
    onToggleSidebar,
    siteCount = 1,
    pendingUserMsg,
    onFileUpload,
    selectedFile,
    isTemporary,
    onToggleTemporary,
    onExport,
    onRegenerate
}: ChatAreaProps) {
    const bottomRef = useRef<HTMLDivElement>(null);
    const [isListening, setIsListening] = useState(false);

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

            {/* Top Navigation / Branding */}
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
                    <span className="uppercase tracking-widest">{isTemporary ? 'Incognito Mode' : 'Powerede GenAI'}</span>
                </div>
            </div>

            {/* Top Navigation - Right Side */}
            <div className="absolute top-6 right-6 z-20 flex items-center gap-2">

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
                    <Ghost className={cn("w-4.5 h-4.5", !isTemporary && "opacity-50")} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-none pb-32">
                {isChatEmpty ? (
                    <div className="h-full flex flex-col items-center pt-20 sm:pt-32 md:pt-40 p-6 sm:p-10">

                        {/* Hero Section */}
                        <div className="mb-10 flex flex-col items-center animate-in fade-in slide-in-from-top-4 duration-1000">
                            <div className="relative mb-3">
                                <img
                                    src="/powerede_logo_full.png"
                                    alt="Powerede"
                                    className="h-12 w-auto object-contain"
                                />
                                <div className="absolute -top-2 -right-6 px-1.5 py-0.5 bg-[#29BDAB] text-[6px] font-black text-white rounded-full tracking-tighter shadow-sm">GenAI</div>
                            </div>
                            <h1 className="text-[var(--text-color)] opacity-40 text-[8px] font-bold tracking-[0.5em] uppercase text-center max-w-xs cursor-default">
                                Powerede GenAI Node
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
                            />
                        ))}

                        {loading && (
                            <div className="w-full py-10">
                                <div className="max-w-4xl mx-auto px-4 md:px-6 flex items-start gap-4 md:gap-5">
                                    {/* Modern Icon Box */}
                                    <div className="w-10 h-10 rounded-xl bg-[#29BDAB]/90 text-white flex items-center justify-center shrink-0 shadow-lg shadow-[#29BDAB]/10 relative overflow-hidden group">
                                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    </div>

                                    {/* Loading Content */}
                                    <div className="flex flex-col gap-3 mt-0.5">
                                        <div className="text-[10px] sm:text-[11px] font-black text-[#29BDAB] uppercase tracking-[0.2em] sm:tracking-[0.3em] flex items-center gap-2">
                                            <span className="opacity-80">Searching. {siteCount > 1 ? `${siteCount} Knowledge Bases` : 'Internal Records'}</span>
                                            <span className="flex gap-1">
                                                <span className="w-1 h-1 rounded-full bg-[#29BDAB] animate-bounce [animation-delay:-0.3s]" />
                                                <span className="w-1 h-1 rounded-full bg-[#29BDAB] animate-bounce [animation-delay:-0.15s]" />
                                                <span className="w-1 h-1 rounded-full bg-[#29BDAB] animate-bounce" />
                                            </span>
                                        </div>

                                        {/* Refined Skeleton Bars */}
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

            {/* Persistent Input (Only when chat is active) */}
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
                    />
                </div>
            )}

            {/* Listening HUD */}
            {isListening && (
                <div className="fixed inset-0 z-[100] bg-[var(--bg-color)]/80 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
                    <div className="relative mb-8">
                        <div className="absolute inset-0 bg-red-500/20 rounded-full blur-3xl animate-pulse scale-150" />
                        <div className="relative w-24 h-24 sm:w-32 sm:h-32 bg-red-500 rounded-full flex items-center justify-center text-white shadow-2xl animate-bounce">
                            <Mic className="w-8 h-8 sm:w-12 sm:h-12" />
                        </div>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-[var(--text-color)] tracking-tighter mb-2 text-center">Listening...</h2>
                    <p className="text-[10px] sm:text-sm font-bold text-zinc-500 uppercase tracking-[0.2em] sm:tracking-[0.3em] opacity-50 text-center px-4">Transcribing voice query to Powerede GenAI</p>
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
