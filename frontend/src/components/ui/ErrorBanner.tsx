import React from 'react';
import { AlertCircle } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface ErrorBannerProps {
    title?: string;
    message: string;
    className?: string;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ title = 'Error', message, className }) => {
    return (
        <div className={twMerge("flex flex-col items-center justify-center p-6 bg-red-50 rounded-lg text-red-600 border border-red-100", className)}>
            <AlertCircle className="w-12 h-12 mb-4 text-red-500" />
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-center">{message}</p>
        </div>
    );
};
