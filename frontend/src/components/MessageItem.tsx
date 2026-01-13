import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { User } from 'lucide-react';
import { cn } from '../lib/utils';
import type { ChatMessage } from '../api';

interface MessageItemProps {
    msg: ChatMessage;
    modelName: string;
}

export function MessageItem({ msg, modelName }: MessageItemProps) {
    const isBot = msg.role === 'bot';

    return (
        <div className={cn(
            "w-full py-6 md:py-10 transition-colors",
            isBot ? "bg-[var(--chat-bot-bg)]/50 backdrop-blur-sm" : ""
        )}>
            <div className="max-w-4xl mx-auto px-4 md:px-6 flex gap-4 md:gap-6">
                {/* Avatar */}
                <div className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 shadow-sm transition-all text-xs font-bold",
                    isBot
                        ? "bg-[var(--color-zayo-orange)] text-white"
                        : "bg-[var(--card-bg)] border border-[var(--border-color)] text-[var(--text-color)] opacity-60"
                )}>
                    {isBot ? 'Z' : <User className="w-5 h-5" />}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-hidden">
                    <div className="text-[10px] font-bold text-[var(--text-secondary)] tracking-widest uppercase mb-4 opacity-50 flex items-center gap-2">
                        {isBot ? `GENAI • ${modelName}` : 'USER • YOU'}
                        {isBot && <span className="px-1.5 py-0.5 bg-[var(--input-bg)] border border-[var(--border-color)] rounded text-[8px] text-[var(--text-secondary)]">RAG ENABLED</span>}
                    </div>

                    <div className="prose prose-zinc dark:prose-invert max-w-none text-[var(--text-color)] leading-loose text-[15.5px] font-medium selection:bg-orange-500/20">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                        </ReactMarkdown>
                    </div>

                    {/* Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-8 flex flex-wrap gap-2">
                            {msg.citations.map((cite, cIdx) => (
                                <a
                                    key={cIdx}
                                    href={cite.startsWith('http') ? cite : '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-[var(--card-bg)] text-[var(--text-secondary)] hover:text-orange-500 text-[10px] font-bold tracking-wide uppercase px-3 py-2 rounded-xl border border-[var(--border-color)] max-w-[250px] truncate shadow-sm hover:border-orange-500/30 transition-all active:scale-95"
                                >
                                    Source: {cite}
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
