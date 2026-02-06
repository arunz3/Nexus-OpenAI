import { X, Globe, User, Lock, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
// Note: We'll need to update api.ts to include JiraAuth type or redefine it here
export interface JiraAuth {
    instance: string;
    username: string;
    api_token: string;
}

interface JiraConnectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConnect: (auth: JiraAuth) => void;
    onDisconnect: () => void;
    currentAuth: JiraAuth | null;
    isLight: boolean;
}

export function JiraConnectModal({
    isOpen,
    onClose,
    onConnect,
    onDisconnect,
    currentAuth,
    isLight
}: JiraConnectModalProps) {
    const [instance, setInstance] = useState(currentAuth?.instance || '');
    const [username, setUsername] = useState(currentAuth?.username || '');
    const [apiToken, setApiToken] = useState(currentAuth?.api_token || '');

    if (!isOpen) return null;

    const handleConnect = () => {
        if (!instance || !username || !apiToken) {
            alert("Please fill in all fields.");
            return;
        }
        onConnect({ instance, username, api_token: apiToken });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className={cn(
                "w-full max-w-[500px] rounded-[32px] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border",
                isLight ? "bg-white border-black/5 text-black" : "bg-[#0F0F0F] border-white/5 text-white"
            )}>
                {/* Visual Header */}
                <div className="relative h-32 bg-gradient-to-br from-[#0052CC] to-[#003380] flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
                    <div className="relative z-10 flex flex-col items-center gap-2">
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-xl p-3 shadow-2xl flex items-center justify-center transition-transform hover:scale-110">
                            <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center p-2 shadow-inner">
                                <img src="/jira.png" alt="Jira" className="w-full h-full object-contain" />
                            </div>
                        </div>
                        <h2 className="text-white font-black text-xl tracking-tight">Jira Software</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white transition-all backdrop-blur-md"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-8 space-y-6">
                    <div className="text-center space-y-2">
                        <p className={cn("text-xs font-medium leading-relaxed opacity-60 max-w-[320px] mx-auto", isLight ? "text-black" : "text-white")}>
                            Connect to Jira Cloud to create, track, and manage issues directly from chat.
                        </p>
                    </div>

                    <div className="space-y-5">
                        {/* Instance Name */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 px-1">Instance URL *</label>
                            <div className="relative group">
                                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30 group-focus-within:opacity-100 group-focus-within:text-[#0052CC] transition-all" />
                                <input
                                    value={instance}
                                    onChange={(e) => setInstance(e.target.value)}
                                    placeholder="your-domain.atlassian.net"
                                    className={cn(
                                        "w-full pl-11 pr-4 py-3.5 rounded-2xl border outline-none text-sm font-medium transition-all placeholder:text-[10px] placeholder:font-bold placeholder:opacity-40",
                                        isLight
                                            ? "bg-black/5 border-black/10 focus:border-[#0052CC] text-black"
                                            : "bg-white/5 border-white/10 focus:border-[#0052CC] text-white"
                                    )}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 px-1">Email / Username *</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30 group-focus-within:opacity-100 group-focus-within:text-[#0052CC] transition-all" />
                                <input
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="user@example.com"
                                    className={cn(
                                        "w-full pl-11 pr-4 py-3.5 rounded-2xl border outline-none text-sm font-medium transition-all",
                                        isLight
                                            ? "bg-black/5 border-black/10 focus:border-[#0052CC] text-black"
                                            : "bg-white/5 border-white/10 focus:border-[#0052CC] text-white"
                                    )}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between px-1">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">API Token *</label>
                                <a href="https://id.atlassian.com/manage-profile/security/api-tokens" target="_blank" rel="noreferrer" className="text-[9px] text-[#0052CC] hover:underline font-bold">Get Token</a>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30 group-focus-within:opacity-100 group-focus-within:text-[#0052CC] transition-all" />
                                <input
                                    type="password"
                                    value={apiToken}
                                    onChange={(e) => setApiToken(e.target.value)}
                                    placeholder="••••••••••••••••"
                                    className={cn(
                                        "w-full pl-11 pr-4 py-3.5 rounded-2xl border outline-none text-sm font-medium transition-all",
                                        isLight
                                            ? "bg-black/5 border-black/10 focus:border-[#0052CC] text-black"
                                            : "bg-white/5 border-white/10 focus:border-[#0052CC] text-white"
                                    )}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-8 pt-0 flex gap-4">
                    {currentAuth && (
                        <button
                            onClick={() => {
                                if (window.confirm("Are you sure you want to disconnect Jira?")) {
                                    onDisconnect();
                                    onClose();
                                }
                            }}
                            className={cn(
                                "py-4 px-6 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-[0.98] text-red-500",
                                isLight ? "bg-red-50 hover:bg-red-100" : "bg-red-900/10 hover:bg-red-900/20"
                            )}
                        >
                            Disconnect
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className={cn(
                            "flex-1 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-[0.98]",
                            isLight ? "bg-black/5 hover:bg-black/10" : "bg-white/5 hover:bg-white/10"
                        )}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleConnect}
                        className="flex-[2] py-4 rounded-2xl bg-[#0052CC] text-white text-xs font-black uppercase tracking-widest shadow-xl shadow-[#0052CC]/20 hover:bg-[#0047B3] transition-all active:scale-[0.98] border border-white/10"
                    >
                        {currentAuth ? 'Update' : 'Connect'}
                    </button>
                </div>
            </div>
        </div>
    );
}
