
import React, { useState, useEffect, useCallback } from 'react';

type ToastType = 'success' | 'info' | 'error';

interface ToastMessage {
    id: number;
    message: string;
    type: ToastType;
}

let toastId = 0;
const toastListeners = new Set<(toast: ToastMessage) => void>();

export const toast = (message: string, type: ToastType = 'info') => {
    toastId += 1;
    toastListeners.forEach(listener => listener({ id: toastId, message, type }));
};

const Toast: React.FC<{ message: ToastMessage; onDismiss: (id: number) => void }> = ({ message, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onDismiss(message.id);
        }, 5000);
        return () => clearTimeout(timer);
    }, [message.id, onDismiss]);

    const colors = {
        success: 'bg-green-500/80 border-green-400',
        info: 'bg-blue-500/80 border-blue-400',
        error: 'bg-red-500/80 border-red-400',
    };

    const icons = {
        success: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
        info: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
        error: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    }

    return (
        <div className={`flex items-center space-x-3 p-3 text-white rounded-lg shadow-2xl backdrop-blur-md border animate-fade-in-up ${colors[message.type]}`}>
           {icons[message.type]}
            <span>{message.message}</span>
            <button onClick={() => onDismiss(message.id)} className="ml-auto text-white/70 hover:text-white">&times;</button>
        </div>
    );
};

export const ToastContainer: React.FC = () => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    useEffect(() => {
        const addToast = (newToast: ToastMessage) => {
            setToasts(currentToasts => [newToast, ...currentToasts]);
        };
        toastListeners.add(addToast);
        return () => {
            toastListeners.delete(addToast);
        };
    }, []);

    const handleDismiss = useCallback((id: number) => {
        setToasts(currentToasts => currentToasts.filter(t => t.id !== id));
    }, []);

    return (
        <div className="fixed bottom-5 right-5 z-[100] space-y-3 w-80">
            {toasts.map(t => (
                <Toast key={t.id} message={t} onDismiss={handleDismiss} />
            ))}
        </div>
    );
};
