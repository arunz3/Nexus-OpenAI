import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Share2, RotateCcw, MoreHorizontal, Mail, BotMessageSquare } from 'lucide-react';
import { cn } from '../lib/utils';
import type { ChatMessage } from '../api';

interface MessageItemProps {
    msg: ChatMessage;
    modelName: string;
    onExport?: () => void;
    onRegenerate?: () => void;
    userName?: string;
}

export function MessageItem({ msg, modelName, onExport, onRegenerate, userName = 'User' }: MessageItemProps) {
    const isBot = msg.role === 'bot';
    const [copied, setCopied] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(msg.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleEmail = () => {
        const subject = encodeURIComponent("Powerede GenAI Response");
        const body = encodeURIComponent(msg.content);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
        setShowMenu(false);
    };

    const getInitials = (name: string) => {
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
        }
        return name.substring(0, Math.min(name.length, 2)).toUpperCase();
    };

    return (
        <div className={cn(
            "w-full py-6 md:py-10 transition-colors group/msg",
            isBot ? "bg-[var(--chat-bot-bg)]/50 backdrop-blur-sm" : ""
        )}>
            <div className="max-w-4xl mx-auto px-4 md:px-6 flex gap-4 md:gap-6">
                {/* Avatar */}
                <div className={cn(
                    "w-9 h-9 flex items-center justify-center shrink-0 mt-0.5 shadow-sm transition-all duration-300 overflow-hidden",
                    isBot ? "bg-[#121820] dark:bg-zinc-800 rounded-xl text-[#29BDAB] shadow-lg shadow-black/5" : "bg-zinc-200 dark:bg-zinc-800 rounded-full"
                )}>
                    {isBot ? (
                        <BotMessageSquare className="w-5 h-5 active:scale-95 transition-transform" />
                    ) : (
                        <span className="font-extrabold text-zinc-800 dark:text-zinc-100 text-[11px] tracking-tight">{getInitials(userName)}</span>
                    )}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-hidden relative">
                    <div className="text-[10px] font-bold text-[var(--text-secondary)] tracking-widest uppercase mb-4 opacity-50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            {isBot ? `GENAI • ${modelName}` : 'USER • YOU'}
                            {isBot && <span className="px-1.5 py-0.5 bg-[var(--input-bg)] border border-[var(--border-color)] rounded text-[8px] text-[var(--text-secondary)]">RAG ENABLED</span>}
                        </div>
                    </div>

                    <div className="prose prose-zinc dark:prose-invert max-w-none text-[var(--text-color)] leading-loose text-[15.5px] font-medium selection:bg-[#29BDAB]/20">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                        </ReactMarkdown>
                    </div>

                    {/* Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-8 flex flex-wrap gap-2">
                            {msg.citations.map((cite, cIdx) => {
                                const isSharePoint = cite.includes('sharepoint.com');
                                const isServiceNow = cite.includes('service-now.com');

                                let label = cite;
                                if (isSharePoint) {
                                    // Try to extract filename or just show SharePoint
                                    const parts = cite.split('/');
                                    label = `SharePoint: ${parts[parts.length - 1] || 'Document'}`;
                                } else if (isServiceNow) {
                                    if (cite.includes('incident.do')) label = "ServiceNow: Incident";
                                    else if (cite.includes('kb_view')) label = "ServiceNow: KB Article";
                                    else if (cite.includes('sc_request.do')) label = "ServiceNow: Request";
                                    else if (cite.includes('servicecatalog_cat_item_view')) label = "ServiceNow: Catalog Item";
                                    else if (cite.includes('sc_cat_item.do')) label = "ServiceNow: Catalog Item (Admin)";
                                    else label = "ServiceNow: Link";
                                }

                                return (
                                    <a
                                        key={cIdx}
                                        href={cite.startsWith('http') ? cite : '#'}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={cn(
                                            "text-[10px] font-bold tracking-wide uppercase px-3 py-2 rounded-xl border max-w-[280px] truncate shadow-sm transition-all active:scale-95 flex items-center gap-2",
                                            isServiceNow
                                                ? "bg-green-500/5 text-green-600 border-green-500/20 hover:border-green-500/40"
                                                : "bg-[var(--card-bg)] text-[var(--text-secondary)] hover:text-[#29BDAB] border-[var(--border-color)] hover:border-[#29BDAB]/30"
                                        )}
                                    >
                                        <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", isServiceNow ? "bg-green-500" : "bg-[#29BDAB]")} />
                                        SOURCE: {label}
                                    </a>
                                );
                            })}
                        </div>
                    )}
                    {/* Action Bar (Bot Only) */}
                    {isBot && (
                        <div className="mt-6 flex items-center gap-1 opacity-0 group-hover/msg:opacity-100 transition-all relative">
                            <button
                                onClick={handleCopy}
                                className="p-2 hover:bg-[var(--hover-bg)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-color)] transition-all flex items-center gap-1.5"
                                title="Copy message"
                            >
                                {copied ? <Check className="w-4 h-4 text-[#29BDAB]" /> : <Copy className="w-4 h-4" />}
                            </button>

                            <button
                                onClick={onExport}
                                className="p-2 hover:bg-[var(--hover-bg)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-color)] transition-all"
                                title="Export"
                            >
                                <Share2 className="w-4 h-4" />
                            </button>
                            <button
                                onClick={onRegenerate}
                                className="p-2 hover:bg-[var(--hover-bg)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-color)] transition-all"
                                title="Regenerate"
                            >
                                <RotateCcw className="w-4 h-4" />
                            </button>
                            <div className="relative">
                                <button
                                    onClick={() => setShowMenu(!showMenu)}
                                    className={cn(
                                        "p-2 hover:bg-[var(--hover-bg)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-color)] transition-all",
                                        showMenu && "bg-[var(--hover-bg)] text-[var(--text-color)]"
                                    )}
                                    title="More actions"
                                >
                                    <MoreHorizontal className="w-4 h-4" />
                                </button>

                                {showMenu && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                                        <div className="absolute left-0 bottom-full mb-2 w-48 bg-[var(--sidebar-bg)] border border-[var(--border-color)] rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                                            <button
                                                onClick={handleEmail}
                                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--hover-bg)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-color)] transition-colors"
                                            >
                                                <Mail className="w-4 h-4" />
                                                Send by Email
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
