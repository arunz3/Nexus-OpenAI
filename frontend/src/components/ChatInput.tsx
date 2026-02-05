import { useRef, useEffect, useState } from 'react';
import { Send, Plus, Mic, Paperclip, X, FileText } from 'lucide-react';
import { cn } from '../lib/utils';

interface ChatInputProps {
    query: string;
    setQuery: (q: string) => void;
    onSend: () => void;
    onVoiceToggle: () => void;
    isListening: boolean;
    onFileUpload: (file: File | null) => void;
    selectedFile: File | null;
    onConnectSN: () => void;
}

export function ChatInput({
    query,
    setQuery,
    onSend,
    onVoiceToggle,
    isListening,
    onFileUpload,
    selectedFile,
    onConnectSN
}: ChatInputProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [query]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSend = () => {
        if (!query.trim() && !selectedFile) return;
        onSend();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onFileUpload(file);
        }
    };

    useEffect(() => {
        if (!selectedFile && fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [selectedFile]);

    return (
        <div className="w-full max-w-2xl mx-auto px-4">
            <div className="bg-[var(--input-bg)] border border-[var(--border-color)] rounded-[24px] p-2.5 shadow-xl relative transition-all ring-1 ring-[var(--ring-color)]">

                {/* Selected File Preview */}
                {selectedFile && (
                    <div className="flex items-center gap-2 mb-2 bg-[var(--bg-color)]/50 p-1.5 rounded-lg border border-[var(--border-color)] w-max max-w-full group animate-in slide-in-from-bottom-2">
                        <FileText className="w-3.5 h-3.5 text-[#29BDAB]" />
                        <span className="text-[10px] font-bold truncate max-w-[150px]">{selectedFile.name}</span>
                        <button
                            onClick={() => onFileUpload(null)}
                            className="p-1 hover:bg-[var(--hover-bg)] rounded-full transition-colors"
                        >
                            <X className="w-3 h-3 opacity-50" />
                        </button>
                    </div>
                )}

                <textarea
                    ref={textareaRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask Powerede anything..."
                    className="w-full bg-transparent text-[var(--text-color)] placeholder:text-[var(--text-secondary)] text-sm px-2.5 py-1 outline-none resize-none max-h-[150px] font-medium"
                    rows={1}
                />

                <div className="flex items-center justify-between mt-2 px-1">
                    <div className="flex items-center gap-0.5">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                            accept=".pdf,.txt,.docx"
                        />
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)] transition-all opacity-60 hover:opacity-100"
                            title="Attach Document"
                        >
                            <Paperclip className="w-4 h-4" />
                        </button>
                        <div className="relative">
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className={cn(
                                    "p-2 rounded-full transition-all opacity-60 hover:opacity-100",
                                    isMenuOpen ? "bg-[var(--hover-bg)] text-[var(--text-color)]" : "text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)]"
                                )}
                            >
                                <Plus className={cn("w-4 h-4 transition-transform", isMenuOpen && "rotate-45")} />
                            </button>

                            {/* Connector Menu */}
                            {isMenuOpen && (
                                <div className="absolute bottom-full left-0 mb-2 w-48 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl shadow-2xl overflow-hidden z-50 animate-in slide-in-from-bottom-2 fade-in-0">
                                    <div className="p-1">
                                        <button className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)] rounded-lg flex items-center gap-2 transition-colors">
                                            <span className="w-4 h-4 flex items-center justify-center">🔗</span>
                                            Connect URL
                                        </button>
                                        <button
                                            onClick={() => {
                                                onConnectSN();
                                                setIsMenuOpen(false);
                                            }}
                                            className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)] rounded-lg flex items-center gap-2 transition-colors"
                                        >
                                            <div className="w-4 h-4 rounded shadow-sm overflow-hidden shrink-0">
                                                <img src="/servicenow_logo.png" alt="ServiceNow" className="w-full h-full object-contain" />
                                            </div>
                                            ServiceNow
                                        </button>
                                        <button className="w-full text-left px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)] rounded-lg flex items-center gap-2 transition-colors">
                                            <div className="w-4 h-4 rounded shadow-sm overflow-hidden shrink-0">
                                                <img src="/jira.png" alt="Jira" className="w-full h-full object-contain" />
                                            </div>
                                            Jira Issue
                                        </button>
                                    </div>
                                    <div className="bg-[var(--hover-bg)] px-3 py-1.5 border-t border-[var(--border-color)]">
                                        <p className="text-[9px] text-[var(--text-secondary)] font-bold uppercase tracking-wider text-center">Integrations</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={onVoiceToggle}
                            className={cn(
                                "p-2 rounded-full transition-all",
                                isListening ? "bg-red-500 text-white animate-pulse" : "text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)] opacity-60 hover:opacity-100"
                            )}
                        >
                            <Mic className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleSend}
                            disabled={!query.trim() && !selectedFile}
                            className={cn(
                                "p-2.5 rounded-full transition-all",
                                (query.trim() || selectedFile) ? "bg-[var(--color-powerede-teal)] text-white hover:bg-[var(--color-powerede-teal-hover)] shadow-lg" : "bg-[var(--input-bg)] text-[var(--text-secondary)] opacity-50"
                            )}
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="text-center mt-2.5 text-[8px] font-bold text-[var(--text-secondary)] opacity-30 tracking-[0.3em] uppercase">
                Powerede GenAI Assistant • v2.0
            </div>
        </div>
    );
}
