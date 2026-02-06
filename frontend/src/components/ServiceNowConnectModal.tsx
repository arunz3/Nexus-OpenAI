import { X, Globe, User, Lock, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import type { SNAuth } from '../api';

interface ServiceNowConnectModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConnect: (auth: SNAuth) => void;
    onDisconnect: () => void;
    currentAuth: SNAuth | null;
    isLight: boolean;
}

export function ServiceNowConnectModal({
    isOpen,
    onClose,
    onConnect,
    onDisconnect,
    currentAuth,
    isLight
}: ServiceNowConnectModalProps) {
    const [authType, setAuthType] = useState('Basic Authentication');
    const [instance, setInstance] = useState(currentAuth?.instance || '');
    const [username, setUsername] = useState(currentAuth?.username || '');
    const [password, setPassword] = useState(currentAuth?.password || '');
    const [clientId, setClientId] = useState('');
    const [clientSecret, setClientSecret] = useState('');

    if (!isOpen) return null;

    const handleConnect = () => {
        if (!instance || (!username && authType === 'Basic Authentication')) {
            alert("Please fill in the required fields.");
            return;
        }
        onConnect({ instance, username, password });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className={cn(
                "w-full max-w-[500px] rounded-[32px] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border",
                isLight ? "bg-white border-black/5 text-black" : "bg-[#0F0F0F] border-white/5 text-white"
            )}>
                {/* Visual Header */}
                <div className="relative h-32 bg-gradient-to-br from-[#81B532] to-[#608A24] flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />
                    <div className="relative z-10 flex flex-col items-center gap-2">
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-xl p-3 shadow-2xl flex items-center justify-center transition-transform hover:scale-110">
                            <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center p-2 shadow-inner">
                                <img src="/servicenow_logo.png" alt="ServiceNow" className="w-full h-full object-contain" />
                            </div>
                        </div>
                        <h2 className="text-white font-black text-xl tracking-tight">ServiceNow</h2>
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
                            Connect your enterprise service management to enable incident creation and knowledge base search.
                        </p>
                    </div>

                    <div className="space-y-5">
                        {/* Auth Type */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 px-1">Authentication Type</label>
                            <div className="relative group">
                                <select
                                    value={authType}
                                    onChange={(e) => setAuthType(e.target.value)}
                                    className={cn(
                                        "w-full appearance-none pl-4 pr-10 py-3.5 rounded-2xl border outline-none text-sm font-bold transition-all cursor-pointer",
                                        isLight
                                            ? "bg-black/5 border-black/10 focus:border-[#81B532] text-black"
                                            : "bg-white/5 border-white/10 focus:border-[#81B532] text-white"
                                    )}
                                >
                                    <option value="Use Oauth2" className={isLight ? "bg-white text-black" : "bg-[#0F0F0F] text-white"}>Use Oauth2</option>
                                    <option value="Basic Authentication" className={isLight ? "bg-white text-black" : "bg-[#0F0F0F] text-white"}>Basic Authentication</option>
                                    <option value="Microsoft Entra ID OAuth using Certificate" className={isLight ? "bg-white text-black" : "bg-[#0F0F0F] text-white"}>Microsoft Entra ID OAuth using Certificate</option>
                                    <option value="Microsoft Entra ID User Login" className={isLight ? "bg-white text-black" : "bg-[#0F0F0F] text-white"}>Microsoft Entra ID User Login</option>
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40 pointer-events-none" />
                            </div>
                        </div>

                        {/* Instance Name */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 px-1">Instance Name *</label>
                            <div className="relative group">
                                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30 group-focus-within:opacity-100 group-focus-within:text-[#81B532] transition-all" />
                                <input
                                    value={instance}
                                    onChange={(e) => setInstance(e.target.value)}
                                    placeholder="The instance name used to identify the ServiceNow Site URI"
                                    className={cn(
                                        "w-full pl-11 pr-4 py-3.5 rounded-2xl border outline-none text-sm font-medium transition-all placeholder:text-[10px] placeholder:font-bold placeholder:opacity-40",
                                        isLight
                                            ? "bg-black/5 border-black/10 focus:border-[#81B532] text-black"
                                            : "bg-white/5 border-white/10 focus:border-[#81B532] text-white"
                                    )}
                                />
                            </div>
                        </div>

                        {authType === 'Basic Authentication' ? (
                            <>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 px-1">Username *</label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30 group-focus-within:opacity-100 group-focus-within:text-[#81B532] transition-all" />
                                        <input
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            placeholder="ServiceNow Username"
                                            className={cn(
                                                "w-full pl-11 pr-4 py-3.5 rounded-2xl border outline-none text-sm font-medium transition-all",
                                                isLight
                                                    ? "bg-black/5 border-black/10 focus:border-[#81B532] text-black"
                                                    : "bg-white/5 border-white/10 focus:border-[#81B532] text-white"
                                            )}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 px-1">Password *</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-30 group-focus-within:opacity-100 group-focus-within:text-[#81B532] transition-all" />
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className={cn(
                                                "w-full pl-11 pr-4 py-3.5 rounded-2xl border outline-none text-sm font-medium transition-all",
                                                isLight
                                                    ? "bg-black/5 border-black/10 focus:border-[#81B532] text-black"
                                                    : "bg-white/5 border-white/10 focus:border-[#81B532] text-white"
                                            )}
                                        />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 px-1">Client ID *</label>
                                    <input
                                        value={clientId}
                                        onChange={(e) => setClientId(e.target.value)}
                                        placeholder="OAuth2 Client ID"
                                        className={cn(
                                            "w-full px-4 py-3.5 rounded-2xl border outline-none text-sm font-medium transition-all",
                                            isLight
                                                ? "bg-black/5 border-black/10 focus:border-[#81B532] text-black"
                                                : "bg-white/5 border-white/10 focus:border-[#81B532] text-white"
                                        )}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 px-1">Client Secret *</label>
                                    <input
                                        type="password"
                                        value={clientSecret}
                                        onChange={(e) => setClientSecret(e.target.value)}
                                        placeholder="OAuth2 Client Secret"
                                        className={cn(
                                            "w-full px-4 py-3.5 rounded-2xl border outline-none text-sm font-medium transition-all",
                                            isLight
                                                ? "bg-black/5 border-black/10 focus:border-[#81B532] text-black"
                                                : "bg-white/5 border-white/10 focus:border-[#81B532] text-white"
                                        )}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="p-8 pt-0 flex gap-4">
                    {currentAuth && (
                        <button
                            onClick={() => {
                                if (window.confirm("Disconnect ServiceNow?")) {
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
                        Back
                    </button>
                    <button
                        onClick={handleConnect}
                        className="flex-[2] py-4 rounded-2xl bg-[#81B532] text-white text-xs font-black uppercase tracking-widest shadow-xl shadow-[#81B532]/20 hover:bg-[#709E2B] transition-all active:scale-[0.98] border border-white/10"
                    >
                        {currentAuth ? 'Update Link' : 'Finish Connection'}
                    </button>
                </div>
            </div>
        </div>
    );
}
