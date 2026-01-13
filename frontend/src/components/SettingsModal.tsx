import { X, Moon, Sun, Monitor, Save, Database, Globe, Shield, Cpu, Mic } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    siteUrl: string;
    onSaveSiteUrl: (url: string) => void;
    theme: 'dark' | 'light' | 'system';
    onSetTheme: (t: 'dark' | 'light' | 'system') => void;
    currentModel: string;
    onSetModel: (m: string) => void;
}

const MODELS = [
    { id: 'gpt-4', name: 'Zayo-Logic (GPT-4)', desc: 'Reasoning emphasis' },
    { id: 'gpt-5', name: 'Zayo-Vision (GPT-5 Mock)', desc: 'Multi-modal experimental' },
];

export function SettingsModal({
    isOpen,
    onClose,
    siteUrl,
    onSaveSiteUrl,
    theme,
    onSetTheme,
    currentModel,
    onSetModel
}: SettingsModalProps) {
    const [localUrl, setLocalUrl] = useState(siteUrl);
    const [activeTab, setActiveTab] = useState<'general' | 'intelligence' | 'knowledge' | 'about'>('general');

    useEffect(() => {
        setLocalUrl(siteUrl);
    }, [siteUrl]);

    if (!isOpen) return null;

    const tabs = [
        { id: 'general', label: 'General', icon: Globe },
        { id: 'intelligence', label: 'Models', icon: Cpu },
        { id: 'knowledge', label: 'Knowledge Base', icon: Database },
        { id: 'about', label: 'About', icon: Shield },
    ];

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 sm:p-4 md:p-6 bg-black/40 backdrop-blur-[4px] animate-in fade-in duration-300">
            <div className="w-full h-full sm:h-[650px] sm:max-w-4xl flex flex-col sm:flex-row bg-[var(--bg-color)] border border-[var(--border-color)] sm:rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">

                {/* Sidebar Navigation */}
                <div className="w-full sm:w-72 bg-[var(--sidebar-bg)] border-b sm:border-b-0 sm:border-r border-[var(--border-color)] flex flex-col p-4 sm:p-6">
                    <div className="mb-4 sm:mb-10 flex items-center gap-3 px-2">
                        <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center">
                            <Cpu className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-sm font-black tracking-[0.2em] uppercase text-[var(--text-color)] opacity-60">Control Center</h2>
                        <button onClick={onClose} className="sm:hidden ml-auto p-2 opacity-40 hover:opacity-100 transition-all">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <nav className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-x-visible pb-2 sm:pb-0 scrollbar-none">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={cn(
                                    "flex items-center gap-3 sm:gap-4 px-4 py-2.5 sm:py-3.5 text-xs sm:text-sm rounded-xl sm:rounded-2xl transition-all duration-300 group shrink-0 sm:shrink",
                                    activeTab === tab.id
                                        ? "bg-white dark:bg-zinc-800 text-[var(--text-color)] font-bold shadow-xl border border-[var(--border-color)]"
                                        : "text-[var(--text-color)] opacity-40 hover:opacity-100 hover:bg-[var(--hover-bg)]"
                                )}
                            >
                                <tab.icon className={cn("w-4 h-4 sm:w-5 sm:h-5", activeTab === tab.id ? "text-orange-500" : "text-zinc-500")} />
                                <span className="whitespace-nowrap">{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-1 flex flex-col bg-[var(--bg-color)] relative transition-colors">

                    {/* Header */}
                    <div className="flex items-center justify-between p-6 sm:p-8 border-b border-[var(--border-color)] bg-[var(--bg-color)]/20 backdrop-blur-md sticky top-0 z-10">
                        <div>
                            <h3 className="text-lg sm:text-xl font-black text-[var(--text-color)] tracking-tight capitalize">{activeTab} Configuration</h3>
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1 opacity-50">Zayo Enterprise GenAI Environment</p>
                        </div>
                        <button onClick={onClose} className="hidden sm:block p-3 bg-[var(--input-bg)] rounded-full text-[var(--text-color)] opacity-40 hover:opacity-100 hover:bg-red-500 hover:text-white transition-all">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-10 space-y-12 scrollbar-none">

                        {activeTab === 'general' && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div>
                                    <h4 className="text-sm font-black text-[var(--text-color)] uppercase tracking-widest mb-6 opacity-30">Branding & Appearance</h4>
                                    <div className="grid grid-cols-3 gap-4 p-2 bg-[var(--input-bg)] rounded-[2rem] border border-[var(--border-color)] ring-4 ring-black/5 dark:ring-white/5">
                                        {[
                                            { id: 'light' as const, icon: Sun, label: 'Standard' },
                                            { id: 'dark' as const, icon: Moon, label: 'Obsidian' },
                                            { id: 'system' as const, icon: Monitor, label: 'Adaptive' },
                                        ].map((t) => (
                                            <button
                                                key={t.id}
                                                onClick={() => onSetTheme(t.id)}
                                                className={cn(
                                                    "flex flex-col items-center justify-center gap-3 py-6 rounded-[1.5rem] transition-all duration-500",
                                                    theme === t.id
                                                        ? "bg-[var(--bg-color)] text-[var(--text-color)] shadow-2xl border border-[var(--border-color)] scale-100"
                                                        : "text-[var(--text-color)] opacity-30 hover:opacity-60 scale-95"
                                                )}
                                            >
                                                <t.icon className={cn("w-6 h-6", theme === t.id ? "text-orange-500" : "")} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">{t.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-8 border border-[var(--border-color)] rounded-[2rem] bg-orange-500/5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-sm font-bold text-[var(--text-color)]">Haptic Interface</h4>
                                            <p className="text-xs text-zinc-500 mt-1">Micro-vibrations for tactile response on mobile devices.</p>
                                        </div>
                                        <div className="w-12 h-6 bg-zinc-200 dark:bg-zinc-800 rounded-full cursor-not-allowed flex items-center px-1">
                                            <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'intelligence' && (
                            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div>
                                    <h4 className="text-sm font-black text-[var(--text-color)] uppercase tracking-widest mb-6 opacity-30">Model Selection</h4>
                                    <div className="space-y-3">
                                        {MODELS.map((m) => (
                                            <button
                                                key={m.id}
                                                onClick={() => onSetModel(m.id)}
                                                className={cn(
                                                    "w-full flex items-center justify-between p-6 rounded-[1.5rem] border transition-all duration-300",
                                                    currentModel === m.id
                                                        ? "bg-orange-500/5 border-orange-500/50 shadow-lg"
                                                        : "bg-[var(--input-bg)] border-[var(--border-color)] grayscale opacity-50 hover:grayscale-0 hover:opacity-100"
                                                )}
                                            >
                                                <div className="text-left">
                                                    <div className="text-sm font-black text-[var(--text-color)]">{m.name}</div>
                                                    <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight mt-1">{m.desc}</div>
                                                </div>
                                                {currentModel === m.id && <div className="w-3 h-3 bg-orange-500 rounded-full animate-ping" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-[var(--border-color)]">
                                    <div className="flex items-center justify-between p-6 bg-[var(--input-bg)] rounded-[1.5rem]">
                                        <div className="flex items-center gap-4">
                                            <Mic className="w-6 h-6 text-zinc-500" />
                                            <div>
                                                <h4 className="text-sm font-bold text-[var(--text-color)]">Voice Recognition</h4>
                                                <p className="text-xs text-zinc-500">Enhanced accuracy using whisper-v3 models.</p>
                                            </div>
                                        </div>
                                        <div className="w-12 h-6 bg-orange-500 rounded-full flex items-center justify-end px-1 shadow-inner">
                                            <div className="w-4 h-4 bg-white rounded-full shadow-md" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'knowledge' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
                                <div>
                                    <h4 className="text-sm font-black text-[var(--text-color)] uppercase tracking-widest mb-6 opacity-30">Knowledge Repositories</h4>
                                    <div className="space-y-6">
                                        <div className="space-y-3">
                                            <label className="text-[10px] uppercase font-black text-orange-500 tracking-[0.2em] ml-2">SharePoint Site URL</label>
                                            <input
                                                value={localUrl}
                                                onChange={(e) => setLocalUrl(e.target.value)}
                                                placeholder="https://yourtenant.sharepoint.com/sites/yoursite"
                                                className="w-full bg-[var(--input-bg)] border-2 border-[var(--border-color)] rounded-3xl px-6 py-4 text-sm text-[var(--text-color)] placeholder:text-zinc-600 focus:border-orange-500/50 outline-none transition-all font-bold shadow-inner"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="p-8 bg-zinc-950 text-white rounded-[2rem] flex gap-6 shadow-2xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <Database className="w-32 h-32 rotate-12" />
                                    </div>
                                    <div className="relative z-10 w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-orange-500/50">
                                        <Cpu className="w-6 h-6 text-white" />
                                    </div>
                                    <div className="relative z-10 space-y-2">
                                        <h5 className="text-md font-black tracking-tight uppercase">SharePoint Indexing Engine</h5>
                                        <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                                            The system will connect to the specified SharePoint site and libraries. Supported formats for automatic vectorization include <span className="text-orange-500 font-bold">Office docs, PDFs, .txt</span> and <span className="text-orange-500 font-bold">.md</span> via Azure AI Search Indexer.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'about' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 text-center py-10">
                                <img
                                    src="https://www.zayo.com/wp-content/uploads/zayo-logo-orange-1920x620.png"
                                    alt="Zayo"
                                    className="h-10 mx-auto opacity-40 brightness-0 dark:brightness-100 dark:invert-0 mb-8"
                                />
                                <div className="space-y-4">
                                    <h4 className="text-3xl font-black text-[var(--text-color)] tracking-tighter">ZAYO GENAI v2.0-STABLE</h4>
                                    <p className="text-sm text-zinc-500 font-medium max-w-sm mx-auto leading-relaxed">
                                        Empowering connectivity through advanced internal intelligence. Purpose-built for Zayo Network Engineers and Operation Specialists.
                                    </p>
                                </div>
                                <div className="flex items-center justify-center gap-8 pt-12">
                                    <div className="text-center">
                                        <div className="text-xl font-black text-[var(--text-color)]">2.4ms</div>
                                        <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-1">Avg Latency</div>
                                    </div>
                                    <div className="w-px h-8 bg-[var(--border-color)]" />
                                    <div className="text-center">
                                        <div className="text-xl font-black text-[var(--text-color)]">99.9%</div>
                                        <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-1">Search Uptime</div>
                                    </div>
                                </div>
                                <div className="text-[10px] text-zinc-500 font-bold opacity-30 mt-24">
                                    ESTD 2026 • ATHUL • ZAYO INTERNAL
                                </div>
                            </div>
                        )}

                    </div>

                    {/* Footer */}
                    <div className="p-6 sm:p-8 bg-[var(--bg-color)]/50 backdrop-blur-md border-t border-[var(--border-color)] flex justify-end gap-3 sm:gap-4 sticky bottom-0 z-10 transition-colors">
                        <button
                            onClick={onClose}
                            className="px-6 sm:px-8 py-3 sm:py-3.5 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest text-[var(--text-color)] opacity-40 hover:opacity-100 transition-all hover:bg-[var(--hover-bg)]"
                        >
                            Dismiss
                        </button>
                        <button
                            onClick={() => {
                                onSaveSiteUrl(localUrl);
                                onClose();
                            }}
                            className="flex items-center gap-2 sm:gap-3 bg-[var(--color-zayo-orange)] hover:bg-[var(--color-zayo-orange-hover)] text-white px-8 sm:px-10 py-3 sm:py-3.5 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] shadow-2xl shadow-orange-600/30 hover:scale-105 transition-all"
                        >
                            <Save className="w-4 h-4" />
                            Save
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
