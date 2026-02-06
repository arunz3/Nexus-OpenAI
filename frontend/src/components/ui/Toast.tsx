import { X, Check, Info, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { createPortal } from 'react-dom';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
    message: string;
    type?: ToastType;
    duration?: number;
    onClose: () => void;
    isLight: boolean;
}

export function Toast({ message, type = 'info', duration = 3000, onClose, isLight }: ToastProps) {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const icons = {
        success: <Check className="w-4 h-4 text-green-500" />,
        error: <X className="w-4 h-4 text-red-500" />,
        info: <Info className="w-4 h-4 text-blue-500" />,
        warning: <AlertTriangle className="w-4 h-4 text-yellow-500" />
    };

    return (
        <div className={cn(
            "fixed bottom-6 right-6 z-[200] flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl animate-in slide-in-from-right-full duration-300",
            isLight ? "bg-white border-black/10 text-black" : "bg-[#1f1f1f] border-white/10 text-white"
        )}>
            <div className={cn("p-1.5 rounded-full", isLight ? "bg-black/5" : "bg-white/5")}>
                {icons[type]}
            </div>
            <div className="text-sm font-medium">{message}</div>
            <button onClick={onClose} className="opacity-50 hover:opacity-100 transition-opacity ml-2">
                <X className="w-3.5 h-3.5" />
            </button>
        </div>
    );
}

// Global Toast Manager
let toastFn: ((message: string, type?: ToastType, duration?: number) => void) | null = null;

export const showToast = (message: string, type: ToastType = 'info', duration = 3000) => {
    if (toastFn) toastFn(message, type, duration);
};

export function ToastProvider({ children, isLight }: { children: React.ReactNode, isLight: boolean }) {
    const [toasts, setToasts] = useState<{ id: number; message: string; type: ToastType; duration: number }[]>([]);

    useEffect(() => {
        toastFn = (message, type = 'info', duration = 3000) => {
            const id = Date.now();
            setToasts(prev => [...prev, { id, message, type, duration }]);
        };
        return () => { toastFn = null; };
    }, []);

    const removeToast = (id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return (
        <>
            {children}
            {createPortal(
                <div className="fixed bottom-0 right-0 p-6 z-[200] flex flex-col gap-2 pointer-events-none">
                    {toasts.map(t => (
                        <div key={t.id} className="pointer-events-auto">
                            <Toast
                                message={t.message}
                                type={t.type}
                                duration={t.duration}
                                onClose={() => removeToast(t.id)}
                                isLight={isLight}
                            />
                        </div>
                    ))}
                </div>,
                document.body
            )}
        </>
    );
}
