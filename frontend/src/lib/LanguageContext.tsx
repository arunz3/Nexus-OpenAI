import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ja' | 'hi';

export const LANGUAGES: { [key in Language]: string } = {
    en: 'English',
    es: 'Español',
    fr: 'Français',
    de: 'Deutsch',
    zh: '中文',
    ja: '日本語',
    hi: 'हिन्दी'
};

const translations: { [key in Language]: { [key: string]: string } } = {
    en: {
        'settings': 'Settings',
        'general': 'General',
        'theme': 'Theme',
        'language': 'Language',
        'new_chat': 'New Chat',
        'history': 'History',
        'input_placeholder': 'Ask Powerede anything...',
        'apps': 'Apps',
        'connectors': 'Connectors',
        'tools_description': 'Let your agent do more. Connect external apps and data sources.',
        'coming_soon': 'Coming Soon',
        'connected': 'Connected',
        'disconnect': 'Disconnect',
        'light': 'Light',
        'dark': 'Dark',
        'system': 'System',
        'save': 'Save',
        'cancel': 'Cancel',
        'add_tool_title': 'Add tool',
        'clear_all': 'Clear All',
        'no_matches': 'No matches found',
        'search_history': 'Search history...',
        'you': 'YOU',
        'end_user': 'End User',
        'genai_assistant': 'GenAI Assistant'
    },
    es: {
        'settings': 'Configuración',
        'general': 'General',
        'theme': 'Tema',
        'language': 'Idioma',
        'new_chat': 'Nuevo Chat',
        'history': 'Historial',
        'input_placeholder': 'Pregunta lo que sea a Powerede...',
        'apps': 'Aplicaciones',
        'connectors': 'Conectores',
        'tools_description': 'Deja que tu agente haga más. Conecta aplicaciones y fuentes de datos externas.',
        'coming_soon': 'Próximamente',
        'connected': 'Conectado',
        'disconnect': 'Desconectar',
        'light': 'Claro',
        'dark': 'Oscuro',
        'system': 'Sistema',
        'save': 'Guardar',
        'cancel': 'Cancelar',
        'add_tool_title': 'Añadir herramienta',
        'clear_all': 'Borrar todo',
        'no_matches': 'No se encontraron coincidencias',
        'search_history': 'Buscar historial...',
        'you': 'TÚ',
        'end_user': 'Usuario Final',
        'genai_assistant': 'Asistente GenAI'
    },
    fr: {
        'settings': 'Paramètres',
        'general': 'Général',
        'theme': 'Thème',
        'language': 'Langue',
        'new_chat': 'Nouvelle discussion',
        'history': 'Historique',
        'input_placeholder': 'Demandez n\'importe quoi à Powerede...',
        'apps': 'Applications',
        'connectors': 'Connecteurs',
        'tools_description': 'Laissez votre agent en faire plus. Connectez des applications et sources de données externes.',
        'coming_soon': 'Bientôt disponible',
        'connected': 'Connecté',
        'disconnect': 'Déconnecter',
        'light': 'Clair',
        'dark': 'Sombre',
        'system': 'Système',
        'save': 'Enregistrer',
        'cancel': 'Annuler',
        'add_tool_title': 'Ajouter un outil',
        'clear_all': 'Tout effacer',
        'no_matches': 'Aucune correspondance trouvée',
        'search_history': 'Rechercher dans l\'historique...',
        'you': 'VOUS',
        'end_user': 'Utilisateur Final',
        'genai_assistant': 'Assistant GenAI'
    },
    de: {
        'settings': 'Einstellungen',
        'general': 'Allgemein',
        'theme': 'Thema',
        'language': 'Sprache',
        'new_chat': 'Neuer Chat',
        'history': 'Verlauf',
        'input_placeholder': 'Fragen Sie Powerede alles...',
        'apps': 'Apps',
        'connectors': 'Verbindungen',
        'tools_description': 'Lassen Sie Ihren Agenten mehr tun. Verbinden Sie externe Apps und Datenquellen.',
        'coming_soon': 'Demnächst',
        'connected': 'Verbunden',
        'disconnect': 'Trennen',
        'light': 'Hell',
        'dark': 'Dunkel',
        'system': 'System',
        'save': 'Speichern',
        'cancel': 'Abbrechen',
        'add_tool_title': 'Werkzeug hinzufügen',
        'clear_all': 'Alles löschen',
        'no_matches': 'Keine Übereinstimmungen gefunden',
        'search_history': 'Verlauf durchsuchen...',
        'you': 'DU',
        'end_user': 'Endbenutzer',
        'genai_assistant': 'GenAI Assistent'
    },
    zh: {
        'settings': '设置',
        'general': '常规',
        'theme': '主题',
        'language': '语言',
        'new_chat': '新对话',
        'history': '历史记录',
        'input_placeholder': '向 Powerede 提问...',
        'apps': '应用',
        'connectors': '连接器',
        'tools_description': '让您的代理做更多事情。连接外部应用程序和数据源。',
        'coming_soon': '即将推出',
        'connected': '已连接',
        'disconnect': '断开连接',
        'light': '亮色',
        'dark': '暗色',
        'system': '系统',
        'save': '保存',
        'cancel': '取消',
        'add_tool_title': '添加工具',
        'clear_all': '清除所有',
        'no_matches': '未找到匹配项',
        'search_history': '搜索历史...',
        'you': '你',
        'end_user': '最终用户',
        'genai_assistant': 'GenAI 助手'
    },
    ja: {
        'settings': '設定',
        'general': '一般',
        'theme': 'テーマ',
        'language': '言語',
        'new_chat': '新しいチャット',
        'history': '履歴',
        'input_placeholder': 'Poweredeに何でも聞いてください...',
        'apps': 'アプリ',
        'connectors': 'コネクタ',
        'tools_description': 'エージェントにもっと仕事をさせましょう。外部アプリやデータソースを接続します。',
        'coming_soon': '近日公開',
        'connected': '接続済み',
        'disconnect': '切断',
        'light': 'ライト',
        'dark': 'ダーク',
        'system': 'システム',
        'save': '保存',
        'cancel': 'キャンセル',
        'add_tool_title': 'ツールを追加',
        'clear_all': 'すべてクリア',
        'no_matches': '一致するものは見つかりませんでした',
        'search_history': '履歴を検索...',
        'you': 'あなた',
        'end_user': 'エンドユーザー',
        'genai_assistant': 'GenAIアシスタント'
    },
    hi: {
        'settings': 'सेटिंग्स',
        'general': 'सामान्य',
        'theme': 'थीम',
        'language': 'भाषा',
        'new_chat': 'नया चैट',
        'history': 'इतिहास',
        'input_placeholder': 'Powerede से कुछ भी पूछें...',
        'apps': 'ऐप्स',
        'connectors': 'कनेक्टर्स',
        'tools_description': 'अपने एजेंट को और अधिक करने दें। बाहरी ऐप्स और डेटा स्रोतों को कनेक्ट करें।',
        'coming_soon': 'जल्द आ रहा है',
        'connected': 'जुड़ा हुआ',
        'disconnect': 'डिस्कनेक्ट',
        'light': 'लाइट',
        'dark': 'डार्क',
        'system': 'सिस्टम',
        'save': 'सहेजें',
        'cancel': 'रद्द करें',
        'add_tool_title': 'टूल जोड़ें',
        'clear_all': 'सभी साफ़ करें',
        'no_matches': 'कोई मैच नहीं मिला',
        'search_history': 'इतिहास खोजें...',
        'you': 'आप',
        'end_user': 'अंतिम उपयोगकर्ता',
        'genai_assistant': 'GenAI सहायक'
    }
};

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguage] = useState<Language>(() => {
        return (localStorage.getItem('language') as Language) || 'en';
    });

    useEffect(() => {
        localStorage.setItem('language', language);
    }, [language]);

    const t = (key: string) => {
        return translations[language][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
