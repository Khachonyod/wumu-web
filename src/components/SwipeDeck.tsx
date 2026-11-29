'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Heart, Loader2, RefreshCw, RotateCcw, Undo2, X } from 'lucide-react';
import {
    fetchDeck,
    sendSwipe,
    resetSkipped,
    syncMoreGames,
    undoLastSwipe,
} from '@/lib/api';
import { GameCard } from './GameCard';
import type { Game, SwipeAction, DeckFilters } from '@/types/game';
import { FilterBar } from './FilterBar';
import { GameDetailModal } from './GameDetailModal';

const DECK_BATCH_SIZE = 20;
const PREFETCH_THRESHOLD = 6;

export function SwipeDeck() {
    const [games, setGames] = useState<Game[]>([]);
    const [loading, setLoading] = useState(true);
    const [isExhausted, setIsExhausted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [exitDirection, setExitDirection] = useState<'left' | 'right'>('right');
    const [filters, setFilters] = useState<DeckFilters>({});
    const [selectedGame, setSelectedGame] = useState<Game | null>(null);
    const [actionBusy, setActionBusy] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('กำลังโหลดดีลเกม Steam...');
    const [loadingMoreMessage, setLoadingMoreMessage] = useState('กำลังโหลดการ์ดเพิ่ม...');
    const [swipeError, setSwipeError] = useState<string | null>(null);

    const isPrefetchingRef = useRef(false);
    const exhaustedRef = useRef(false);
    const filterVersionRef = useRef(0);
    const swipedInSessionRef = useRef<Set<string>>(new Set());
    const gamesIdsRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        gamesIdsRef.current = new Set(games.map((g) => g.id));
    }, [games]);

    const hasActiveFilters = Boolean(
        filters.genres ||
        filters.categories ||
        filters.developer ||
        filters.publisher ||
        filters.maxPrice !== undefined ||
        filters.minDiscount !== undefined,
    );

    const reloadDeck = useCallback(
        async (activeFilters: DeckFilters, fetchFromSteamIfEmpty = false) => {
            const version = ++filterVersionRef.current;
            isPrefetchingRef.current = false;
            exhaustedRef.current = false;
            setIsExhausted(false);
            setLoading(true);
            setLoadingMessage('กำลังโหลดดีลเกม Steam...');
            setError(null);
            setSwipeError(null);
            try {
                let data = await fetchDeck({ ...activeFilters, limit: DECK_BATCH_SIZE });
                if (version !== filterVersionRef.current) return;

                let fresh = data.filter((g) => !swipedInSessionRef.current.has(g.id));
                if (fresh.length === 0 && fetchFromSteamIfEmpty) {
                    setLoadingMessage('กำลังดึงเกมลดราคาเพิ่มจาก Steam (รอสักครู่)...');
                    await syncMoreGames();
                    if (version !== filterVersionRef.current) return;

                    data = await fetchDeck({ ...activeFilters, limit: DECK_BATCH_SIZE });
                    if (version !== filterVersionRef.current) return;

                    fresh = data.filter((g) => !swipedInSessionRef.current.has(g.id));
                }

                setGames(fresh);
                const empty = fresh.length === 0;
                exhaustedRef.current = empty;
                setIsExhausted(empty);
            } catch (err) {
                if (version === filterVersionRef.current) {
                    setError(err instanceof Error ? err.message : 'โหลดข้อมูลไม่สำเร็จ');
                }
            } finally {
                if (version === filterVersionRef.current) {
                    setLoading(false);
                }
            }
        },
        [],
    );

    useEffect(() => {
        let cancelled = false;
        const version = ++filterVersionRef.current;
        isPrefetchingRef.current = false;
        exhaustedRef.current = false;

        async function loadInitialDeck() {
            try {
                let data = await fetchDeck({ ...filters, limit: DECK_BATCH_SIZE });
                if (cancelled || version !== filterVersionRef.current) return;

                let fresh = data.filter((g) => !swipedInSessionRef.current.has(g.id));
                if (fresh.length === 0 && !hasActiveFilters) {
                    setLoadingMessage('กำลังดึงเกมลดราคาเพิ่มจาก Steam (รอสักครู่)...');
                    await syncMoreGames();
                    if (cancelled || version !== filterVersionRef.current) return;

                    data = await fetchDeck({ ...filters, limit: DECK_BATCH_SIZE });
                    if (cancelled || version !== filterVersionRef.current) return;

                    fresh = data.filter((g) => !swipedInSessionRef.current.has(g.id));
                }
                if (!cancelled && version === filterVersionRef.current) {
                    setGames(fresh);
                    setError(null);
                    const empty = fresh.length === 0;
                    exhaustedRef.current = empty;
                    setIsExhausted(empty);
                }
            } catch (err) {
                if (!cancelled && version === filterVersionRef.current) {
                    setError(err instanceof Error ? err.message : 'โหลดข้อมูลไม่สำเร็จ');
                }
            } finally {
                if (!cancelled && version === filterVersionRef.current) {
                    setLoading(false);
                }
            }
        }

        void loadInitialDeck();

        return () => {
            cancelled = true;
        };
    }, [filters, hasActiveFilters]);

    // โหลดการ์ดชุดถัดไปอัตโนมัติเมื่อการ์ดในมือเหลือไม่มาก
    useEffect(() => {
        if (loading || error || isExhausted || games.length > PREFETCH_THRESHOLD) {
            return;
        }
        if (isPrefetchingRef.current || exhaustedRef.current) return;

        const version = filterVersionRef.current;
        isPrefetchingRef.current = true;

        async function prefetchMoreCards() {
            try {
                let data = await fetchDeck({ ...filters, limit: DECK_BATCH_SIZE });
                if (version !== filterVersionRef.current) return;

                let fresh = data.filter(
                    (g) =>
                        !swipedInSessionRef.current.has(g.id) &&
                        !gamesIdsRef.current.has(g.id),
                );

                // ถ้าการ์ดใน DB เหลือน้อย/หมดแล้ว และไม่ได้เปิดฟิลเตอร์ ให้ดึงจาก Steam เพิ่มอัตโนมัติ
                if (fresh.length === 0 && !hasActiveFilters) {
                    setLoadingMoreMessage('กำลังดึงเกมลดราคาเพิ่มจาก Steam (รอสักครู่)...');
                    await syncMoreGames();
                    if (version !== filterVersionRef.current) return;

                    data = await fetchDeck({ ...filters, limit: DECK_BATCH_SIZE });
                    if (version !== filterVersionRef.current) return;

                    fresh = data.filter(
                        (g) =>
                            !swipedInSessionRef.current.has(g.id) &&
                            !gamesIdsRef.current.has(g.id),
                    );
                }

                if (fresh.length > 0) {
                    setGames((prev) => {
                        const existing = new Set(prev.map((g) => g.id));
                        const toAdd = fresh.filter(
                            (g) =>
                                !existing.has(g.id) &&
                                !swipedInSessionRef.current.has(g.id),
                        );
                        return toAdd.length > 0 ? [...prev, ...toAdd] : prev;
                    });
                } else {
                    exhaustedRef.current = true;
                    setIsExhausted(true);
                }
            } catch (err) {
                console.error('Auto-load more error:', err);
                if (version === filterVersionRef.current && gamesIdsRef.current.size === 0) {
                    setError(err instanceof Error ? err.message : 'โหลดข้อมูลไม่สำเร็จ');
                }
            } finally {
                if (version === filterVersionRef.current) {
                    isPrefetchingRef.current = false;
                    setLoadingMoreMessage('กำลังโหลดการ์ดเพิ่ม...');
                }
            }
        }

        void prefetchMoreCards();
    }, [games.length, loading, error, isExhausted, filters, hasActiveFilters]);

    function handleApplyFilters(next: DeckFilters) {
        setLoading(true);
        setIsExhausted(false);
        setLoadingMessage('กำลังโหลดดีลเกม Steam...');
        setError(null);
        setSwipeError(null);
        setFilters(next);
    }

    // Preload รูปการ์ดถัดไป 3 ใบ ไม่ให้กระตุกตอนปัด
    useEffect(() => {
        for (const game of games.slice(1, 4)) {
            if (game.headerImage) {
                const img = new Image();
                img.src = game.headerImage;
            }
        }
    }, [games]);

    const handleSwipe = useCallback(
        (action: SwipeAction) => {
            const current = games[0];
            if (!current) return;

            setSwipeError(null);
            setExitDirection(action === 'FAVORITE' ? 'right' : 'left');
            swipedInSessionRef.current.add(current.id);
            setGames((prev) => prev.slice(1));

            sendSwipe(current.id, action).catch((err) => {
                console.error('Swipe error:', err);
                swipedInSessionRef.current.delete(current.id);
                setGames((prev) =>
                    prev.some((g) => g.id === current.id) ? prev : [current, ...prev],
                );
                setSwipeError(
                    err instanceof Error
                        ? `บันทึกการปัดไม่สำเร็จ: ${err.message}`
                        : 'บันทึกการปัดไม่สำเร็จ กรุณาลองใหม่',
                );
            });
        },
        [games],
    );

    async function handleUndo() {
        if (actionBusy) return;
        setActionBusy(true);
        try {
            const res = await undoLastSwipe();
            swipedInSessionRef.current.delete(res.game.id);
            setGames((prev) => [
                res.game,
                ...prev.filter((g) => g.id !== res.game.id),
            ]);
        } catch (err) {
            alert(err instanceof Error ? err.message : 'ไม่มีการ์ดให้ย้อนกลับ');
        } finally {
            setActionBusy(false);
        }
    }

    async function handleResetSkipped() {
        if (actionBusy) return;
        setActionBusy(true);
        try {
            await resetSkipped();
            swipedInSessionRef.current.clear();
            await reloadDeck(filters);
        } catch (err) {
            alert(err instanceof Error ? err.message : 'รีเซ็ตไม่สำเร็จ');
        } finally {
            setActionBusy(false);
        }
    }

    // กดลูกศรซ้าย-ขวาบนคีย์บอร์ด
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (selectedGame) return;
            if (e.key === 'ArrowLeft') handleSwipe('SKIP');
            if (e.key === 'ArrowRight') handleSwipe('FAVORITE');
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [handleSwipe, selectedGame]);

    return (
        <div className="mx-auto flex max-w-md flex-col items-center gap-6 px-4 py-8">
            <FilterBar filters={filters} onApply={handleApplyFilters} />

            {swipeError && (
                <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                    <span>{swipeError}</span>
                    <button
                        type="button"
                        onClick={() => setSwipeError(null)}
                        className="shrink-0 text-rose-200 hover:text-white"
                    >
                        ปิด
                    </button>
                </div>
            )}

            {loading ? (
                <div className="flex h-[500px] items-center justify-center text-zinc-300">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#3FE0D0]" />
                    {loadingMessage}
                </div>
            ) : error ? (
                <div className="flex h-[500px] flex-col items-center justify-center gap-3 text-center">
                    <p className="text-rose-400">{error}</p>
                    <button
                        onClick={() => void reloadDeck(filters)}
                        className="rounded-lg bg-[#1C1A40] px-4 py-2 text-sm hover:bg-[#0E6E8A]"
                    >
                        ลองใหม่
                    </button>
                </div>
            ) : (
                <>
                    <div className="relative h-[500px] w-full">
                        {games.length === 0 ? (
                            !isExhausted ? (
                                <div className="flex h-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#0E6E8A]/40 bg-[#1C1A40]/50 p-6 text-center text-zinc-400">
                                    <Loader2 className="h-6 w-6 animate-spin text-[#3FE0D0]" />
                                    <p className="text-sm font-medium text-zinc-200">
                                        {loadingMoreMessage}
                                    </p>
                                </div>
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-[#0E6E8A]/40 bg-[#1C1A40]/50 p-6 text-center">
                                    <p className="text-lg font-semibold text-zinc-200">
                                        {hasActiveFilters
                                            ? 'ไม่พบเกมที่ตรงกับฟิลเตอร์นี้แล้ว!'
                                            : 'ปัดครบทุกเกมลดราคาที่มีตอนนี้แล้ว!'}
                                    </p>
                                    <p className="text-sm text-zinc-400">
                                        ลองกดโหลดรอบใหม่ ย้อนกลับการ์ดล่าสุด หรือล้างเกมที่เคยข้าม
                                    </p>
                                    <div className="flex flex-wrap justify-center gap-2">
                                        <button
                                            onClick={() => void reloadDeck(filters, true)}
                                            disabled={actionBusy}
                                            className="flex items-center gap-2 rounded-xl bg-[#3FE0D0] px-4 py-2 text-sm font-semibold text-[#0B0A18] hover:bg-[#3FE0D0]/90 disabled:opacity-50"
                                        >
                                            <RefreshCw className="h-4 w-4" />
                                            โหลดการ์ดเพิ่ม
                                        </button>
                                        <button
                                            onClick={() => void handleUndo()}
                                            disabled={actionBusy}
                                            className="flex items-center gap-2 rounded-xl border border-[#0E6E8A]/50 bg-[#1C1A40] px-4 py-2 text-sm font-semibold text-zinc-200 hover:bg-[#0E6E8A]/40 disabled:opacity-50"
                                        >
                                            <Undo2 className="h-4 w-4" />
                                            Undo ล่าสุด
                                        </button>
                                        <button
                                            onClick={() => void handleResetSkipped()}
                                            disabled={actionBusy}
                                            className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-50"
                                        >
                                            <RotateCcw className="h-4 w-4" />
                                            ล้างเกมที่เคย Skip
                                        </button>
                                    </div>
                                </div>
                            )
                        ) : (
                            <AnimatePresence custom={exitDirection}>
                                {games
                                    .slice(0, 3)
                                    .reverse()
                                    .map((game, idx, arr) => {
                                        const stackIndex = arr.length - 1 - idx;
                                        return (
                                            <GameCard
                                                key={game.id}
                                                game={game}
                                                isTop={stackIndex === 0}
                                                stackIndex={stackIndex}
                                                onSwipe={handleSwipe}
                                                onOpenDetail={() => setSelectedGame(game)}
                                            />
                                        );
                                    })}
                            </AnimatePresence>
                        )}
                    </div>

                    {/* ปุ่ม Skip / Undo / Favorite ด้านล่าง */}
                    {games.length > 0 && (
                        <div className="flex items-center gap-5">
                            <button
                                onClick={() => handleSwipe('SKIP')}
                                className="flex h-14 w-14 items-center justify-center rounded-full border border-rose-500/40 bg-[#1C1A40] text-rose-400 shadow-lg transition hover:scale-105 hover:bg-rose-500/15 active:scale-95"
                                title="ข้าม (ลูกศรซ้าย)"
                            >
                                <X className="h-7 w-7" />
                            </button>
                            <button
                                onClick={() => void handleUndo()}
                                disabled={actionBusy}
                                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#0E6E8A]/50 bg-[#1C1A40] text-zinc-200 shadow-lg transition hover:scale-105 hover:bg-[#0E6E8A]/40 active:scale-95 disabled:opacity-50"
                                title="ย้อนกลับการ์ดล่าสุด (Undo)"
                            >
                                <Undo2 className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => handleSwipe('FAVORITE')}
                                className="flex h-14 w-14 items-center justify-center rounded-full border border-[#3FE0D0]/40 bg-[#1C1A40] text-[#3FE0D0] shadow-lg transition hover:scale-105 hover:bg-[#3FE0D0]/15 active:scale-95"
                                title="เก็บเข้า Favorites (ลูกศรขวา)"
                            >
                                <Heart className="h-7 w-7" />
                            </button>
                        </div>
                    )}
                </>
            )}

            <GameDetailModal
                game={selectedGame}
                onClose={() => setSelectedGame(null)}
            />
        </div>
    );
}