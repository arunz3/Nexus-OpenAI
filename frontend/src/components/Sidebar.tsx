import { useState } from 'react';
import {
    Plus,
    Search,
    Settings,
    Trash2,
    X,
    PanelLeftClose,
    Archive,
    LogOut,
    ChevronUp
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { SessionSummary } from '../api';
import { useLanguage } from '../lib/LanguageContext';
import { useMsal } from "@azure/msal-react";

interface SidebarProps {
    sessions: SessionSummary[];
    currentSessionId: string | null;
    onNewChat: () => void;
    onSelectSession: (id: string) => void;
    onDeleteSession: (e: React.MouseEvent, id: string) => void;
    onClearHistory: () => void;
    onIndexClick: () => void;
    isOpen: boolean;
    onToggle: () => void;
    isLight: boolean;
}

export function Sidebar({
    sessions,
    currentSessionId,
    onNewChat,
    onSelectSession,
    onDeleteSession,
    onClearHistory,
    onIndexClick,
    isOpen,
    onToggle,
    isLight
}: SidebarProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);
    const { t } = useLanguage();
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const { instance } = useMsal();
    const activeAccount = instance.getActiveAccount();

    const [userName, setUserName] = useState(() =>
        activeAccount?.name || localStorage.getItem('user_display_name') || t('you')
    );
    const userEmail = activeAccount?.username || '';

    // Listen for profile updates
    useState(() => {
        const handleProfileUpdate = () => {
            const storedName = localStorage.getItem('user_display_name');
            if (storedName) setUserName(storedName);
        };
        window.addEventListener('user_profile_updated', handleProfileUpdate);
        return () => window.removeEventListener('user_profile_updated', handleProfileUpdate);
    });

    const getInitials = (name: string) => {
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
        }
        return name.substring(0, Math.min(name.length, 2)).toUpperCase();
    };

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
                            src={isLight ? "/logo-light.png" : "/logo-dark.png"}
                            alt="Powerede"
                            className="h-8 w-auto object-contain"
                        />
                        <span className="text-[10px] font-bold text-[var(--text-secondary)] tracking-widest uppercase ml-0.5 opacity-60">{t('genai_assistant')}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={onToggle}
                            className="hidden md:flex p-2 hover:bg-[var(--hover-bg)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-color)] transition-colors"
                            title="Collapse Sidebar"
                        >
                            <PanelLeftClose className="w-5 h-5" />
                        </button>
                        <button
                            onClick={onToggle}
                            className="md:hidden p-2 hover:bg-[var(--hover-bg)] rounded-xl text-[var(--text-secondary)]"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* New Chat Button */}
                <div className="px-3 pb-3">
                    <button
                        onClick={onNewChat}
                        className="w-full h-11 bg-[#29BDAB] hover:bg-[#25aa9a] text-white rounded-xl shadow-lg shadow-[#29BDAB]/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] group relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:translate-x-full transition-transform duration-700 ease-in-out -translate-x-full" />
                        <Plus className="w-4 h-4 font-bold" />
                        <span className="font-bold text-[13px] tracking-wide uppercase">{t('new_chat')}</span>
                    </button>
                </div>

                {/* Search */}
                <div className="px-3 pb-4">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-secondary)] group-focus-within:text-[#29BDAB] transition-colors" />
                        <input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={t('search')}
                            className="w-full bg-[var(--input-bg)] h-9 pl-9 pr-3 rounded-xl border border-[var(--border-color)] text-[var(--text-color)] text-xs font-medium placeholder:text-[var(--text-secondary)] outline-none focus:border-[#29BDAB]/50 focus:bg-[var(--input-focus-bg)] transition-all"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-[var(--border-color)] px-3">
                    {/* Recent Chats Section */}
                    <div className="mb-6">
                        <div className="flex items-center justify-between px-2 mb-2">
                            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest opacity-60">{t('recents')}</span>
                            {sessions.length > 0 && (
                                <button
                                    onClick={onClearHistory}
                                    className="p-1.5 hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-500 rounded-lg transition-colors text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 group"
                                    title={t('clear_history')}
                                >
                                    <Trash2 className="w-3 h-3 group-hover:animate-bounce" />
                                    <span>Clear</span>
                                </button>
                            )}
                        </div>

                        <div className="flex flex-col gap-1">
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
                                    <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest opacity-40">{t('no_matches')}</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-auto border-t border-[var(--border-color)] p-3 relative">
                    {/* User Profile Menu */}
                    {isProfileMenuOpen && (
                        <div className="absolute bottom-full left-3 w-[250px] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-xl shadow-xl mb-2 overflow-hidden animate-in slide-in-from-bottom-2 z-50">
                            <div className="p-3 border-b border-[var(--border-color)]">
                                <div className="font-bold text-[var(--text-color)] truncate">{userName}</div>
                                <div className="text-[10px] text-[var(--text-secondary)] lowercase tracking-normal truncate">{userEmail}</div>
                            </div>
                            <div className="p-1">
                                <button
                                    onClick={() => {
                                        onIndexClick(); // Open settings
                                        setIsProfileMenuOpen(false);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-color)] hover:bg-[var(--hover-bg)] rounded-lg transition-colors"
                                >
                                    <Settings className="w-4 h-4" />
                                    <span>{t('settings')}</span>
                                </button>
                                <button
                                    onClick={() => {
                                        // Placeholder for Archive
                                        alert("Archive All functionality coming soon.");
                                        setIsProfileMenuOpen(false);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-color)] hover:bg-[var(--hover-bg)] rounded-lg transition-colors"
                                >
                                    <Archive className="w-4 h-4" />
                                    <span>Archive All Chats</span>
                                </button>
                            </div>
                            <div className="p-1 border-t border-[var(--border-color)]">
                                <button
                                    onClick={() => {
                                        if (confirm("Are you sure you want to sign out?")) {
                                            instance.logoutRedirect({
                                                postLogoutRedirectUri: "/",
                                            });
                                        }
                                        setIsProfileMenuOpen(false);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* User Profile Button */}
                    <button
                        onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                        className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--hover-bg)] transition-all duration-300 border border-transparent hover:border-[#29BDAB]/30 hover:shadow-[0_0_20px_rgba(41,189,171,0.15)] group"
                    >
                        <div className="relative inline-flex items-center justify-center w-10 h-10 overflow-hidden bg-zinc-200 dark:bg-zinc-800 rounded-full shrink-0 ring-1 ring-black/5 dark:ring-white/10 shadow-sm transition-all duration-300 group-hover:bg-zinc-300 dark:group-hover:bg-zinc-700 group-hover:shadow-[0_0_15px_rgba(41,189,171,0.4)] group-hover:scale-105">
                            <span className="font-bold text-zinc-700 dark:text-zinc-200 text-sm tracking-tight">{getInitials(userName)}</span>
                        </div>
                        <div className="flex-1 text-left min-w-0">
                            <div className="text-sm font-bold text-[var(--text-color)] truncate max-w-[140px]" title={userName}>{userName}</div>
                            <div className="text-[10px] text-[var(--text-secondary)] lowercase tracking-normal truncate pr-2">{userEmail}</div>
                        </div>
                        <ChevronUp className={cn("w-4 h-4 text-[var(--text-secondary)] transition-transform", isProfileMenuOpen && "rotate-180")} />
                    </button>
                </div>
            </div>
        </>
    );
}
