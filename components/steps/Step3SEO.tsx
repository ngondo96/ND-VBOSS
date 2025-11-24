
import React from 'react';
import { useApp } from '../../context/AppContext';
import { LoadingSpinner } from '../ui';
import { toast } from '../Toast';

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        toast("Đã sao chép!", 'success');
    };
    return (
        <button onClick={handleCopy} className="text-gray-400 hover:text-[#FF6B00] transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
        </button>
    );
};

const SEOField: React.FC<{ label: string; value: string | string[] }> = ({ label, value }) => {
    const displayValue = Array.isArray(value) ? value.join(', ') : value;
    return (
        <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
            <div className="flex items-center space-x-2 bg-gray-800/50 p-3 rounded-md border border-gray-700">
                <p className="flex-grow text-white">{displayValue}</p>
                {displayValue && <CopyButton text={displayValue} />}
            </div>
        </div>
    );
};

export const Step3SEO: React.FC = () => {
    const { state } = useApp();
    const { step3 } = state;

    if (step3.status === 'loading') {
        return <div className="flex justify-center items-center h-24"><LoadingSpinner /></div>;
    }
    
    if (step3.status === 'idle' && !step3.title) {
        return <p className="text-gray-500 text-center">Hoàn thành STEP 2 để tự động tạo SEO.</p>;
    }

    return (
        <div className="space-y-4">
            <SEOField label="Tiêu đề chuẩn SEO" value={step3.title} />
            <SEOField label="Mô tả SEO + CTA" value={step3.description} />
            <SEOField label="Hashtag" value={step3.hashtags} />
            <SEOField label="Tag" value={step3.tags} />
        </div>
    );
};
