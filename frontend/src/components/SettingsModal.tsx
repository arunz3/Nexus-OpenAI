import { X, Database, Globe, Shield, Plus, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    siteUrls: string[];
    onSaveSiteUrls: (urls: string[]) => void;
    theme: 'dark' | 'light' | 'system';
    onSetTheme: (t: 'dark' | 'light' | 'system') => void;
}


export function SettingsModal({
    isOpen,
    onClose,
    siteUrls,
    onSaveSiteUrls,
    theme,
    onSetTheme
}: SettingsModalProps) {
    const [localUrls, setLocalUrls] = useState<string[]>(siteUrls);
    const [newUrl, setNewUrl] = useState('');
    const [activeTab, setActiveTab] = useState<'general' | 'knowledge' | 'about'>('general');

    useEffect(() => {
        setLocalUrls(siteUrls);
    }, [siteUrls]);

    if (!isOpen) return null;

    const tabs = [
        { id: 'general', label: 'General', icon: Globe },
        { id: 'knowledge', label: 'Knowledge', icon: Database },
        { id: 'about', label: 'About', icon: Shield },
    ];

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-2xl bg-[var(--bg-color)] border border-[var(--border-color)] rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden max-h-[90vh] animate-in zoom-in-95 duration-200">

                {/* Sidebar */}
                <div className="w-full md:w-56 bg-[var(--sidebar-bg)] border-b md:border-b-0 md:border-r border-[var(--border-color)] p-4 flex flex-col">
                    <div className="flex items-center justify-between mb-6 px-2">
                        <span className="text-sm font-bold text-[var(--text-color)]">Settings</span>
                        <button onClick={onClose} className="md:hidden opacity-50 hover:opacity-100">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-none">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as 'general' | 'knowledge' | 'about')}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors shrink-0 md:shrink",
                                    activeTab === tab.id
                                        ? "bg-[var(--card-bg)] text-[var(--text-color)] font-medium shadow-sm border border-[var(--border-color)]"
                                        : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-color)]"
                                )}
                            >
                                <tab.icon className="w-4 h-4" />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
                        <h3 className="text-sm font-semibold text-[var(--text-color)] capitalize">{activeTab}</h3>
                        <button onClick={onClose} className="hidden md:block opacity-40 hover:opacity-100 transition-opacity">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-none">

                        {activeTab === 'general' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-sm font-medium text-[var(--text-color)]">Theme</div>
                                        <div className="text-xs text-[var(--text-secondary)]">Customizes the interface appearance.</div>
                                    </div>
                                    <select
                                        value={theme}
                                        onChange={(e) => onSetTheme(e.target.value as 'dark' | 'light' | 'system')}
                                        className="bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-sm text-[var(--text-color)] outline-none focus:ring-2 focus:ring-orange-500/20"
                                    >
                                        <option value="light">Light</option>
                                        <option value="dark">Dark</option>
                                        <option value="system">System</option>
                                    </select>
                                </div>

                                <div className="pt-6 border-t border-[var(--border-color)] flex items-center justify-between">
                                    <div>
                                        <div className="text-sm font-medium text-[var(--text-color)]">Haptic Feedback</div>
                                        <div className="text-xs text-[var(--text-secondary)]">Enable subtle vibrations for tactile response.</div>
                                    </div>
                                    <div className="w-10 h-5 bg-zinc-200 dark:bg-zinc-800 rounded-full cursor-not-allowed flex items-center px-1">
                                        <div className="w-3.5 h-3.5 bg-white rounded-full shadow-sm" />
                                    </div>
                                </div>
                            </div>
                        )}


                        {activeTab === 'knowledge' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold text-[var(--text-color)] uppercase tracking-widest opacity-60">Knowledge Sources</label>
                                        <span className="text-[10px] bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded-full font-bold">{localUrls.length} Active</span>
                                    </div>

                                    <div className="space-y-2 max-h-[200px] overflow-y-auto scrollbar-none pr-1">
                                        {localUrls.map((url, idx) => (
                                            <div key={idx} className="flex items-center gap-2 group">
                                                <div className="flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl px-4 py-2 text-xs text-[var(--text-color)] truncate font-medium">
                                                    {url}
                                                </div>
                                                <button
                                                    onClick={() => setLocalUrls(localUrls.filter((_, i) => i !== idx))}
                                                    className="p-2 text-red-500/40 hover:text-red-500 hover:bg-red-500/5 rounded-lg transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="pt-2 flex gap-2">
                                        <input
                                            value={newUrl}
                                            onChange={(e) => setNewUrl(e.target.value)}
                                            placeholder="Add new SharePoint URL..."
                                            className="flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl px-4 py-2 text-xs text-[var(--text-color)] outline-none focus:border-orange-500/50 transition-all"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && newUrl) {
                                                    setLocalUrls([...localUrls, newUrl]);
                                                    setNewUrl('');
                                                }
                                            }}
                                        />
                                        <button
                                            onClick={() => {
                                                if (newUrl) {
                                                    setLocalUrls([...localUrls, newUrl]);
                                                    setNewUrl('');
                                                }
                                            }}
                                            className="p-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors"
                                        >
                                            <Plus className="w-5 h-5" />
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-[var(--text-secondary)] italic">Each URL can be a site path, page, or document library.</p>
                                </div>
                            </div>
                        )}

                        {activeTab === 'about' && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 text-center py-4">
                                <img
                                    src="https://www.zayo.com/wp-content/uploads/zayo-logo-orange-1920x620.png"
                                    alt="Zayo"
                                    className="h-8 mx-auto grayscale opacity-50 dark:invert transition-all mb-4"
                                />
                                <div>
                                    <h4 className="text-lg font-bold text-[var(--text-color)]">Zayo GenAI v2.0</h4>
                                    <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto mt-2">
                                        Empowering internal workflows through custom retrieval-augmented intelligence.
                                    </p>
                                </div>
                                <div className="pt-6 border-t border-[var(--border-color)] flex items-center justify-around text-[10px] uppercase font-bold text-[var(--text-secondary)] tracking-widest">
                                    <div>Stable Build</div>
                                    <div className="w-1 h-1 bg-green-500 rounded-full" />
                                    <div>January 2026</div>
                                </div>
                            </div>
                        )}

                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-[var(--border-color)] flex justify-end gap-3 bg-[var(--sidebar-bg)]/50">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-medium text-[var(--text-color)] opacity-60 hover:opacity-100 transition-opacity"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => {
                                onSaveSiteUrls(localUrls);
                                onClose();
                            }}
                            className="bg-[var(--color-zayo-orange)] hover:bg-[var(--color-zayo-orange-hover)] text-white px-5 py-2 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

