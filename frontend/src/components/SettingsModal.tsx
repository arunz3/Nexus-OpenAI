import { X, Database, Globe, Plus, Trash2, RefreshCw, Bell, User, Clock, Settings, Layout, Lock, ChevronRight, Box, Activity, Link, HelpCircle, Bug, ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState, useEffect } from 'react';
import { useLanguage, LANGUAGES, type Language } from '../lib/LanguageContext';
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../lib/authConfig";

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    siteUrls: string[];
    onSaveSiteUrls: (urls: string[]) => void;
    onSyncSite: (url: string) => void;
    theme: 'dark' | 'light' | 'system';
    onSetTheme: (t: 'dark' | 'light' | 'system') => void;
    snConnected: boolean;
    jiraConnected: boolean;
    onConnectSN: () => void;
    onConnectJira: () => void;
    onDisconnectSN: () => void;
    onDisconnectJira: () => void;
}

type TabType = 'general' | 'notifications' | 'personalization' | 'apps' | 'schedules' | 'data-controls' | 'security' | 'account' | 'shared-links' | 'help';

function CustomDropdown({
    value,
    onChange,
    options,
    isLight
}: {
    value: string;
    onChange: (val: string) => void;
    options: { value: string; label: string; badge?: string }[];
    isLight: boolean;
}) {
    const [isOpen, setIsOpen] = useState(false);

    const label = options.find(o => o.value === value)?.label || value;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                className={cn(
                    "inline-flex items-center justify-between shadow-sm font-medium leading-5 rounded-lg text-[13px] px-4 py-2 focus:outline-none min-w-[140px] transition-all",
                    "text-white bg-[#29BDAB] hover:bg-[#22A696] border border-transparent"
                )}
                type="button"
            >
                {label}
                <svg className={cn("w-4 h-4 ms-1.5 -me-0.5 transition-transform", isOpen && "rotate-180")} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 9-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div className={cn(
                    "absolute right-0 mt-2 z-50 border rounded-lg shadow-xl w-full min-w-[160px] animate-in fade-in zoom-in-95 duration-100",
                    isLight ? "bg-white border-black/10" : "bg-[#212121] border-white/10"
                )}>
                    <ul className="p-1.5 text-[13px] font-medium flex flex-col gap-0.5">
                        {options.map((opt) => (
                            <li key={opt.value}>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        onChange(opt.value);
                                        setIsOpen(false);
                                    }}
                                    className={cn(
                                        "inline-flex w-full items-center justify-between px-3 py-2.5 rounded-md transition-colors",
                                        isLight
                                            ? "hover:bg-black/5 text-black"
                                            : "hover:bg-white/10 text-white",
                                        value === opt.value && (isLight ? "bg-black/5" : "bg-white/10")
                                    )}
                                >
                                    <span>{opt.label}</span>
                                    {opt.badge && (
                                        <span className={cn(
                                            "ml-3 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest leading-none",
                                            isLight ? "bg-amber-500/10 text-amber-600" : "bg-amber-500/10 text-amber-500"
                                        )}>
                                            {opt.badge}
                                        </span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}


export function SettingsModal({
    isOpen,
    onClose,
    siteUrls,
    onSaveSiteUrls,
    onSyncSite,
    theme,
    onSetTheme,
    snConnected,
    jiraConnected,
    onConnectSN,
    onConnectJira,
    onDisconnectSN,
    onDisconnectJira
}: SettingsModalProps) {
    const [localUrls, setLocalUrls] = useState<string[]>(siteUrls);
    const [newUrl, setNewUrl] = useState('');
    const [activeTab, setActiveTab] = useState<TabType>('general');
    const [userName, setUserName] = useState('Arun');
    const [showKnowledge, setShowKnowledge] = useState(false);

    const { instance } = useMsal();
    const activeAccount = instance.getActiveAccount();
    const isAuthenticated = !!activeAccount;

    useEffect(() => {
        if (activeAccount?.name) {
            setUserName(activeAccount.name);
        }
    }, [activeAccount]);

    const handleLogin = () => {
        instance.loginRedirect(loginRequest).catch(e => {
            console.error(e);
        });
    };

    const handleLogout = () => {
        instance.logoutRedirect({
            postLogoutRedirectUri: "/",
        });
    };

    const { language, setLanguage, t } = useLanguage();

    const isLight = theme === 'light';

    useEffect(() => {
        setLocalUrls(siteUrls);
    }, [siteUrls]);

    if (!isOpen) return null;

    const tabs = [
        { id: 'general', label: t('general'), icon: Settings },
        { id: 'apps', label: t('apps'), icon: Layout },
        { id: 'shared-links', label: 'Shared Links', icon: Link }, // Added
        { id: 'data-controls', label: 'Data controls', icon: Database },
        { id: 'security', label: t('Security') || 'Security', icon: Lock },
        { id: 'account', label: 'Account', icon: User },
        { id: 'help', label: 'Help', icon: HelpCircle },
    ];

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
            <div className={cn(
                "w-full max-w-[800px] h-[600px] border rounded-xl shadow-2xl flex flex-col md:flex-row overflow-hidden animate-in zoom-in-95 duration-200 transition-colors",
                isLight ? "bg-white border-black/10" : "bg-[#171717] border-white/10"
            )}>

                {/* Sidebar */}
                <div className={cn(
                    "w-full md:w-64 border-b md:border-b-0 md:border-r p-3 flex flex-col transition-colors",
                    isLight ? "bg-[#F9F9F9] border-black/10" : "bg-[#171717] border-white/10"
                )}>
                    <div className="flex items-center justify-between mb-4 md:hidden">
                        <span className={cn("text-sm font-bold", isLight ? "text-black" : "text-white")}>{t('settings')}</span>
                        <button onClick={onClose} className={isLight ? "text-black/50 hover:text-black" : "opacity-50 hover:opacity-100"}>
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id as TabType);
                                    setShowKnowledge(false);
                                }}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2 text-[13px] rounded-lg transition-colors shrink-0 md:shrink font-medium",
                                    activeTab === tab.id
                                        ? (isLight ? "bg-black/5 text-black" : "bg-white/10 text-white")
                                        : (isLight ? "text-black/60 hover:bg-black/5 hover:text-black" : "text-white/60 hover:bg-white/5 hover:text-white")
                                )}
                            >
                                <tab.icon className="w-4 h-4" />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content Area */}
                <div className={cn("flex-1 flex flex-col min-h-0 min-w-0 relative", isLight ? "bg-white" : "bg-[#171717]")}>
                    <button onClick={onClose} className="absolute right-4 top-4 z-50 opacity-40 hover:opacity-100 transition-opacity">
                        <X className={cn("w-5 h-5", isLight ? "text-black" : "text-white")} />
                    </button>

                    <div className="flex-1 overflow-y-auto scrollbar-none px-4 md:px-10 py-8 space-y-8 w-full max-w-full">

                        {/* General Tab */}
                        {activeTab === 'general' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <h2 className={cn("text-xl font-semibold", isLight ? "text-black" : "text-white")}>{t('general')}</h2>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className={cn("text-[13px] font-medium", isLight ? "text-black" : "text-white")}>{t('theme')}</div>
                                            <div className={cn("text-[13px]", isLight ? "text-black/50" : "text-white/50")}>Choose between light and dark mode.</div>
                                        </div>
                                        <CustomDropdown
                                            value={theme}
                                            onChange={(val) => onSetTheme(val as 'dark' | 'light' | 'system')}
                                            isLight={isLight}
                                            options={[
                                                { value: 'light', label: t('light') },
                                                { value: 'dark', label: t('dark') },
                                                { value: 'system', label: t('system') }
                                            ]}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className={cn("text-[13px] font-medium", isLight ? "text-black" : "text-white")}>{t('language')}</div>
                                            <div className={cn("text-[13px]", isLight ? "text-black/50" : "text-white/50")}>Interface language selection.</div>
                                        </div>
                                        <CustomDropdown
                                            value={language}
                                            onChange={(val) => setLanguage(val as Language)}
                                            isLight={isLight}
                                            options={Object.entries(LANGUAGES).map(([code, name]) => ({
                                                value: code,
                                                label: name,
                                                badge: code !== 'en' ? 'Preview' : undefined
                                            }))}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Account Tab */}
                        {activeTab === 'account' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <h2 className={cn("text-xl font-semibold", isLight ? "text-black" : "text-white")}>Account Settings</h2>
                                <div className="space-y-4">
                                    <div>
                                        <label className={cn("block text-[13px] font-medium mb-1.5", isLight ? "text-black" : "text-white")}>
                                            Display Name
                                        </label>
                                        <div className="flex gap-3">
                                            <input
                                                type="text"
                                                value={userName}
                                                onChange={(e) => setUserName(e.target.value)}
                                                className={cn(
                                                    "flex-1 border rounded-lg px-4 py-2 text-[13px] outline-none transition-all",
                                                    isLight
                                                        ? "bg-white border-black/10 text-black placeholder:text-black/30 focus:border-black/30"
                                                        : "bg-[#212121] border-white/10 text-white placeholder:text-white/30 focus:border-white/30"
                                                )}
                                                placeholder="Enter your name"
                                            />
                                            <button
                                                onClick={() => {
                                                    localStorage.setItem('user_display_name', userName);
                                                    window.dispatchEvent(new Event('user_profile_updated'));
                                                    const btn = document.activeElement as HTMLElement;
                                                    if (btn) {
                                                        btn.innerText = "Saved";
                                                        setTimeout(() => btn.innerText = "Save", 2000);
                                                    }
                                                }}
                                                className={cn(
                                                    "px-5 py-2 text-[13px] font-medium rounded-lg transition-all border",
                                                    isLight
                                                        ? "border-black/10 hover:bg-black/5 text-black"
                                                        : "border-white/10 hover:bg-white/5 text-white"
                                                )}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Shared Links Tab */}
                        {activeTab === 'shared-links' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <h2 className={cn("text-xl font-semibold", isLight ? "text-black" : "text-white")}>Shared Links</h2>
                                <div className="space-y-4">
                                    <div className={cn("text-[13px] opacity-60 text-center py-10 border border-dashed rounded-xl", isLight ? "border-black/10" : "border-white/10")}>
                                        No shared links yet.
                                    </div>
                                    <button className={cn("w-full py-2 rounded-lg text-xs font-medium border border-dashed hover:opacity-70 transition-opacity",
                                        isLight ? "border-black/20 text-black/50" : "border-white/20 text-white/50")}>
                                        Manage Shared Links
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Apps Tab */}
                        {activeTab === 'apps' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <h2 className={cn("text-xl font-semibold", isLight ? "text-black" : "text-white")}>{t('apps')}</h2>
                                <div className="space-y-3">
                                    {[
                                        {
                                            name: 'ServiceNow',
                                            icon: Activity,
                                            color: isLight ? 'bg-green-100/50' : 'bg-green-600/20',
                                            logo: '/servicenow_logo.png',
                                            connected: snConnected,
                                            onConnect: onConnectSN,
                                            onDisconnect: onDisconnectSN,
                                            locked: false
                                        },
                                        {
                                            name: 'SharePoint',
                                            icon: Globe,
                                            color: isLight ? 'bg-teal-100/50' : 'bg-teal-600/20',
                                            logo: '/sharepoint.png',
                                            connected: true, // Always true for now based on base setup
                                            locked: false
                                        },
                                        {
                                            name: 'Jira',
                                            icon: Layout,
                                            color: isLight ? 'bg-sky-100/50' : 'bg-blue-500/20',
                                            logo: '/jira.png',
                                            connected: jiraConnected,
                                            onConnect: onConnectJira,
                                            onDisconnect: onDisconnectJira,
                                            locked: false,
                                            badge: 'Preview'
                                        },
                                        {
                                            name: 'Salesforce',
                                            icon: Globe,
                                            color: isLight ? 'bg-blue-100/50' : 'bg-blue-600/20',
                                            logo: '/salesforce.png',
                                            connected: false,
                                            locked: true
                                        },
                                        {
                                            name: 'Workday',
                                            icon: Box,
                                            color: isLight ? 'bg-blue-100/50' : 'bg-blue-600/20',
                                            logo: '/workday.png',
                                            connected: false,
                                            locked: true
                                        }
                                    ].map((app: any) => (
                                        <div key={app.name} className={cn(
                                            "border rounded-xl p-4 flex items-center justify-between group transition-all duration-300",
                                            isLight ? "bg-black/5 border-black/10 hover:bg-white hover:shadow-lg" : "bg-white/5 border-white/10 hover:bg-white/[0.08] hover:shadow-lg"
                                        )}>
                                            <div className="flex items-center gap-4">
                                                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center overflow-hidden p-2.5 transition-transform group-hover:scale-105", app.color)}>
                                                    <img src={app.logo} alt={app.name} className="w-full h-full object-contain filter drop-shadow-sm" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <div className={cn("text-[14px] font-bold tracking-tight", isLight ? "text-black" : "text-white")}>{app.name}</div>
                                                        {app.badge && (
                                                            <span className={cn(
                                                                "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest leading-none border",
                                                                isLight ? "bg-amber-500/10 text-amber-600 border-amber-500/20" : "bg-amber-500/10 text-amber-500 border-white/10"
                                                            )}>
                                                                {app.badge}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className={cn("text-[10px] font-bold uppercase tracking-widest mt-0.5",
                                                        app.connected
                                                            ? "text-green-500"
                                                            : (isLight ? "text-black/40" : "text-white/40")
                                                    )}>
                                                        {app.locked ? 'Coming Soon' : (app.connected ? 'Connected' : 'Available')}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className={cn("px-2.5 py-1 rounded-lg text-[9px] uppercase font-black tracking-widest border transition-all",
                                                    app.connected
                                                        ? "bg-green-500/10 text-green-500 border-green-500/20"
                                                        : (isLight ? "bg-black/5 text-black/20 border-black/5" : "bg-white/5 text-white/10 border-white/5")
                                                )}>
                                                    {app.locked ? "Locked" : (app.connected ? 'Active' : "Offline")}
                                                </div>

                                                {!app.locked && (
                                                    app.connected ? (
                                                        app.onDisconnect && (
                                                            <button
                                                                onClick={app.onDisconnect}
                                                                className="text-[11px] font-bold text-red-500 hover:text-red-600 px-3 py-1.5 rounded-lg transition-all border border-red-500/20 hover:border-red-500/40 hover:bg-red-500/5"
                                                            >
                                                                Disconnect
                                                            </button>
                                                        )
                                                    ) : (
                                                        app.onConnect && (
                                                            <button
                                                                onClick={app.onConnect}
                                                                className="text-[11px] font-bold text-white bg-[#29BDAB] hover:bg-[#22A696] px-4 py-1.5 rounded-lg transition-all shadow-sm"
                                                            >
                                                                Connect
                                                            </button>
                                                        )
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Data Controls Tab */}
                        {activeTab === 'data-controls' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <h2 className={cn("text-xl font-semibold mb-2", isLight ? "text-black" : "text-white")}>
                                    {showKnowledge ? (
                                        <button onClick={() => setShowKnowledge(false)} className="flex items-center gap-2 hover:opacity-70 transition-opacity whitespace-nowrap">
                                            <ChevronRight className="w-5 h-5 rotate-180" /> Knowledge
                                        </button>
                                    ) : "Data controls"}
                                </h2>

                                {!showKnowledge ? (
                                    <div className="space-y-4 w-full">
                                        <div className="flex items-center justify-between">
                                            <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Improve the model for everyone</div>
                                            <button className={cn("text-[13px] flex items-center gap-1", isLight ? "text-black/50" : "text-white/50")}>Off <ChevronRight className="w-3 h-3" /></button>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Remote browser data</div>
                                            <button className={cn("text-[13px] flex items-center gap-1", isLight ? "text-black/50" : "text-white/50")}>On <ChevronRight className="w-3 h-3" /></button>
                                        </div>

                                        <div className="flex items-center justify-between pt-2">
                                            <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Shared links</div>
                                            <button className={cn(
                                                "border px-4 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                                                isLight ? "bg-white border-black/10 text-black hover:bg-black/5" : "bg-[#212121] border-white/10 text-white hover:bg-white/5"
                                            )}>Manage</button>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Knowledge</div>
                                            <button
                                                onClick={() => setShowKnowledge(true)}
                                                className={cn(
                                                    "border px-4 py-1.5 rounded-lg text-[13px] font-medium transition-colors flex items-center gap-1",
                                                    isLight ? "bg-white border-black/10 text-black hover:bg-black/5" : "bg-[#212121] border-white/10 text-white hover:bg-white/5"
                                                )}
                                            >
                                                Configure <ChevronRight className="w-3 h-3" />
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Archived chats</div>
                                            <button className={cn(
                                                "border px-4 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                                                isLight ? "bg-white border-black/10 text-black hover:bg-black/5" : "bg-[#212121] border-white/10 text-white hover:bg-white/5"
                                            )}>Manage</button>
                                        </div>

                                        <div className="flex items-center justify-between pt-2">
                                            <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Archive all chats</div>
                                            <button className={cn(
                                                "border px-4 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                                                isLight ? "bg-white border-black/10 text-black hover:bg-black/5" : "bg-[#212121] border-white/10 text-white hover:bg-white/5"
                                            )}>Archive all</button>
                                        </div>

                                        <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                            <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Delete all chats</div>
                                            <button className="bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-1.5 rounded-lg text-[13px] font-medium hover:bg-red-500/20 transition-colors">Delete all</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6 w-full max-w-[480px] min-w-0 pb-4">
                                        <div className="flex items-center justify-between gap-4 w-full min-w-0">
                                            <div className={cn("text-[13px] font-medium truncate flex-1", isLight ? "text-black" : "text-white")}>SharePoint Indexing</div>
                                            <span className="text-[10px] bg-[#29BDAB]/10 text-[#29BDAB] px-3 py-1 rounded-full font-bold whitespace-nowrap shrink-0">{localUrls.length} Active</span>
                                        </div>

                                        <div className="space-y-2 max-h-[220px] overflow-y-auto scrollbar-none w-full min-w-0">
                                            {localUrls.map((url, idx) => (
                                                <div key={idx} className={cn(
                                                    "flex items-center gap-3 p-3 border rounded-xl group transition-all w-full min-w-0",
                                                    isLight ? "bg-black/5 border-black/10 hover:bg-black/10" : "bg-white/5 border-white/10 hover:bg-white/10"
                                                )}>
                                                    <div className={cn("flex-1 text-[13px] truncate font-medium min-w-0", isLight ? "text-black" : "text-white")}>
                                                        {url}
                                                    </div>
                                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                                        <button
                                                            onClick={() => onSyncSite(url)}
                                                            className="p-2 text-[#29BDAB] hover:bg-[#29BDAB]/10 rounded-lg transition-all"
                                                            title="Sync Now"
                                                        >
                                                            <RefreshCw className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setLocalUrls(localUrls.filter((_, i) => i !== idx))}
                                                            className="p-2 text-red-500/60 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            {localUrls.length === 0 && (
                                                <div className={cn("text-center py-10 text-[13px]", isLight ? "text-black/30" : "text-white/20")}>
                                                    No URLs added yet.
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-2 flex gap-2 w-full min-w-0">
                                            <input
                                                value={newUrl}
                                                onChange={(e) => setNewUrl(e.target.value)}
                                                placeholder="Add new SharePoint URL..."
                                                className={cn(
                                                    "flex-1 min-w-0 border rounded-xl px-4 py-3 text-[13px] outline-none transition-all placeholder:text-opacity-20",
                                                    isLight ? "bg-black/5 border-black/10 text-black focus:border-[#29BDAB]/50" : "bg-white/5 border-white/10 text-white focus:border-[#29BDAB]/50"
                                                )}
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
                                                className="w-12 h-12 flex items-center justify-center bg-[#29BDAB] text-white rounded-xl hover:bg-[#22A696] transition-colors shrink-0"
                                            >
                                                <Plus className="w-5 h-5" />
                                            </button>
                                        </div>

                                        <div className="flex justify-end pt-4 pb-2 w-full">
                                            <button
                                                onClick={() => {
                                                    onSaveSiteUrls(localUrls);
                                                    setShowKnowledge(false);
                                                }}
                                                className="bg-[#29BDAB] text-white px-8 py-2.5 rounded-xl text-[13px] font-semibold hover:bg-[#22A696] transition-all active:scale-95 whitespace-nowrap shadow-sm hover:shadow-md"
                                            >
                                                Save Sources
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Security Tab */}
                        {activeTab === 'security' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <h2 className={cn("text-xl font-semibold", isLight ? "text-black" : "text-white")}>Security</h2>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className={cn("text-[14px] font-semibold", isLight ? "text-black" : "text-white")}>Passkeys</div>
                                            <div className={cn("text-[13px] leading-relaxed mt-1", isLight ? "text-black/50" : "text-white/50")}>
                                                Passkeys are secure and protect your account with multi-factor authentication. They don't require any extra steps.
                                            </div>
                                        </div>
                                        <button className={cn("text-[13px] flex items-center gap-1 shrink-0 ml-4", isLight ? "text-black/80" : "text-white/80")}>Add <ChevronRight className="w-3 h-3" /></button>
                                    </div>

                                    <div className="space-y-4 pt-4">
                                        <h3 className={cn("text-[13px] font-bold uppercase tracking-widest", isLight ? "text-black/40" : "text-white/40")}>Multi-factor authentication (MFA)</h3>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Authenticator app</div>
                                                <div className={cn("text-[12px]", isLight ? "text-black/40" : "text-white/40")}>Use one-time codes from an authenticator app.</div>
                                            </div>
                                            <div className={cn("w-10 h-5 rounded-full p-0.5 cursor-pointer flex items-center", isLight ? "bg-black/10" : "bg-white/10")}>
                                                <div className={cn("w-4 h-4 rounded-full", isLight ? "bg-black/40" : "bg-white/40")} />
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Text message</div>
                                                <div className={cn("text-[12px]", isLight ? "text-black/40" : "text-white/40")}>Get 6-digit verification codes by SMS or WhatsApp based on your country code</div>
                                            </div>
                                            <div className={cn("w-10 h-5 rounded-full p-0.5 cursor-pointer flex items-center", isLight ? "bg-black/10" : "bg-white/10")}>
                                                <div className={cn("w-4 h-4 rounded-full", isLight ? "bg-black/40" : "bg-white/40")} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className={cn("space-y-2 pt-4 border-t", isLight ? "border-black/5" : "border-white/5")}>
                                        <h3 className={cn("text-[13px] font-bold uppercase", isLight ? "text-black" : "text-white")}>Trusted Devices</h3>
                                        <p className={cn("text-[12px] leading-relaxed", isLight ? "text-black/40" : "text-white/40")}>
                                            When you sign in on another device, it will be added here and can automatically receive device prompts for signing in.
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between pt-4">
                                        <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Log out of this device</div>
                                        <button className={cn(
                                            "border px-4 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                                            isLight ? "bg-white border-black/10 text-black hover:bg-black/5" : "bg-[#212121] border-white/10 text-white hover:bg-white/5"
                                        )}>Log out</button>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Log out of all devices</div>
                                            <div className={cn("text-[11px] mt-1 max-w-[300px]", isLight ? "text-black/40" : "text-white/40")}>
                                                Log out of all active sessions across all devices, including your current session. It may take up to 30 minutes for other devices to be logged out.
                                            </div>
                                        </div>
                                        <button className="border border-red-500/40 text-red-500 px-4 py-1.5 rounded-lg text-[13px] font-medium hover:bg-red-500/10 transition-colors shrink-0">Log out all</button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Account Tab */}
                        {activeTab === 'account' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <h2 className={cn("text-xl font-semibold", isLight ? "text-black" : "text-white")}>Account</h2>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between py-2">
                                        <div className={cn("text-[13px]", isLight ? "text-black" : "text-white")}>Display Name</div>
                                        <input
                                            value={userName}
                                            onChange={(e) => setUserName(e.target.value)}
                                            className={cn(
                                                "border rounded-lg px-3 py-1.5 text-[13px] outline-none transition-all text-right",
                                                isLight ? "bg-black/5 border-black/10 text-black focus:border-[#29BDAB]/50" : "bg-white/5 border-white/10 text-white focus:border-[#29BDAB]/50"
                                            )}
                                            placeholder="Enter your name"
                                        />
                                    </div>

                                    <div className={cn("pt-4 border-t", isLight ? "border-black/5" : "border-white/5")}>
                                        <h3 className={cn("text-[15px] font-semibold mb-4", isLight ? "text-black" : "text-white")}>Integrations</h3>
                                        {!isAuthenticated ? (
                                            <button
                                                onClick={handleLogin}
                                                className={cn(
                                                    "w-full flex items-center justify-center gap-3 py-2.5 rounded-xl font-semibold text-[13px] transition-all active:scale-[0.98]",
                                                    isLight ? "bg-black text-white hover:bg-black/90" : "bg-white text-black hover:bg-white/90"
                                                )}
                                            >
                                                <svg className="w-5 h-5" viewBox="0 0 23 23">
                                                    <path fill="#f25022" d="M1 1h10v10H1z" />
                                                    <path fill="#7fba00" d="M12 1h10v10H12z" />
                                                    <path fill="#00a4ef" d="M1 12h10v10H1z" />
                                                    <path fill="#ffb900" d="M12 12h10v10H12z" />
                                                </svg>
                                                Sign in with Microsoft
                                            </button>
                                        ) : (
                                            <div className="space-y-3">
                                                <div className={cn("p-4 rounded-xl border flex items-center gap-3", isLight ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10")}>
                                                    <div className="flex-1">
                                                        <div className={cn("font-medium text-sm", isLight ? "text-black" : "text-white")}>{activeAccount?.name}</div>
                                                        <div className={cn("text-xs truncate", isLight ? "text-black/60" : "text-white/60")}>{activeAccount?.username}</div>

                                                        {/* Metadata Lines */}
                                                        <div className={cn("mt-1 text-xs", isLight ? "text-gray-500" : "text-gray-400")}>
                                                            Connected via Microsoft Entra ID
                                                        </div>
                                                        <div className={cn("text-xs", isLight ? "text-gray-500" : "text-gray-400")}>
                                                            Last authenticated: {new Date().toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                    <div className="text-xs bg-green-500/10 text-green-500 px-2 py-1 rounded font-bold uppercase tracking-wider">Connected</div>
                                                </div>
                                                <button
                                                    onClick={handleLogout}
                                                    className={cn(
                                                        "w-full py-2.5 rounded-xl font-semibold text-[13px] transition-all active:scale-[0.98] border",
                                                        isLight ? "border-black/10 hover:bg-black/5 text-black" : "border-white/10 hover:bg-white/5 text-white"
                                                    )}
                                                >
                                                    Sign Out
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div className={cn("space-y-4 pb-4 pt-6 border-t", isLight ? "border-black/5" : "border-white/5")}>
                                        <h3 className={cn("text-lg font-medium", isLight ? "text-black" : "text-white")}>GPT builder profile</h3>
                                        <p className={cn("text-[13px]", isLight ? "text-black/50" : "text-white/50")}>Personalize your builder profile to connect with users of your GPTs.</p>

                                        <div className={cn(
                                            "border rounded-xl p-6 flex flex-col items-center justify-center space-y-4 relative overflow-hidden group",
                                            isLight ? "bg-black/5 border-black/10" : "bg-[#212121] border-white/10"
                                        )}>
                                            <span className={cn("absolute top-4 right-4 text-[10px] uppercase font-bold", isLight ? "text-black/10" : "text-white/20")}>Preview</span>
                                            <div className={cn("w-12 h-12 rounded-full border flex items-center justify-center", isLight ? "bg-black/5 border-black/10" : "bg-white/5 border-white/20")}>
                                                <Box className={cn("w-6 h-6", isLight ? "text-black/40" : "text-white/60")} />
                                            </div>
                                            <div className="text-center">
                                                <div className="text-lg font-semibold text-teal-600">Powerede AI Assistant</div>
                                                <div className="text-sm text-gray-500 mt-1">
                                                    Enterprise Knowledge & Automation Engine
                                                </div>

                                                <div className="mt-3 text-xs font-mono text-gray-500 tracking-wide">
                                                    Model · Azure OpenAI GPT-o4-mini
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Help Tab */}
                        {activeTab === 'help' && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                <h2 className={cn("text-xl font-semibold", isLight ? "text-black" : "text-white")}>Help & Support</h2>
                                <div className="space-y-4 pt-2">
                                    {[
                                        { title: "Help Center", desc: "Get answers to common questions and tutorials.", icon: HelpCircle },
                                        { title: "Feedback & Report Bug", desc: "Share your thoughts or report an issue.", icon: Bug },
                                        { title: "Terms and Policies", desc: "Read our terms of service and privacy policies.", icon: ExternalLink }
                                    ].map((item, idx) => (
                                        <div key={idx}
                                            className={cn(
                                                "flex items-center justify-between p-4 border rounded-xl group hover:shadow-md transition-all cursor-pointer",
                                                isLight ? "bg-black/5 border-black/10 hover:bg-white" : "bg-[#212121] border-white/10 hover:bg-[#2A2A2A]"
                                            )}>
                                            <div className="flex items-center gap-4">
                                                <div className={cn("p-2.5 rounded-lg", isLight ? "bg-black/5 text-black/60" : "bg-white/5 text-white/60")}>
                                                    <item.icon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <div className={cn("text-[14px] font-semibold", isLight ? "text-black" : "text-white")}>{item.title}</div>
                                                        <span className={cn(
                                                            "px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest leading-none",
                                                            isLight ? "bg-black/10 text-black/50" : "bg-white/10 text-white/50"
                                                        )}>Soon</span>
                                                    </div>
                                                    <div className={cn("text-[12px] mt-0.5", isLight ? "text-black/50" : "text-white/50")}>{item.desc}</div>
                                                </div>
                                            </div>
                                            <ChevronRight className={cn("w-4 h-4 transition-transform group-hover:translate-x-1", isLight ? "text-black/40" : "text-white/40")} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Dummy Tabs for consistent look */}
                        {(['notifications', 'personalization', 'schedules'].includes(activeTab)) && (
                            <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-300">
                                <div className={cn("w-16 h-16 rounded-full flex items-center justify-center mb-4", isLight ? "bg-black/5" : "bg-white/5")}>
                                    {activeTab === 'notifications' && <Bell className={cn("w-8 h-8", isLight ? "text-black/20" : "text-white/20")} />}
                                    {activeTab === 'personalization' && <Clock className={cn("w-8 h-8", isLight ? "text-black/20" : "text-white/20")} />}
                                    {activeTab === 'schedules' && <Clock className={cn("w-8 h-8", isLight ? "text-black/20" : "text-white/20")} />}
                                </div>
                                <h3 className={cn("font-medium capitalize", isLight ? "text-black" : "text-white")}>{activeTab}</h3>
                                <p className={cn("text-[13px] mt-1", isLight ? "text-black/40" : "text-white/40")}>Configure your {activeTab} settings here.</p>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}

