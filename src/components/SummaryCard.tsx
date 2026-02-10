import React from 'react';

import { twMerge } from 'tailwind-merge';

interface SummaryCardProps {
    title: string;
    amount: number;
    variant?: 'neutral' | 'positive' | 'negative';
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ title, amount, variant = 'neutral' }) => {
    const isPositive = amount > 0;
    const isNegative = amount < 0;

    // Override variant based on amount sign if neutral
    const finalVariant = variant !== 'neutral' ? variant : (isPositive ? 'positive' : isNegative ? 'negative' : 'neutral');

    const colorClass = {
        neutral: "text-slate-200",
        positive: "text-mint-400",
        negative: "text-red-400"
    }[finalVariant];

    return (
        <div className="bg-dark-card border border-slate-700 p-6 rounded-xl flex flex-col items-center justify-center">
            <h3 className="text-slate-400 text-sm mb-1 uppercase tracking-wider">{title}</h3>
            <p className={twMerge("text-2xl font-bold", colorClass)}>
                ${Math.abs(amount).toFixed(2)}
            </p>
            {finalVariant !== 'neutral' && amount !== 0 && (
                <span className="text-xs text-slate-500 mt-1">{isPositive ? "owes you" : "you owe"}</span>
            )}
        </div>
    );
};
