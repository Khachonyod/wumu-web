'use client';

import { useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { DeckFilters } from '@/types/game';

interface FilterBarProps {
    filters: DeckFilters;
    onApply: (next: DeckFilters) => void;
}

export function FilterBar({ filters, onApply }: FilterBarProps) {
    const [open, setOpen] = useState(false);
    const [genres, setGenres] = useState(filters.genres ?? '');
    const [maxPrice, setMaxPrice] = useState(
        filters.maxPrice !== undefined ? String(filters.maxPrice) : '',
    );
    const [minDiscount, setMinDiscount] = useState(
        filters.minDiscount !== undefined ? String(filters.minDiscount) : '',
    );
    const [developer, setDeveloper] = useState(filters.developer ?? '');

    const hasActiveFilter = Boolean(
        filters.genres ||
        filters.maxPrice !== undefined ||
        filters.minDiscount !== undefined ||
        filters.developer,
    );

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        onApply({
            genres: genres.trim() || undefined,
            maxPrice: maxPrice !== '' ? Number(maxPrice) : undefined,
            minDiscount: minDiscount !== '' ? Number(minDiscount) : undefined,
            developer: developer.trim() || undefined,
        });
        setOpen(false);
    }

    function handleCancel() {
        setGenres(filters.genres ?? '');
        setMaxPrice(filters.maxPrice !== undefined ? String(filters.maxPrice) : '');
        setMinDiscount(filters.minDiscount !== undefined ? String(filters.minDiscount) : '');
        setDeveloper(filters.developer ?? '');
        setOpen(false);
    }

    function handleReset() {
        setGenres('');
        setMaxPrice('');
        setMinDiscount('');
        setDeveloper('');
        onApply({});
        setOpen(false);
    }

    return (
        <div className="w-full">
            <div className="flex items-center justify-between">
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition ${hasActiveFilter
                        ? 'border-[#3FE0D0]/60 bg-[#0E6E8A]/20 text-[#3FE0D0]'
                        : 'border-[#1C1A40] bg-[#1C1A40]/70 text-zinc-200 hover:border-[#0E6E8A]'
                        }`}
                >
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                    {hasActiveFilter && (
                        <span className="h-2 w-2 rounded-full bg-[#3FE0D0]" />
                    )}
                </button>

                {hasActiveFilter && (
                    <button
                        type="button"
                        onClick={handleReset}
                        className="flex items-center gap-1 text-xs text-zinc-400 hover:text-[#3FE0D0]"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Clear filters
                    </button>
                )}
            </div>

            {open && (
                <form
                    onSubmit={handleSubmit}
                    className="mt-3 space-y-3 rounded-2xl border border-[#1C1A40] bg-[#1C1A40]/80 p-4"
                >
                    <div>
                        <label className="mb-1 block text-xs text-zinc-300">
                            Genres
                        </label>
                        <input
                            type="text"
                            value={genres}
                            onChange={(e) => setGenres(e.target.value)}
                            className="w-full rounded-lg border border-[#0E6E8A]/40 bg-[#0B0A18] px-3 py-2 text-sm text-white outline-none focus:border-[#3FE0D0]"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-xs text-zinc-300">
                                Budget (THB)
                            </label>
                            <input
                                type="number"
                                min={0}
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                className="w-full rounded-lg border border-[#0E6E8A]/40 bg-[#0B0A18] px-3 py-2 text-sm text-white outline-none focus:border-[#3FE0D0]"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-zinc-300">
                                Sales (%)
                            </label>
                            <input
                                type="number"
                                min={0}
                                max={100}
                                value={minDiscount}
                                onChange={(e) => setMinDiscount(e.target.value)}
                                className="w-full rounded-lg border border-[#0E6E8A]/40 bg-[#0B0A18] px-3 py-2 text-sm text-white outline-none focus:border-[#3FE0D0]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs text-zinc-300">
                            Developer
                        </label>
                        <input
                            type="text"
                            value={developer}
                            onChange={(e) => setDeveloper(e.target.value)}
                            className="w-full rounded-lg border border-[#0E6E8A]/40 bg-[#0B0A18] px-3 py-2 text-sm text-white outline-none focus:border-[#3FE0D0]"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="rounded-lg px-3 py-1.5 text-sm text-zinc-400 hover:text-white"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="rounded-lg bg-[#3FE0D0] px-4 py-1.5 text-sm font-semibold text-[#0B0A18] hover:bg-[#3FE0D0]/90"
                        >
                            Submit
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}