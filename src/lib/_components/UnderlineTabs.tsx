'use client';

import { cn } from '@/lib/_utils/utils';

export interface TabOption<T extends string> {
    id: T;
    label: string;
}

/**
 * Abas sublinhadas do admin. `list`: filtros acima de tabelas, com o traço que se estende à
 * direita. `compact`: alternância dentro dos editores.
 */
export function UnderlineTabs<T extends string>({
    options,
    value,
    onChange,
    variant = 'list',
}: {
    options: TabOption<T>[];
    value: T;
    onChange: (value: T) => void;
    variant?: 'list' | 'compact';
}) {
    const tabs = (
        <div
            role="tablist"
            className={cn('border-border flex gap-1 border-b', variant === 'list' && 'shrink-0')}
        >
            {options.map(option => (
                <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={value === option.id}
                    onClick={() => onChange(option.id)}
                    className={cn(
                        '-mb-px border-b-2 text-sm font-medium transition-colors',
                        variant === 'list' ? 'px-4 py-2.5' : 'px-3 py-2',
                        value === option.id
                            ? 'border-accent text-accent'
                            : 'text-muted-foreground hover:text-foreground border-transparent',
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
    if (variant === 'compact') return tabs;
    return (
        <div className="relative z-10 flex items-end px-1">
            {tabs}
            <div className="from-border h-px flex-1 bg-gradient-to-r from-0% to-transparent" />
        </div>
    );
}
