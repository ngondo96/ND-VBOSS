import React from 'react';
import { useApp } from '../context/AppContext';
import { toast } from './Toast';

export const Header: React.FC<{ progress: string }> = ({ progress }) => {
    const { state, dispatch } = useApp();

    const handleReset = () => {
        if (window.confirm("Are you sure you want to reset all progress? This action cannot be undone.")) {
            // Clear all stored data from the browser to prevent reloading old state.
            localStorage.clear();
            // Dispatch the reset action to immediately clear the in-memory state without a page reload.
            dispatch({ type: 'RESET_ALL' });
            toast("Project has been completely reset.", "success");
        }
    };

    const handleSave = () => {
        try {
            localStorage.setItem('nd-vboss-autosave', JSON.stringify(state));
            toast('Project saved successfully!', 'success');
        } catch (error) {
            toast('Failed to save project.', 'error');
        }
    };
    
    return (
        <header className="sticky top-0 z-50 bg-[#0D0D0D]/80 backdrop-blur-lg border-b border-gray-900 p-4">
            <div className="max-w-screen-2xl mx-auto flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <h1 className="text-2xl font-black tracking-tighter text-white">
                        ND <span className="text-[#FF6B00]">VBOSS</span>
                    </h1>
                    <div className="hidden sm:flex items-center space-x-2 bg-[#1A1A1A] px-3 py-1 rounded-full text-sm">
                        <span className="text-gray-400">Tiến trình:</span>
                        <span className="font-bold text-white">{progress}</span>
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <button onClick={handleReset} className="px-3 py-2 text-sm font-medium bg-[#1A1A1A] text-gray-300 rounded-md hover:bg-red-800/50 hover:text-white transition-colors">Reset All</button>
                    <button onClick={handleSave} className="px-3 py-2 text-sm font-medium bg-[#1A1A1A] text-gray-300 rounded-md hover:bg-[#FF6B00]/20 hover:text-[#FF6B00] transition-colors">Save Project</button>
                </div>
            </div>
        </header>
    );
};