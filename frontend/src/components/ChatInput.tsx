import { useRef, useEffect, useState } from 'react';
import { Send, Plus, Mic, Paperclip, X, FileText, AppWindow, Activity, ChevronDown, Check, Cloud } from 'lucide-react';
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
    const [isMenuOpen, setIsMenuOpen] = useState(false); // Keep this
    const [isMentioning, setIsMentioning] = useState(false); // Add this
    const [selectedModel, setSelectedModel] = useState('4o-mini'); // Model selector state
    const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
    const [cursorPosition, setCursorPosition] = useState(0);

    // Tools available for mention
    const tools = [
        { id: 'servicenow', name: 'ServiceNow', icon: Activity, color: 'text-green-500' },
        { id: 'jira', name: 'Jira', icon: FileText, color: 'text-blue-500' },
        { id: 'sharepoint', name: 'SharePoint', icon: AppWindow, color: 'text-cyan-500' },
        { id: 'salesforce', name: 'Salesforce', icon: Cloud, color: 'text-[#00A1E0]' }
    ];

    // Filter tools based on query after @
    const [filteredTools, setFilteredTools] = useState(tools);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [query]);

    // Handle @ mentions
    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value;
        const pos = e.target.selectionStart;
        setQuery(val);
        setCursorPosition(pos);

        // Check if last char typed or recent block is @
        const lastAt = val.lastIndexOf('@', pos);
        if (lastAt !== -1 && lastAt < pos) {
            const textAfterAt = val.substring(lastAt + 1, pos);
            if (!textAfterAt.includes(' ')) {
                setIsMenuOpen(true);
                setIsMentioning(true);
                setFilteredTools(
                    tools.filter(t => t.name.toLowerCase().includes(textAfterAt.toLowerCase()))
                );
                return;
            }
        }
        if (isMentioning) { // Only close if we were previously mentioning
            setIsMenuOpen(false);
            setIsMentioning(false);
        }
    };

    const handleSelectTool = (toolName: string) => {
        const lastAt = query.lastIndexOf('@', cursorPosition);
        if (lastAt !== -1) {
            const before = query.substring(0, lastAt);
            const after = query.substring(cursorPosition);
            setQuery(`${before}@${toolName} ${after}`);
            setIsMenuOpen(false);
            setIsMentioning(false);
            if (textareaRef.current) {
                textareaRef.current.focus();
            }
        }
    };

    const toggleMenu = () => {
        if (isMenuOpen) {
            setIsMenuOpen(false);
            setIsMentioning(false); // Reset mentioning state when closing via plus button
        } else {
            setIsMenuOpen(true);
            setIsMentioning(false); // Ensure not in mentioning mode when opening via plus button
            setFilteredTools(tools); // Show all tools when opening via plus button
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (isMenuOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
            // Basic keyboard nav could go here, for now just allow clicking
            if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredTools.length > 0) {
                    handleSelectTool(filteredTools[0].name);
                }
            }
            return;
        }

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
        <div className="w-full max-w-2xl mx-auto px-4 relative">
            {isMenuOpen && (
                <div className="absolute bottom-full mb-2 left-4 w-48 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl shadow-lg overflow-hidden animate-in slide-in-from-bottom-2 z-50">
                    {/* Tools Section */}
                    {filteredTools.length > 0 && (
                        <>
                            <div className="text-[10px] font-bold uppercase tracking-widest p-2 text-[var(--text-secondary)] bg-[var(--hover-bg)]">Select Tool</div>
                            {filteredTools.map((tool, idx) => (
                                <button
                                    key={tool.id}
                                    onClick={() => handleSelectTool(tool.name)}
                                    className={cn(
                                        "w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-[var(--hover-bg)] transition-colors",
                                        idx === 0 && isMentioning && "bg-[var(--hover-bg)]" // Highlight first if mentioning
                                    )}
                                >
                                    <tool.icon className={cn("w-3.5 h-3.5", tool.color)} />
                                    <span className="text-[var(--text-color)] font-medium">{tool.name}</span>
                                </button>
                            ))}
                        </>
                    )}

                    {/* Integrations Section - Only show if NOT mentioning (typing @) */}
                    {!isMentioning && (
                        <>
                            {filteredTools.length > 0 && <div className="h-px bg-[var(--border-color)] my-1" />}
                            <div className="text-[10px] font-bold uppercase tracking-widest p-2 text-[var(--text-secondary)] bg-[var(--hover-bg)]">Integrations</div>
                            <button className="w-full text-left px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)] flex items-center gap-2 transition-colors">
                                <span className="w-3.5 h-3.5 flex items-center justify-center text-xs">🔗</span>
                                Connect URL
                            </button>
                            <button
                                onClick={() => {
                                    onConnectSN();
                                    setIsMenuOpen(false);
                                }}
                                className="w-full text-left px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)] flex items-center gap-2 transition-colors"
                            >
                                <AppWindow className="w-3.5 h-3.5" />
                                Add Apps / Tools
                            </button>
                        </>
                    )}
                </div>
            )}

            <div className="bg-[var(--input-bg)] border border-[var(--border-color)] rounded-[24px] p-2.5 relative search-glow-container">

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
                    onChange={handleInput}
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
                                onClick={toggleMenu}
                                className={cn(
                                    "p-2 rounded-full transition-all opacity-60 hover:opacity-100",
                                    isMenuOpen ? "bg-[var(--hover-bg)] text-[var(--text-color)]" : "text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)]"
                                )}
                            >
                                <Plus className={cn("w-4 h-4 transition-transform", isMenuOpen && "rotate-45")} />
                            </button>
                        </div>

                        {/* Model Selector */}
                        <div className="relative ml-1 pl-2 border-l border-[var(--border-color)] flex items-center h-5">
                            <button
                                onClick={() => setIsModelMenuOpen(!isModelMenuOpen)}
                                className={cn(
                                    "flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium transition-all select-none group",
                                    "border border-transparent hover:border-[var(--border-color)]",
                                    isModelMenuOpen
                                        ? "bg-[var(--card-bg)] text-[var(--text-color)] shadow-sm border-[var(--border-color)]"
                                        : "text-[var(--text-secondary)] hover:text-[var(--text-color)] hover:bg-[var(--hover-bg)]"
                                )}
                            >
                                <span className={cn("tracking-tight group-hover:text-[var(--text-color)]", selectedModel === '4o-mini' && "text-teal-600 dark:text-teal-400")}>
                                    {selectedModel}
                                </span>
                                <ChevronDown className={cn("w-3 h-3 opacity-50 transition-transform duration-200", isModelMenuOpen && "rotate-180")} />
                            </button>

                            {isModelMenuOpen && (
                                <div className="absolute bottom-full mb-2 left-0 w-48 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl shadow-xl overflow-hidden animate-in slide-in-from-bottom-2 z-50 ring-1 ring-black/5 dark:ring-white/10">
                                    <div className="group">
                                        <button
                                            onClick={() => {
                                                setSelectedModel('4o-mini');
                                                setIsModelMenuOpen(false);
                                            }}
                                            className="w-full text-left px-3 py-2.5 text-xs flex items-center justify-between hover:bg-[var(--hover-bg)] transition-colors relative"
                                        >
                                            <div className="flex flex-col gap-0.5">
                                                <span className="font-semibold text-[var(--text-color)]">4o-mini</span>
                                                <span className="text-[10px] text-[var(--text-secondary)]">Standard enterprise model</span>
                                            </div>
                                            {selectedModel === '4o-mini' && <Check className="w-3.5 h-3.5 text-teal-500" />}
                                        </button>
                                    </div>

                                    <div className="h-px bg-[var(--border-color)] mx-2 my-1 opacity-50" />

                                    <div className="px-3 py-1.5">
                                        <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)] opacity-40 mb-1">Coming Soon</div>

                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center justify-between py-1.5 opacity-40 cursor-not-allowed">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-medium text-[var(--text-color)]">GPT-4.1</span>
                                                    <span className="text-[10px] text-[var(--text-secondary)]">Advanced reasoning</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between py-1.5 opacity-40 cursor-not-allowed">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-medium text-[var(--text-color)]">GPT-5.2</span>
                                                    <span className="text-[10px] text-[var(--text-secondary)]">Next-gen intelligence</span>
                                                </div>
                                            </div>
                                        </div>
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
                Powerede GenAI Assistant • v1.0
            </div>
        </div>
    );
}
