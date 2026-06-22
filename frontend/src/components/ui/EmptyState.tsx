import React from 'react';
import { Search } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface EmptyStateProps {
    title?: string;
    description: string;
    icon?: React.ElementType;
    action?: React.ReactNode;
    className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    title = 'No results found',
    description,
    icon: Icon = Search,
    action,
    className
}) => {
    return (
        <div className={twMerge("flex flex-col items-center justify-center py-20 text-gray-500 border-2 border-dashed border-gray-200 rounded-xl", className)}>
            <div className="bg-gray-100 p-4 rounded-full mb-4">
                <Icon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
            <p className="max-w-md text-center mb-6">{description}</p>
            {action && (
                <div>{action}</div>
            )}
        </div>
    );
};
