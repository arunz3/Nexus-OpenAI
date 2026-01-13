import { useState } from 'react';
import {
    Plus,
    Search,
    Settings,
    Trash2,
    X
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { SessionSummary } from '../api';

interface SidebarProps {
    sessions: SessionSummary[];
    currentSessionId: string | null;
    onNewChat: () => void;
    onSelectSession: (id: string) => void;
    onDeleteSession: (e: React.MouseEvent, id: string) => void;
    onIndexClick: () => void;
    isOpen: boolean;
    onToggle: () => void;
}

export function Sidebar({
    sessions,
    currentSessionId,
    onNewChat,
    onSelectSession,
    onDeleteSession,
    onIndexClick,
    isOpen,
    onToggle
}: SidebarProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);

    const filteredSessions = sessions.filter(session =>
        session.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleDeleteClick = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setDeletingSessionId(id);
    };

    const confirmDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        onDeleteSession(e, id);
        setDeletingSessionId(null);
    };

    const cancelDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        setDeletingSessionId(null);
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
                    onClick={onToggle}
                />
            )}

            <div className={cn(
                "fixed md:relative z-50 h-full bg-[var(--sidebar-bg)] border-r border-[var(--border-color)] transition-all duration-300 ease-in-out flex flex-col shrink-0",
                isOpen ? "translate-x-0 w-[280px]" : "-translate-x-full md:translate-x-0 md:w-0 overflow-hidden"
            )}>

                {/* Header / Logo Area */}
                <div className="p-5 flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <img
                            src="https://www.zayo.com/wp-content/uploads/zayo-logo-orange-1920x620.png"
                            alt="Zayo Logo"
                            className="h-6 w-auto object-contain transition-all duration-300 dark:brightness-110"
                        />
                        <span className="text-[10px] font-bold text-[var(--text-secondary)] tracking-widest uppercase ml-0.5 opacity-60">GenAI Assistant</span>
                    </div>
                    <button
                        onClick={onToggle}
                        className="md:hidden p-2 hover:bg-[var(--hover-bg)] rounded-xl text-[var(--text-secondary)]"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Main Actions */}
                <div className="px-3 pb-4 space-y-2">
                    <button
                        onClick={onNewChat}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-[var(--text-color)] bg-[var(--input-bg)] hover:bg-[var(--hover-bg)] rounded-xl transition-all group border border-[var(--border-color)] shadow-sm"
                    >
                        <Plus className="w-4 h-4 text-orange-500" />
                        <span className="font-bold">New Chat</span>
                    </button>

                    {/* Search Input */}
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--text-color)] transition-colors" />
                        <input
                            type="text"
                            placeholder="Search history..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-transparent border border-[var(--border-color)] focus:border-orange-500/50 rounded-xl py-2 pl-9 pr-3 text-xs outline-none text-[var(--text-color)] placeholder:text-[var(--text-secondary)] transition-all"
                        />
                    </div>
                </div>

                {/* Navigation Items */}
                <div className="px-3 pb-4 flex-1 overflow-y-auto scrollbar-none">
                    {/* Filtered Chats List */}
                    <div className="pt-2">
                        <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[var(--text-secondary)] mb-3 opacity-50 flex items-center justify-between">
                            <span>Recent History</span>
                            {searchTerm && <span className="text-[8px] bg-orange-500/10 text-orange-500 px-1.5 py-0.5 rounded-full">{filteredSessions.length}</span>}
                        </div>
                        <div className="space-y-1">
                            {filteredSessions.length > 0 ? (
                                filteredSessions.map((session) => (
                                    <div
                                        key={session.id}
                                        onClick={() => onSelectSession(session.id)}
                                        className={cn(
                                            "group relative flex items-center gap-2 px-3 py-2.5 text-sm rounded-xl cursor-pointer transition-all border border-transparent",
                                            currentSessionId === session.id
                                                ? "bg-[var(--card-bg)] text-[var(--text-color)] font-bold shadow-sm border-[var(--border-color)]"
                                                : "text-[var(--text-color)] opacity-50 hover:bg-[var(--hover-bg)] hover:opacity-100"
                                        )}
                                    >
                                        <div className="truncate flex-1 pr-6 text-xs font-medium">
                                            {session.title}
                                        </div>

                                        {deletingSessionId === session.id ? (
                                            <div className="absolute right-2 flex items-center gap-1.5 animate-in slide-in-from-right-2 duration-200">
                                                <button
                                                    onClick={(e) => confirmDelete(e, session.id)}
                                                    className="p-1 hover:text-red-500 transition-colors"
                                                    title="Confirm"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                                </button>
                                                <button
                                                    onClick={cancelDelete}
                                                    className="p-1 hover:text-[var(--text-color)] transition-colors"
                                                    title="Cancel"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={(e) => handleDeleteClick(e, session.id)}
                                                className="absolute right-2 opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all text-[var(--text-secondary)]"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="px-3 py-10 text-center">
                                    <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest opacity-40">No matches found</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-auto border-t border-[var(--border-color)] p-3">
                    {/* User Profile */}
                    <button
                        onClick={onIndexClick}
                        className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--hover-bg)] transition-all border border-transparent hover:border-[var(--border-color)] group"
                    >
                        <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-orange-600/20 group-hover:scale-105 transition-transform">
                            A
                        </div>
                        <div className="flex-1 text-left">
                            <div className="text-sm font-bold text-[var(--text-color)]">Athul</div>
                            <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">Admin User</div>
                        </div>
                        <Settings className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--text-color)] group-hover:rotate-90 transition-all duration-300" />
                    </button>
                </div>
            </div>
        </>
    );
}
