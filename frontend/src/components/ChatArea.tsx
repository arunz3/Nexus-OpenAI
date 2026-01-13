import { useRef, useEffect, useState } from 'react';
import { ChevronDown, Check, Code, BookOpen, Clock, Loader2, Mic, Menu } from 'lucide-react';
import type { ChatMessage } from '../api';
import { ChatInput } from './ChatInput';
import { MessageItem } from './MessageItem';

interface ChatAreaProps {
    messages: ChatMessage[];
    loading: boolean;
    query: string;
    setQuery: (q: string) => void;
    onSend: () => void;
    model: string;
    setModel: (m: string) => void;
    isSidebarOpen: boolean;
    onToggleSidebar: () => void;
}

const MODELS = [
    { id: 'gpt-4', name: 'Zayo-Logic (GPT-4)', description: 'Best for complex reasoning & architectural tasks.' },
    { id: 'gpt-5', name: 'Zayo-Vision (Experimental)', description: 'Next-gen intelligence with multi-modal capabilities.' },
];

export function ChatArea({
    messages,
    loading,
    query,
    setQuery,
    onSend,
    model,
    setModel,
    isSidebarOpen,
    onToggleSidebar
}: ChatAreaProps) {
    const bottomRef = useRef<HTMLDivElement>(null);
    const [showModelMenu, setShowModelMenu] = useState(false);
    const [isListening, setIsListening] = useState(false);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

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

        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setQuery(transcript);
            setIsListening(false);
        };

        recognition.onend = () => setIsListening(false);
        recognition.start();
    };

    const handleFileUpload = (_file: File) => {
        // Prepare for knowledge addition integration
    };

    const currentModelName = MODELS.find(m => m.id === model)?.name || model;

    const suggestions = [
        { icon: Code, label: "Network Fiber Map", sub: "Analyze recent fiber outages in Denver" },
        { icon: BookOpen, label: "Contract Analysis", sub: "Verify SLA terms for Enterprise Clients" },
        { icon: Clock, label: "Bandwidth Trends", sub: "Predict peak traffic for next quarter" },
    ];

    const isChatEmpty = messages.length === 0;

    return (
        <div className="flex-1 flex flex-col h-full bg-[var(--bg-color)] relative font-sans transition-colors duration-300">

            {/* Top Navigation / Model Selector */}
            <div className="absolute top-6 left-6 z-20 flex items-center gap-3">
                {!isSidebarOpen && (
                    <button
                        onClick={onToggleSidebar}
                        className="p-2.5 bg-[var(--sidebar-bg)] border border-[var(--border-color)] rounded-2xl shadow-sm hover:shadow-md text-[var(--text-color)] opacity-60 hover:opacity-100 transition-all"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                )}
                <div className="md:hidden">
                    {isSidebarOpen ? null : (
                        <div className="w-0" /> // Placeholder to keep spacing
                    )}
                </div>

                <div className="relative">
                    <button
                        onClick={() => setShowModelMenu(!showModelMenu)}
                        className="flex items-center gap-2 text-[var(--text-color)] opacity-60 hover:opacity-100 transition-all text-xs font-bold py-2.5 px-4 bg-[var(--sidebar-bg)] border border-[var(--border-color)] rounded-2xl shadow-sm hover:shadow-md"
                    >
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                        <span className="uppercase tracking-widest">{currentModelName}</span>
                        <ChevronDown className="w-3.5 h-3.5 opacity-50" />
                    </button>
                    {showModelMenu && (
                        <div className="absolute top-full left-0 mt-3 w-screen max-w-[calc(100vw-3rem)] sm:w-72 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden py-2 z-50 animate-in fade-in zoom-in-95 duration-200 ring-4 ring-[var(--ring-color)] transition-colors">
                            <div className="px-4 pb-2 pt-1">
                                <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em] px-1 line-clamp-1">Select Model</span>
                            </div>
                            {MODELS.map(m => (
                                <button
                                    key={m.id}
                                    onClick={() => { setModel(m.id); setShowModelMenu(false); }}
                                    className="w-full text-left px-5 py-4 hover:bg-[var(--sidebar-bg)] flex items-center justify-between group transition-colors"
                                >
                                    <div className="flex-1 pr-3">
                                        <div className="text-[var(--text-color)] text-sm font-bold group-hover:text-[var(--color-zayo-orange)] transition-colors">{m.name}</div>
                                        <div className="text-[var(--text-secondary)] text-[10px] uppercase font-semibold tracking-tighter mt-0.5 line-clamp-1">{m.description}</div>
                                    </div>
                                    {model === m.id && <Check className="w-4 h-4 text-[var(--color-zayo-orange)] shrink-0" />}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-none pb-32">
                {isChatEmpty ? (
                    <div className="h-full flex flex-col items-center pt-20 sm:pt-32 md:pt-40 p-6 sm:p-10">

                        {/* Hero Section */}
                        <div className="mb-10 flex flex-col items-center animate-in fade-in slide-in-from-top-4 duration-1000">
                            <div className="relative mb-3">
                                <img
                                    src="https://www.zayo.com/wp-content/uploads/zayo-logo-orange-1920x620.png"
                                    alt="Zayo Logo"
                                    className="h-10 sm:h-12 w-auto brightness-110"
                                />
                                <div className="absolute -top-2 -right-6 px-1.5 py-0.5 bg-orange-500 text-[6px] font-black text-white rounded-full tracking-tighter shadow-sm">GenAI</div>
                            </div>
                            <h1 className="text-[var(--text-color)] opacity-40 text-[8px] font-bold tracking-[0.5em] uppercase text-center max-w-xs cursor-default">
                                Zayo GenAI Node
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
                                onFileUpload={handleFileUpload}
                            />
                        </div>

                        {/* Suggestions Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl w-full px-4 animate-in fade-in duration-1000 delay-300">
                            {suggestions.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => setQuery(s.label + ": " + s.sub)}
                                    className="text-left bg-[var(--input-bg)]/40 border border-[var(--border-color)] hover:border-orange-500/40 rounded-2xl p-4 transition-all group hover:bg-[var(--hover-bg)] shadow-sm"
                                >
                                    <div className="flex items-center gap-3 mb-1.5">
                                        <div className="w-7 h-7 bg-orange-500/5 rounded-lg flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all text-orange-600">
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
                        {messages.map((msg, i) => (
                            <MessageItem key={i} msg={msg} modelName={currentModelName} />
                        ))}

                        {loading && (
                            <div className="w-full py-8 md:py-12 bg-[var(--chat-bot-bg)]/50">
                                <div className="max-w-4xl mx-auto px-4 md:px-6 flex gap-4 md:gap-6">
                                    <div className="w-9 h-9 rounded-xl bg-[var(--color-zayo-orange)] text-white flex items-center justify-center shrink-0 animate-pulse shadow-lg shadow-orange-500/20">
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    </div>
                                    <div className="flex flex-col gap-2 mt-1">
                                        <div className="text-[10px] sm:text-xs font-bold text-orange-500 uppercase tracking-widest animate-pulse">Consulting Institutional Database...</div>
                                        <div className="h-3.5 sm:h-4 w-40 sm:w-48 bg-[var(--input-bg)] rounded-full animate-pulse" />
                                        <div className="h-3.5 sm:h-4 w-24 sm:w-32 bg-[var(--input-bg)] rounded-full animate-pulse opacity-50" />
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
                        onFileUpload={handleFileUpload}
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
                    <p className="text-[10px] sm:text-sm font-bold text-zinc-500 uppercase tracking-[0.2em] sm:tracking-[0.3em] opacity-50 text-center px-4">Transcribing voice query to Zayo GenAI</p>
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
