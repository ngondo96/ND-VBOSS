
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    isLoading?: boolean;
    children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', isLoading = false, children, className = '', ...props }) => {
    const baseClasses = "relative w-full text-center px-6 py-3 text-base font-bold rounded-lg transition-all duration-300 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed group";
    
    const variantClasses = {
        primary: "bg-[#FF6B00] text-white shadow-[0_0_15px_rgba(255,107,0,0.5)] hover:shadow-[0_0_25px_rgba(255,107,0,0.8)]",
        secondary: "bg-[#1A1A1A] text-gray-300 border border-gray-700 hover:bg-gray-800 hover:border-[#FF6B00]",
        danger: "bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)] hover:shadow-[0_0_25px_rgba(220,38,38,0.8)]",
    };
    
    return (
        <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props} disabled={isLoading || props.disabled}>
            <span className={`absolute top-0 left-0 w-full h-full bg-white/10 opacity-0 group-hover:opacity-100 group-active:bg-white/20 transition-opacity duration-300`}></span>
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <LoadingSpinner />
                </div>
            )}
            <span className={isLoading ? 'opacity-0' : 'opacity-100'}>{children}</span>
        </button>
    );
};


interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({ label, children, ...props }) => (
    <div className="w-full">
        <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
        <select
            className="w-full bg-[#1A1A1A] border border-gray-700 rounded-md p-2 text-white focus:ring-2 focus:ring-[#FF6B00] focus:border-[#FF6B00] transition"
            {...props}
        >
            {children}
        </select>
    </div>
);

export const LoadingSpinner: React.FC = () => (
    <div className="w-6 h-6 border-4 border-t-[#FF6B00] border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
);

interface ProgressBarProps {
    progress: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress }) => (
    <div className="w-full bg-[#1A1A1A] rounded-full h-2.5 overflow-hidden">
        <div 
            className="bg-[#FF6B00] h-2.5 rounded-full transition-all duration-500 ease-out animate-pulse" 
            style={{ width: `${progress}%` }}
        ></div>
    </div>
);

export const SkeletonLoader: React.FC<{ className?: string }> = ({ className = 'h-4 bg-gray-700 rounded w-3/4' }) => (
    <div className={`animate-pulse ${className}`}></div>
);
