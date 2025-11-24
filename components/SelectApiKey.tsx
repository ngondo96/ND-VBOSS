import React from 'react';
import { useApp } from '../context/AppContext';
import { Button } from './ui';
import { toast } from './Toast';

const SelectApiKey: React.FC = () => {
    const { dispatch } = useApp();

    const handleSelectKey = async () => {
        if ((window as any).aistudio && typeof (window as any).aistudio.openSelectKey === 'function') {
            try {
                await (window as any).aistudio.openSelectKey();
                // Per guidelines, assume success and proceed.
                dispatch({ type: 'SET_KEY_SELECTION_REQUIRED', payload: false });
                toast("API Key selected. You can now use all features.", "success");
            } catch (e) {
                console.error("Could not open API key selection dialog:", e);
                toast("Could not open API key selection dialog.", "error");
            }
        } else {
            toast("API key selection is not available in this environment.", "error");
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-[#0D0D0D] text-white p-8">
            <div className="max-w-2xl text-center bg-[#1A1A1A]/50 backdrop-blur-md border border-gray-800 rounded-xl p-8 shadow-2xl shadow-black/50">
                <h1 className="text-3xl font-black mb-4 text-[#FF6B00]">API Key Required</h1>
                <p className="text-gray-300 mb-6">
                    To use advanced features like high-quality image generation (Step 7), this application requires you to select your own Google AI API key from a paid Google Cloud project.
                </p>
                <p className="text-gray-400 mb-8">
                    Your key is stored securely and used only for your requests. For information on pricing and setting up a project, please visit the{' '}
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-[#FF6B00] underline hover:text-orange-400">
                        official billing documentation
                    </a>.
                </p>
                <div className="max-w-sm mx-auto">
                    <Button onClick={handleSelectKey}>
                        Select Your API Key
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default SelectApiKey;
