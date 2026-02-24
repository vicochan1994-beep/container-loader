import React from 'react';
import { Trash2 } from 'lucide-react';

interface CardProps {
    title: string;
    selected?: boolean;
    onClick?: () => void;
    onDelete?: (e: React.MouseEvent) => void;
}

export const Card: React.FC<CardProps> = ({ title, selected, onClick, onDelete }) => {
    return (
        <div
            onClick={onClick}
            className={`
                relative h-[44px] flex items-center justify-center rounded-md cursor-pointer transition-all border group select-none
                ${selected
                    ? 'bg-blue-500 text-white border-blue-500 shadow-[0_2px_8px_rgba(59,130,246,0.25)]'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:shadow-sm'
                }
            `}
        >
            <span className="text-[12px] font-light tracking-wide truncate px-4">{title}</span>

            {onDelete && (
                <button
                    onClick={onDelete}
                    className={`absolute right-2 p-1 rounded transition-opacity opacity-0 group-hover:opacity-100
                        ${selected ? 'text-blue-200 hover:text-white' : 'text-gray-300 hover:text-red-500'}
                    `}
                >
                    <Trash2 size={12} />
                </button>
            )}
        </div>
    );
};
