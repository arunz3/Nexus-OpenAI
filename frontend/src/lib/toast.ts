type ToastType = 'success' | 'danger' | 'info' | 'warning' | 'dark';

let toastFn: ((message: string, type?: ToastType, title?: string, duration?: number) => void) | null = null;

export const registerToastFn = (fn: (message: string, type?: ToastType, title?: string, duration?: number) => void) => {
    toastFn = fn;
};

export const unregisterToastFn = () => {
    toastFn = null;
};

export const showToast = (message: string, type: ToastType = 'info', title?: string, duration = 4000) => {
    if (toastFn) toastFn(message, type, title, duration);
};
