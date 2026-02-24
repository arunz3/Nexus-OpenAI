import { X, Search, Unplug } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { useLanguage } from '../lib/LanguageContext';
import { showToast } from '../lib/toast';

interface ToolsModalProps {
    isOpen: boolean;
    onClose: () => void;
    isLight: boolean;
    snConnected: boolean;
    jiraConnected: boolean;
    onConnectSN: () => void;
    onConnectJira: () => void;
    onDisconnectSN?: () => void;
    onDisconnectJira?: () => void;
}

export function ToolsModal({
    isOpen,
    onClose,
    isLight,
    snConnected,
    jiraConnected,
    onConnectSN,
    onConnectJira,
    onDisconnectSN,
    onDisconnectJira
}: ToolsModalProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');
    const { t } = useLanguage();

    if (!isOpen) return null;

    const handleComingSoon = (name: string) => {
        showToast(`${name} ${t('coming_soon')}`, 'info');
    };

    const tools = [
        {
            id: 'servicenow',
            name: 'ServiceNow',
            type: 'Connector',
            description: 'Incident management & KB search',
            icon: '/servicenow_logo.png',
            connected: snConnected,
            onClick: snConnected ? onDisconnectSN : onConnectSN,
            color: 'text-[#81B532]' // Keep color for icon only or minimal accent
        },
        {
            id: 'jira',
            name: 'Jira Software',
            type: 'Connector',
            description: 'Issue tracking & project management',
            icon: '/jira.png',
            connected: jiraConnected,
            onClick: jiraConnected ? onDisconnectJira : onConnectJira,
            color: 'text-[#0052CC]'
        },
        {
            id: 'sharepoint',
            name: 'SharePoint',
            type: 'Connector',
            description: 'Document management & storage',
            icon: '/sharepoint.png',
            connected: true, // Always true for now as base
            onClick: () => { }, // No toast
            color: 'text-[#0078D4]'
        },
        {
            id: 'onedrive',
            name: 'OneDrive',
            type: 'Connector',
            description: 'File hosting and synchronization service',
            icon: '/onedrive.png',
            connected: false,
            onClick: () => handleComingSoon('OneDrive'),
            color: 'text-[#0078D4]'
        },
        {
            id: 'salesforce',
            name: 'Salesforce',
            type: 'Connector',
            description: 'Customer relationship management (CRM) platform',
            icon: '/salesforce.png',
            connected: false,
            badge: 'SOON',
            onClick: () => handleComingSoon('Salesforce'),
            color: 'text-[#00A1E0]'
        },
        {
            id: 'excel',
            name: 'Excel for Business',
            type: 'Connector',
            description: 'Spreadsheet analytics and data management',
            icon: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Microsoft_Office_Excel_%282019%E2%80%93present%29.svg',
            connected: false,
            onClick: () => handleComingSoon('Excel'),
            color: 'text-[#217346]'
        },
        {
            id: 'dataverse',
            name: 'Microsoft Dataverse',
            type: 'Connector',
            description: 'Smart, secure, and scalable data storage',
            icon: '/dataverse.png',
            connected: false,
            onClick: () => handleComingSoon('Dataverse'),
            color: 'text-[#007436]'
        },
        {
            id: 'office365',
            name: 'Office 365',
            type: 'Connector',
            description: 'Productivity suite integration',
            icon: 'https://upload.wikimedia.org/wikipedia/commons/5/5f/Microsoft_Office_logo_%282019%E2%80%93present%29.svg',
            connected: false,
            onClick: () => handleComingSoon('Office 365'),
            color: 'text-[#D83B01]'
        },
        {
            id: 'outlook',
            name: 'Office 365 Outlook',
            type: 'Connector',
            description: 'Email and calendar integration',
            icon: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Microsoft_Office_Outlook_%282018%E2%80%93present%29.svg',
            connected: false,
            onClick: () => handleComingSoon('Outlook'),
            color: 'text-[#0078D4]'
        },
        {
            id: 'fabric',
            name: 'Microsoft Fabric',
            type: 'Connector',
            description: 'All-in-one analytics solution',
            icon: 'https://upload.wikimedia.org/wikipedia/commons/4/4e/Microsoft_Fabric_logo.svg', // Placeholder/Generic if not exact
            connected: false,
            onClick: () => handleComingSoon('Fabric'),
            color: 'text-[#0078D4]'
        },
        {
            id: 'cosmos',
            name: 'Azure Cosmos DB',
            type: 'Connector',
            description: 'NoSQL database for modern app development',
            icon: 'https://upload.wikimedia.org/wikipedia/commons/c/c2/Azure_Cosmos_DB.svg',
            connected: false,
            onClick: () => handleComingSoon('Cosmos DB'),
            color: 'text-[#0078D4]'
        },
        {
            id: 'databricks',
            name: 'Azure Databricks',
            type: 'Connector',
            description: 'Unified data analytics platform',
            icon: 'https://upload.wikimedia.org/wikipedia/commons/6/63/Databricks_Logo.png',
            connected: false,
            onClick: () => handleComingSoon('Databricks'),
            color: 'text-[#FF3621]'
        },
        {
            id: 'mongodb',
            name: 'MongoDB',
            type: 'Connector',
            description: 'Flexible, scalable document database',
            icon: 'https://upload.wikimedia.org/wikipedia/commons/9/93/MongoDB_Logo.svg',
            connected: false,
            onClick: () => handleComingSoon('MongoDB'),
            color: 'text-[#47A248]'
        },
    ].map(tool => ({
        ...tool,
        badge: (tool as any).badge || (tool.id === 'jira' ? 'Preview' : undefined)
    }));

    const filteredTools = tools.filter(tool =>
        (activeFilter === 'All' || tool.type === activeFilter) &&
        tool.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className={cn(
                "w-full max-w-[1000px] h-[700px] rounded-[32px] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border relative",
                isLight ? "bg-[#F9F9F9] border-black/5 text-black" : "bg-[#121212] border-white/5 text-white"
            )}>
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 bg-black/5 hover:bg-black/10 rounded-full transition-all z-10"
                >
                    <X className={cn("w-5 h-5", isLight ? "text-black" : "text-white")} />
                </button>

                {/* Header */}
                <div className={cn("px-10 py-8 border-b", isLight ? "bg-white border-black/5" : "bg-[#171717] border-white/5")}>
                    <h2 className="text-2xl font-bold tracking-tight mb-2">{t('add_tool_title')}</h2>
                    <p className="text-sm opacity-60">{t('tools_description')}</p>
                </div>

                {/* Search & Filter */}
                <div className="px-10 py-6 flex items-center gap-4">
                    <div className={cn(
                        "flex-1 h-12 rounded-xl flex items-center px-4 gap-3 border transition-all focus-within:ring-2 focus-within:ring-[#D25353]/20",
                        isLight ? "bg-white border-black/10" : "bg-[#171717] border-white/10"
                    )}>
                        <Search className="w-5 h-5 opacity-40" />
                        <input
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search tools..."
                            className="bg-transparent outline-none text-sm font-medium w-full h-full placeholder:opacity-40"
                        />
                    </div>
                    <div className="flex gap-2">
                        {['All', 'Connector', 'Prompt', 'Flow'].map(filter => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={cn(
                                    "px-4 py-3 rounded-xl text-sm font-bold transition-all border",
                                    activeFilter === filter
                                        ? "bg-[#D25353] text-white border-[#D25353] shadow-lg shadow-[#D25353]/20"
                                        : (isLight ? "bg-white border-black/10 hover:bg-black/5" : "bg-[#171717] border-white/10 hover:bg-white/5")
                                )}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div className="flex-1 overflow-y-auto p-10 pt-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 content-start">
                    {filteredTools.map(tool => (
                        <div
                            key={tool.id}
                            className={cn(
                                "group p-6 rounded-[24px] border transition-all duration-300 flex flex-col gap-4 relative overflow-hidden h-[240px] justify-between",
                                isLight
                                    ? "bg-white border-black/5 hover:border-black/10 hover:shadow-lg hover:shadow-black/5"
                                    : "bg-[#171717] border-white/5 hover:border-white/10 hover:shadow-lg hover:shadow-black/20"
                            )}
                        >
                            <div className="flex items-start justify-between w-full">
                                <div className={cn(
                                    "w-14 h-14 rounded-2xl flex items-center justify-center p-3 transition-transform group-hover:scale-105",
                                    isLight ? "bg-gray-50 border border-black/5" : "bg-white/5 border border-white/5"
                                )}>
                                    <img src={tool.icon} alt={tool.name} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/50'} />
                                </div>
                                {tool.connected && (
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                                        {/* Disconnect Button if handler exists */}
                                        {tool.onClick && tool.id !== 'sharepoint' && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    tool.onClick?.();
                                                }}
                                                className={cn(
                                                    "p-1.5 rounded-lg transition-colors ml-1",
                                                    isLight ? "hover:bg-red-50 text-red-500/70 hover:text-red-600" : "hover:bg-red-900/20 text-red-400/70 hover:text-red-400"
                                                )}
                                                title={t('disconnect')}
                                            >
                                                <Unplug className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                )}
                                {!tool.connected && (
                                    <button
                                        onClick={tool.onClick}
                                        className={cn(
                                            "px-4 py-2 rounded-xl text-[11px] font-semibold transition-all shadow-sm",
                                            isLight ? "bg-black/5 hover:bg-black/10 text-black" : "bg-white/5 hover:bg-white/10 text-white"
                                        )}
                                    >
                                        Connect
                                    </button>
                                )}
                            </div>

                            <div className="flex-1 flex flex-col justify-end">
                                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                    <h3 className={cn("text-lg font-bold", isLight ? "text-black" : "text-white")}>{tool.name}</h3>
                                    {tool.badge && (
                                        <span className={cn(
                                            "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-[0.1em] leading-none mt-1 shadow-sm",
                                            tool.badge === 'Preview'
                                                ? (isLight ? "bg-amber-500/10 text-amber-600 border border-amber-500/20" : "bg-amber-500/10 text-amber-500 border border-amber-500/20")
                                                : tool.badge === 'SOON'
                                                    ? (isLight ? "bg-blue-500/10 text-blue-600 border border-blue-500/20" : "bg-blue-500/10 text-blue-500 border border-blue-500/20")
                                                    : (isLight ? "bg-black/5 text-black/50 border border-black/10" : "bg-white/5 text-white/50 border border-white/10")
                                        )}>{tool.badge}</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mb-3">
                                    <span className={cn(
                                        "text-[10px] font-semibold px-2 py-0.5 rounded-md uppercase tracking-wider opacity-50",
                                        isLight ? "bg-black/5" : "bg-white/5"
                                    )}>{tool.type}</span>
                                </div>
                                <p className={cn("text-sm leading-relaxed", isLight ? "text-black/60" : "text-white/50")}>
                                    {tool.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div >
    );
}
