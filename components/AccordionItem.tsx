
import React from 'react';
import type { Step } from '../types';

interface AccordionItemProps {
    step: Step;
    title: string;
    isOpen: boolean;
    onToggle: () => void;
    isComplete: boolean;
    isUnlocked: boolean;
    children: React.ReactNode;
}

const CheckIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
    </svg>
);

const LockIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
    </svg>
);


export const AccordionItem: React.FC<AccordionItemProps> = ({ step, title, isOpen, onToggle, isComplete, isUnlocked, children }) => {
    return (
        <div className={`bg-[#1A1A1A]/50 backdrop-blur-md border border-gray-800 rounded-xl transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${isOpen ? 'shadow-lg shadow-black/30' : 'hover:border-gray-700'}`}>
            <button
                onClick={onToggle}
                disabled={!isUnlocked}
                className="w-full flex items-center justify-between p-4 sm:p-5 text-left disabled:cursor-not-allowed group"
            >
                <div className="flex items-center space-x-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg transition-colors duration-300 ${isOpen ? 'bg-[#FF6B00] text-white' : 'bg-gray-700 text-gray-300'}`}>
                        {step}
                    </div>
                    <h2 className={`text-lg sm:text-xl font-bold transition-colors duration-300 ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>{title}</h2>
                    {!isUnlocked && <LockIcon className="w-5 h-5 text-gray-500" />}
                    {isComplete && isUnlocked && <CheckIcon className="w-6 h-6 text-green-500" />}
                </div>
                <svg
                    className={`w-6 h-6 transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${isOpen ? 'transform rotate-180' : ''} ${isUnlocked ? 'text-gray-400 group-hover:text-[#FF6B00]' : 'text-gray-600'}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                </svg>
            </button>
            <div
                className="grid transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]"
                style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
            >
                <div className="overflow-hidden">
                    <div className="p-4 sm:p-5 border-t border-gray-800">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};
