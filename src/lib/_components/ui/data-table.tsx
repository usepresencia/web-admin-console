'use client';

import { cn } from '@/lib/_utils/utils';
import { ChevronDown, ChevronUp, Filter, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';

export type DataTableColumn<T> = {
    key: keyof T;
    header: string;
    sortable?: boolean;
    filterable?: boolean;
    render?: (value: T[keyof T], row: T) => React.ReactNode;
    width?: string;
    className?: string;
};

export type DataTableProps<T> = {
    data: T[];
    columns: DataTableColumn<T>[];
    className?: string;
    searchable?: boolean;
    searchPlaceholder?: string;
    itemsPerPage?: number;
    showPagination?: boolean;
    striped?: boolean;
    hoverable?: boolean;
    bordered?: boolean;
    compact?: boolean;
    loading?: boolean;
    emptyMessage?: string;
    onRowClick?: (row: T, index: number) => void;
    headerAction?: React.ReactNode;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function DataTable<T extends Record<string, any>>({
    data,
    columns,
    className,
    searchable = true,
    searchPlaceholder = 'Buscar...',
    itemsPerPage = 10,
    showPagination = true,
    striped = false,
    hoverable = true,
    bordered = true,
    compact = false,
    loading = false,
    emptyMessage = 'Nenhum dado disponível',
    onRowClick,
    headerAction,
}: DataTableProps<T>) {
    const [search, setSearch] = useState('');
    const [sortConfig, setSortConfig] = useState<{
        key: keyof T | null;
        direction: 'asc' | 'desc';
    }>({ key: null, direction: 'asc' });
    const [currentPage, setCurrentPage] = useState(1);
    const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

    const filteredData = useMemo(() => {
        let filtered = [...data];

        if (search) {
            filtered = filtered.filter(row =>
                columns.some(column => {
                    const value = row[column.key];
                    return value?.toString().toLowerCase().includes(search.toLowerCase());
                }),
            );
        }

        Object.entries(columnFilters).forEach(([key, value]) => {
            if (value) {
                filtered = filtered.filter(row => {
                    const rowValue = row[key as keyof T];
                    return rowValue?.toString().toLowerCase().includes(value.toLowerCase());
                });
            }
        });

        return filtered;
    }, [data, search, columnFilters, columns]);

    const sortedData = useMemo(() => {
        if (!sortConfig.key) return filteredData;

        return [...filteredData].sort((a, b) => {
            const aValue = a[sortConfig.key!];
            const bValue = b[sortConfig.key!];

            if (aValue == null) return 1;
            if (bValue == null) return -1;
            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [filteredData, sortConfig]);

    const paginatedData = useMemo(() => {
        if (!showPagination) return sortedData;
        const startIndex = (currentPage - 1) * itemsPerPage;
        return sortedData.slice(startIndex, startIndex + itemsPerPage);
    }, [sortedData, currentPage, itemsPerPage, showPagination]);

    const totalPages = Math.ceil(sortedData.length / itemsPerPage);

    const handleSort = (key: keyof T) => {
        setSortConfig(current => ({
            key,
            direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
        }));
    };

    const handleColumnFilter = (key: string, value: string) => {
        setColumnFilters(prev => ({ ...prev, [key]: value }));
        setCurrentPage(1);
    };

    const clearColumnFilter = (key: string) => {
        setColumnFilters(prev => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
    };

    if (loading) {
        return (
            <div className={cn('bg-card w-full rounded-2xl', className)}>
                <div className="animate-pulse p-6">
                    {searchable && <div className="bg-muted mb-6 h-11 rounded-2xl" />}
                    <div className="border-border overflow-hidden border">
                        <div className="bg-muted/30 h-14" />
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="border-border bg-card h-14 border-t" />
                        ))}
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                        <div className="bg-muted h-4 w-48 rounded" />
                        <div className="flex gap-2">
                            <div className="bg-muted h-9 w-20 rounded-2xl" />
                            <div className="bg-muted size-9 rounded-2xl" />
                            <div className="bg-muted size-9 rounded-2xl" />
                            <div className="bg-muted h-9 w-16 rounded-2xl" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className={cn(
                'bg-card w-full rounded-2xl',
                bordered && 'border-border border',
                className,
            )}
        >
            {(searchable || headerAction) && (
                <div className="border-border flex flex-col items-start gap-4 border-b p-4 sm:flex-row sm:items-center">
                    {searchable && (
                        <div className="relative w-full sm:max-w-sm sm:flex-1">
                            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder={searchPlaceholder}
                                value={search}
                                onChange={e => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="border-input bg-background focus:ring-ring w-full rounded-2xl border py-2.5 pr-4 pl-10 text-sm transition-all focus:border-transparent focus:ring-2 focus:outline-none"
                            />
                        </div>
                    )}
                    {headerAction && <div className="ml-auto shrink-0">{headerAction}</div>}
                </div>
            )}

            <div
                className={cn(
                    'bg-muted/30 overflow-hidden',
                    searchable ? 'rounded-b-2xl' : 'rounded-2xl',
                )}
            >
                <div className="overflow-x-auto">
                    <table className="w-full min-w-full">
                        <thead className="bg-muted/30">
                            <tr>
                                {columns.map(column => (
                                    <th
                                        key={String(column.key)}
                                        className={cn(
                                            'text-muted-foreground bg-muted/30 font-medium',
                                            compact ? 'px-4 py-3' : 'px-6 py-4',
                                            column.sortable &&
                                                'hover:bg-muted/50 cursor-pointer transition-colors',
                                            column.className ?? 'text-left',
                                        )}
                                        onClick={() => column.sortable && handleSort(column.key)}
                                        style={column.width ? { width: column.width } : undefined}
                                    >
                                        <div
                                            className={cn(
                                                'flex items-center gap-2',
                                                column.className?.includes('center')
                                                    ? 'justify-center'
                                                    : 'justify-between',
                                            )}
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-semibold">
                                                    {column.header}
                                                </span>
                                                {column.sortable && (
                                                    <div className="flex flex-col">
                                                        <ChevronUp
                                                            className={cn(
                                                                'size-3',
                                                                sortConfig.key === column.key &&
                                                                    sortConfig.direction === 'asc'
                                                                    ? 'text-primary'
                                                                    : 'text-muted-foreground/40',
                                                            )}
                                                        />
                                                        <ChevronDown
                                                            className={cn(
                                                                '-mt-1 size-3',
                                                                sortConfig.key === column.key &&
                                                                    sortConfig.direction === 'desc'
                                                                    ? 'text-primary'
                                                                    : 'text-muted-foreground/40',
                                                            )}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                            {column.filterable && (
                                                <Filter className="text-muted-foreground/50 size-3" />
                                            )}
                                        </div>
                                        {column.filterable && (
                                            <div className="relative mt-3">
                                                <input
                                                    type="text"
                                                    placeholder="Filtrar..."
                                                    value={columnFilters[String(column.key)] || ''}
                                                    onChange={e =>
                                                        handleColumnFilter(
                                                            String(column.key),
                                                            e.target.value,
                                                        )
                                                    }
                                                    onClick={e => e.stopPropagation()}
                                                    className="border-input bg-background focus:ring-ring w-full rounded-md border px-3 py-1.5 text-xs transition-all focus:ring-1 focus:outline-none"
                                                />
                                                {columnFilters[String(column.key)] && (
                                                    <button
                                                        onClick={e => {
                                                            e.stopPropagation();
                                                            clearColumnFilter(String(column.key));
                                                        }}
                                                        className="text-muted-foreground hover:text-foreground absolute top-1 right-2 text-xs transition-colors"
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-card">
                            {paginatedData.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={columns.length}
                                        className={cn(
                                            'text-muted-foreground bg-card text-center',
                                            compact ? 'px-4 py-12' : 'px-6 py-16',
                                        )}
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="text-4xl">📊</div>
                                            <div className="font-medium">{emptyMessage}</div>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginatedData.map((row, index) => (
                                    <tr
                                        key={index}
                                        className={cn(
                                            'border-border bg-card border-t transition-colors',
                                            striped && index % 2 === 0 && 'bg-muted/20',
                                            hoverable && 'hover:bg-muted/30',
                                            onRowClick && 'cursor-pointer',
                                        )}
                                        onClick={e => {
                                            if (!onRowClick) return;
                                            const target = e.target as HTMLElement | null;
                                            if (
                                                target?.closest(
                                                    'button, a, input, select, textarea, [role="button"], [role="menuitem"]',
                                                )
                                            ) {
                                                return;
                                            }
                                            onRowClick(row, index);
                                        }}
                                    >
                                        {columns.map(column => (
                                            <td
                                                key={String(column.key)}
                                                className={cn(
                                                    'text-foreground text-sm',
                                                    compact ? 'px-4 py-3' : 'px-6 py-4',
                                                    column.className,
                                                )}
                                            >
                                                {column.render
                                                    ? column.render(row[column.key], row)
                                                    : String(row[column.key] ?? '')}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showPagination && totalPages > 1 && (
                <div className="border-border bg-card flex flex-col items-center justify-between gap-4 border-t p-4 sm:flex-row">
                    <div className="text-muted-foreground order-2 text-sm sm:order-1">
                        Mostrando {(currentPage - 1) * itemsPerPage + 1} a{' '}
                        {Math.min(currentPage * itemsPerPage, sortedData.length)} de{' '}
                        {sortedData.length} resultados
                    </div>
                    <div className="order-1 flex items-center gap-2 sm:order-2">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="border-input hover:bg-muted rounded-2xl border px-3 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Anterior
                        </button>
                        <div className="hidden items-center gap-1 sm:flex">
                            {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                                const pageNumber =
                                    currentPage <= 3
                                        ? i + 1
                                        : currentPage >= totalPages - 2
                                          ? totalPages - 4 + i
                                          : currentPage - 2 + i;

                                if (pageNumber < 1 || pageNumber > totalPages) return null;

                                return (
                                    <button
                                        key={pageNumber}
                                        onClick={() => setCurrentPage(pageNumber)}
                                        className={cn(
                                            'border-input hover:bg-muted rounded-2xl border px-3 py-2 text-sm transition-colors',
                                            currentPage === pageNumber &&
                                                'border-primary bg-primary text-primary-foreground hover:bg-primary/90',
                                        )}
                                    >
                                        {pageNumber}
                                    </button>
                                );
                            })}
                        </div>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="border-input hover:bg-muted rounded-2xl border px-3 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Próximo
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
