import { X, Check, Info, AlertTriangle, TriangleAlert } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { createPortal } from 'react-dom';
import { registerToastFn, unregisterToastFn } from '../../lib/toast';

type ToastType = 'success' | 'danger' | 'info' | 'warning' | 'dark';

interface ToastProps {
    title?: string;
    message: string;
    type?: ToastType;
    duration?: number;
    onClose: () => void;
}

export function Toast({ title, message, type = 'info', duration = 4000, onClose }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const styles = {
        info: "text-blue-950 bg-blue-100 border-blue-200 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-500/20",
        danger: "text-red-950 bg-red-100 border-red-200 dark:bg-red-900/40 dark:text-red-200 dark:border-red-500/20",
        success: "text-green-950 bg-green-100 border-green-200 dark:bg-green-900/40 dark:text-green-200 dark:border-green-500/20",
        warning: "text-yellow-950 bg-yellow-100 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-200 dark:border-yellow-500/20",
        dark: "text-zinc-950 bg-zinc-100 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700/30"
    };

    const icons = {
        info: <Info className="w-4 h-4" />,
        danger: <TriangleAlert className="w-4 h-4" />,
        success: <Check className="w-4 h-4" />,
        warning: <AlertTriangle className="w-4 h-4" />,
        dark: <Info className="w-4 h-4" />
    };

    const defaultTitles = {
        info: "Info alert!",
        danger: "Alert!",
        success: "Success alert!",
        warning: "Warning alert!",
        dark: "Dark alert!"
    };

    return (
        <div
            className={cn(
                "flex items-start sm:items-center p-4 mb-4 text-sm rounded-xl border shadow-xl animate-in slide-in-from-right-full duration-300 max-w-md pointer-events-auto shrink-0",
                styles[type]
            )}
            role="alert"
        >
            <div className="shrink-0 mt-0.5 sm:mt-0 me-2">
                {icons[type]}
            </div>
            <div className="flex-1">
                <span className="font-bold me-1">{title || defaultTitles[type]}</span>
                {message}
            </div>
            <button
                onClick={onClose}
                className="ms-auto -mx-1.5 -my-1.5 p-1.5 inline-flex items-center justify-center h-8 w-8 transition-opacity opacity-50 hover:opacity-100"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<{ id: number; message: string; type: ToastType; title?: string; duration: number }[]>([]);

    useEffect(() => {
        registerToastFn((message, type = 'info', title, duration = 4000) => {
            const id = Date.now();
            setToasts(prev => [...prev, { id, message, type, title, duration }]);
        });
        return () => { unregisterToastFn(); };
    }, []);

    const removeToast = (id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return (
        <>
            {children}
            {createPortal(
                <div className="fixed bottom-6 right-6 z-[200] flex flex-col items-end pointer-events-none">
                    {toasts.map(t => (
                        <Toast
                            key={t.id}
                            title={t.title}
                            message={t.message}
                            type={t.type}
                            duration={t.duration}
                            onClose={() => removeToast(t.id)}
                        />
                    ))}
                </div>,
                document.body
            )}
        </>
    );
}

