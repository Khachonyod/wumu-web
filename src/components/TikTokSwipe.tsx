'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
    ChevronDown,
    ChevronUp,
    ExternalLink,
    Film,
    Heart,
    Info,
    Loader2,
    Pause,
    Play,
    RefreshCw,
    RotateCcw,
    Share2,
    Volume2,
    VolumeX,
    X,
} from 'lucide-react';
import {
    fetchDeck,
    formatBaht,
    removeFavorite,
    resetSkipped,
    sendSwipe,
    syncMoreGames,
} from '@/lib/api';
import type { DeckFilters, Game } from '@/types/game';
import { GameDetailModal } from './GameDetailModal';

type FeedMode = 'forYou' | 'topDeals';

const DECK_BATCH_SIZE = 20;
const PREFETCH_THRESHOLD = 5;

function isHlsUrl(url: string): boolean {
    return url.includes('.m3u8');
}

interface TikTokSlideProps {
    game: Game;
    isCurrent: boolean;
    shouldLoadMedia: boolean;
    shouldPreload: boolean;
    paused: boolean;
    muted: boolean;
    isFavorited: boolean;
    onTogglePause: () => void;
    onToggleFavorite: (game: Game) => void;
    onSkip: (game: Game) => void;
    onOpenDetail: (game: Game) => void;
    onShare: (game: Game) => void;
}

function TikTokSlide({
    game,
    isCurrent,
    shouldLoadMedia,
    shouldPreload,
    paused,
    muted,
    isFavorited,
    onTogglePause,
    onToggleFavorite,
    onSkip,
    onOpenDetail,
    onShare,
}: TikTokSlideProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [videoFailed, setVideoFailed] = useState(false);
    const [retryTick, setRetryTick] = useState(0);
    const [progress, setProgress] = useState(0);

    const trailerUrl = game.trailerUrl;
    const backdropImage = game.headerImage ?? game.screenshots[0] ?? null;

    // โหลดแหล่งวิดีโอ (รองรับทั้ง MP4/WebM และ HLS .m3u8) เฉพาะสไลด์ใกล้ตำแหน่งปัจจุบัน
    useEffect(() => {
        const video = videoRef.current;
        if (!video || !trailerUrl || !shouldLoadMedia || videoFailed) return;

        if (!isHlsUrl(trailerUrl)) {
            video.src = trailerUrl;
            return () => {
                video.pause();
                video.removeAttribute('src');
                video.load();
            };
        }

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = trailerUrl;
            return () => {
                video.pause();
                video.removeAttribute('src');
                video.load();
            };
        }

        if (!Hls.isSupported()) {
            return;
        }

        const hls = new Hls({
            enableWorker: true,
            autoStartLoad: shouldPreload,
        });
        hls.loadSource(trailerUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.ERROR, (_event, data) => {
            if (data.fatal) {
                setVideoFailed(true);
            }
        });

        return () => {
            hls.destroy();
        };
    }, [trailerUrl, shouldLoadMedia, shouldPreload, videoFailed, retryTick]);

    // ควบคุมการเล่น/หยุดวิดีโอเฉพาะสไลด์ที่กำลังดูอยู่
    useEffect(() => {
        const video = videoRef.current;
        if (!video || !shouldLoadMedia || videoFailed) return;

        video.muted = muted;
        if (isCurrent && !paused) {
            void video.play().catch(() => {
                // บางเบราว์เซอร์บล็อก autoplay เมื่อเปิดเสียงไว้
            });
        } else {
            video.pause();
        }
    }, [isCurrent, paused, muted, shouldLoadMedia, videoFailed]);

    const handleName = game.developers[0] ?? game.publishers[0] ?? 'Steam';

    return (
        <section
            onClick={onTogglePause}
            className="relative flex h-full w-full shrink-0 snap-start flex-col justify-between overflow-hidden bg-[#0B0A18] select-none"
        >
            {/* Blurred Backdrop */}
            {backdropImage && (
                <img
                    src={backdropImage}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B0A18]/65 via-black/25 to-[#0B0A18]/90" />

            {/* Video Clip Player */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-3 pb-24">
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#0E6E8A]/40 bg-black shadow-2xl">
                    {videoFailed ? (
                        <div
                            onClick={(e) => e.stopPropagation()}
                            className="pointer-events-auto flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#1C1A40]/90 p-4 text-center"
                        >
                            <p className="text-xs text-zinc-300">
                                โหลดคลิปตัวอย่างไม่สำเร็จ
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setVideoFailed(false);
                                    setRetryTick((t) => t + 1);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E6E8A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0E6E8A]/80"
                            >
                                <RefreshCw className="h-3.5 w-3.5" />
                                ลองใหม่
                            </button>
                        </div>
                    ) : (
                        <video
                            ref={videoRef}
                            poster={game.headerImage ?? undefined}
                            playsInline
                            loop
                            muted={muted}
                            preload={shouldPreload ? 'auto' : 'metadata'}
                            onTimeUpdate={(e) => {
                                const v = e.currentTarget;
                                if (v.duration > 0) {
                                    setProgress((v.currentTime / v.duration) * 100);
                                }
                            }}
                            onError={() => setVideoFailed(true)}
                            className="h-full w-full object-cover"
                        />
                    )}
                </div>

                {/* Pause Overlay */}
                {paused && isCurrent && !videoFailed && (
                    <div className="absolute inset-0 flex items-center justify-center pb-24">
                        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-4 py-2 text-xs font-medium text-white backdrop-blur">
                            <Pause className="h-4 w-4 text-amber-300" />
                            <span>หยุดชั่วคราว — แตะเพื่อเล่นต่อ</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Action Rail */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-3 bottom-20 z-20 flex flex-col items-center gap-3.5"
            >
                <button
                    type="button"
                    onClick={() => onToggleFavorite(game)}
                    className="flex flex-col items-center gap-1"
                    title={isFavorited ? 'นำออกจาก Favorites' : 'ถูกใจ / เก็บเข้า Favorites'}
                >
                    <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur transition active:scale-90 ${isFavorited
                            ? 'border-rose-500/60 bg-rose-500/25 text-rose-400'
                            : 'border-white/15 bg-black/50 text-white hover:bg-black/70'
                            }`}
                    >
                        <Heart className={`h-5 w-5 ${isFavorited ? 'fill-current' : ''}`} />
                    </span>
                    <span className="text-[11px] font-medium text-zinc-200">
                        {isFavorited ? 'ถูกใจแล้ว' : 'ถูกใจ'}
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => onSkip(game)}
                    className="flex flex-col items-center gap-1"
                    title="ข้ามเกมนี้"
                >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-zinc-200 backdrop-blur transition hover:border-rose-500/50 hover:bg-rose-500/20 hover:text-rose-300 active:scale-90">
                        <X className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-medium text-zinc-200">ข้าม</span>
                </button>

                <button
                    type="button"
                    onClick={() => onOpenDetail(game)}
                    className="flex flex-col items-center gap-1"
                    title="ดูรายละเอียดเพิ่มเติม"
                >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur transition hover:bg-black/70 active:scale-90">
                        <Info className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-medium text-zinc-200">ข้อมูล</span>
                </button>

                <button
                    type="button"
                    onClick={() => onShare(game)}
                    className="flex flex-col items-center gap-1"
                    title="แชร์ลิงก์ Steam"
                >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur transition hover:bg-black/70 active:scale-90">
                        <Share2 className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-medium text-zinc-200">แชร์</span>
                </button>
            </div>

            {/* Bottom Info Overlay */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative z-10 mt-auto bg-gradient-to-t from-black via-black/85 to-transparent px-4 pt-12 pb-5 pr-16"
            >
                <div className="flex items-center gap-2">
                    <p className="truncate text-xs font-semibold text-zinc-300">
                        @{handleName}
                    </p>
                    <a
                        href={`https://store.steampowered.com/app/${game.steamAppId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-zinc-200 hover:bg-white/20"
                    >
                        Steam
                        <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-2">
                    <h2 className="line-clamp-1 text-lg font-extrabold text-white">
                        {game.name}
                    </h2>
                    {game.discountPercent > 0 && (
                        <span className="rounded-md bg-[#3FE0D0] px-2 py-0.5 text-xs font-bold text-[#0B0A18]">
                            -{game.discountPercent}%
                        </span>
                    )}
                </div>

                <div className="mt-1 flex items-baseline gap-2">
                    {game.isFree ? (
                        <span className="text-lg font-extrabold text-[#3FE0D0]">
                            เล่นฟรี
                        </span>
                    ) : (
                        <>
                            <span className="text-xl font-extrabold text-[#3FE0D0]">
                                {formatBaht(game.priceFinal)}
                            </span>
                            {game.priceInitial > game.priceFinal && (
                                <span className="text-xs text-zinc-400 line-through">
                                    {formatBaht(game.priceInitial)}
                                </span>
                            )}
                        </>
                    )}
                </div>

                {game.shortDescription && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                        {game.shortDescription}
                    </p>
                )}

                {game.genres.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {game.genres.slice(0, 4).map((genre) => (
                            <span
                                key={genre}
                                className="rounded-md bg-[#0E6E8A]/40 px-2 py-0.5 text-[11px] text-zinc-200"
                            >
                                #{genre}
                            </span>
                        ))}
                    </div>
                )}

                <div className="mt-3 flex items-center gap-2 text-[11px] text-zinc-300">
                    <Film className="h-3.5 w-3.5 shrink-0 text-[#3FE0D0]" />
                    <span className="truncate">
                        {paused && isCurrent
                            ? 'วิดีโอหยุดชั่วคราว'
                            : 'Steam Official Trailer'}
                    </span>
                    {!paused && isCurrent && !videoFailed && (
                        <Play className="ml-auto h-3 w-3 shrink-0 fill-current text-[#3FE0D0]" />
                    )}
                </div>

                {/* Progress Bar */}
                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                        className="h-full rounded-full bg-[#3FE0D0] transition-all duration-300"
                    />
                </div>
            </div>
        </section>
    );
}

export function TikTokSwipe() {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [feedMode, setFeedMode] = useState<FeedMode>('forYou');
    const [games, setGames] = useState<Game[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMessage, setLoadingMessage] = useState('กำลังโหลดคลิปตัวอย่างเกม...');
    const [loadingMoreMessage, setLoadingMoreMessage] = useState('กำลังโหลดคลิปเพิ่ม...');
    const [isExhausted, setIsExhausted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [muted, setMuted] = useState(true);
    const [favoritedIds, setFavoritedIds] = useState<Record<string, boolean>>({});
    const [detailGame, setDetailGame] = useState<Game | null>(null);
    const [actionBusy, setActionBusy] = useState(false);
    const [toast, setToast] = useState<string | null>(null);

    const isPrefetchingRef = useRef(false);
    const exhaustedRef = useRef(false);
    const feedVersionRef = useRef(0);
    const swipedInSessionRef = useRef<Set<string>>(new Set());
    const gamesIdsRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        gamesIdsRef.current = new Set(games.map((g) => g.id));
    }, [games]);

    const showToast = useCallback((message: string) => {
        setToast(message);
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 2200);
        return () => clearTimeout(timer);
    }, [toast]);

    const getFeedFilters = useCallback((mode: FeedMode): DeckFilters => {
        if (mode === 'topDeals') {
            return { hasTrailer: true, minDiscount: 50, limit: DECK_BATCH_SIZE };
        }
        return { hasTrailer: true, limit: DECK_BATCH_SIZE };
    }, []);

    const filterVideoGames = useCallback((items: Game[]) => {
        return items.filter(
            (g) => Boolean(g.trailerUrl) && !swipedInSessionRef.current.has(g.id),
        );
    }, []);

    const reloadFeed = useCallback(
        async (mode: FeedMode, fetchFromSteamIfEmpty = false) => {
            const version = ++feedVersionRef.current;
            isPrefetchingRef.current = false;
            exhaustedRef.current = false;
            setIsExhausted(false);
            setLoading(true);
            setLoadingMessage('กำลังโหลดคลิปตัวอย่างเกม...');
            setError(null);
            setActiveIndex(0);
            setPaused(false);
            if (containerRef.current) {
                containerRef.current.scrollTop = 0;
            }

            try {
                const filters = getFeedFilters(mode);
                let data = await fetchDeck(filters);
                if (version !== feedVersionRef.current) return;

                let fresh = filterVideoGames(data);
                if (fresh.length === 0 && (fetchFromSteamIfEmpty || mode === 'forYou')) {
                    setLoadingMessage('กำลังดึงเกมลดราคาที่มีคลิปเพิ่มจาก Steam...');
                    await syncMoreGames();
                    if (version !== feedVersionRef.current) return;

                    data = await fetchDeck(filters);
                    if (version !== feedVersionRef.current) return;

                    fresh = filterVideoGames(data);
                }

                setGames(fresh);
                const empty = fresh.length === 0;
                exhaustedRef.current = empty;
                setIsExhausted(empty);
            } catch (err) {
                if (version === feedVersionRef.current) {
                    setError(err instanceof Error ? err.message : 'โหลดข้อมูลไม่สำเร็จ');
                }
            } finally {
                if (version === feedVersionRef.current) {
                    setLoading(false);
                }
            }
        },
        [filterVideoGames, getFeedFilters],
    );

    // โหลดฟีดเริ่มต้น และเมื่อสลับแท็บ For You / Top Deals
    useEffect(() => {
        let cancelled = false;
        const version = ++feedVersionRef.current;
        isPrefetchingRef.current = false;
        exhaustedRef.current = false;

        async function loadInitialFeed() {
            try {
                const filters = getFeedFilters(feedMode);
                let data = await fetchDeck(filters);
                if (cancelled || version !== feedVersionRef.current) return;

                let fresh = filterVideoGames(data);
                if (fresh.length === 0 && feedMode === 'forYou') {
                    setLoadingMessage('กำลังดึงเกมลดราคาที่มีคลิปเพิ่มจาก Steam...');
                    await syncMoreGames();
                    if (cancelled || version !== feedVersionRef.current) return;

                    data = await fetchDeck(filters);
                    if (cancelled || version !== feedVersionRef.current) return;

                    fresh = filterVideoGames(data);
                }

                if (!cancelled && version === feedVersionRef.current) {
                    setGames(fresh);
                    setError(null);
                    const empty = fresh.length === 0;
                    exhaustedRef.current = empty;
                    setIsExhausted(empty);
                }
            } catch (err) {
                if (!cancelled && version === feedVersionRef.current) {
                    setError(err instanceof Error ? err.message : 'โหลดข้อมูลไม่สำเร็จ');
                }
            } finally {
                if (!cancelled && version === feedVersionRef.current) {
                    setLoading(false);
                }
            }
        }

        void loadInitialFeed();

        return () => {
            cancelled = true;
        };
    }, [feedMode, filterVideoGames, getFeedFilters]);

    // โหลดคลิปถัดไปอัตโนมัติเมื่อเลื่อนใกล้สุดฟีด
    useEffect(() => {
        const remaining = games.length - activeIndex;
        if (loading || error || isExhausted || remaining > PREFETCH_THRESHOLD) {
            return;
        }
        if (isPrefetchingRef.current || exhaustedRef.current) return;

        const version = feedVersionRef.current;
        isPrefetchingRef.current = true;

        async function prefetchMore() {
            try {
                const filters = getFeedFilters(feedMode);
                let data = await fetchDeck(filters);
                if (version !== feedVersionRef.current) return;

                let fresh = filterVideoGames(data).filter(
                    (g) => !gamesIdsRef.current.has(g.id),
                );

                if (fresh.length === 0 && feedMode === 'forYou') {
                    setLoadingMoreMessage('กำลังดึงเกมลดราคาที่มีคลิปเพิ่มจาก Steam...');
                    await syncMoreGames();
                    if (version !== feedVersionRef.current) return;

                    data = await fetchDeck(filters);
                    if (version !== feedVersionRef.current) return;

                    fresh = filterVideoGames(data).filter(
                        (g) => !gamesIdsRef.current.has(g.id),
                    );
                }

                if (fresh.length > 0) {
                    setGames((prev) => {
                        const existing = new Set(prev.map((g) => g.id));
                        const toAdd = fresh.filter(
                            (g) =>
                                Boolean(g.trailerUrl) &&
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
                console.error('TikTok feed prefetch error:', err);
                if (version === feedVersionRef.current && gamesIdsRef.current.size === 0) {
                    setError(err instanceof Error ? err.message : 'โหลดข้อมูลไม่สำเร็จ');
                }
            } finally {
                if (version === feedVersionRef.current) {
                    isPrefetchingRef.current = false;
                    setLoadingMoreMessage('กำลังโหลดคลิปเพิ่ม...');
                }
            }
        }

        void prefetchMore();
    }, [
        games.length,
        activeIndex,
        loading,
        error,
        isExhausted,
        feedMode,
        filterVideoGames,
        getFeedFilters,
    ]);

    const scrollToSlide = useCallback(
        (index: number) => {
            const el = containerRef.current;
            if (!el || games.length === 0) return;
            const clamped = Math.max(0, Math.min(games.length - 1, index));
            el.scrollTo({
                top: clamped * el.clientHeight,
                behavior: 'smooth',
            });
            setActiveIndex(clamped);
            setPaused(false);
        },
        [games.length],
    );

    function handleScroll() {
        const el = containerRef.current;
        if (!el || el.clientHeight === 0) return;
        const nextIndex = Math.round(el.scrollTop / el.clientHeight);
        if (nextIndex !== activeIndex && nextIndex >= 0 && nextIndex < games.length) {
            setActiveIndex(nextIndex);
            setPaused(false);
        }
    }

    function handleSwitchMode(nextMode: FeedMode) {
        if (nextMode === feedMode) return;
        setLoading(true);
        setIsExhausted(false);
        setLoadingMessage('กำลังโหลดคลิปตัวอย่างเกม...');
        setError(null);
        setActiveIndex(0);
        setPaused(false);
        if (containerRef.current) {
            containerRef.current.scrollTop = 0;
        }
        setFeedMode(nextMode);
    }

    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (detailGame) {
                if (e.key === 'Escape') setDetailGame(null);
                return;
            }
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                scrollToSlide(activeIndex + 1);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                scrollToSlide(activeIndex - 1);
            } else if (e.key === ' ') {
                e.preventDefault();
                setPaused((v) => !v);
            }
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activeIndex, detailGame, scrollToSlide]);

    async function handleToggleFavorite(game: Game) {
        const next = !favoritedIds[game.id];
        setFavoritedIds((prev) => ({ ...prev, [game.id]: next }));

        if (next) {
            swipedInSessionRef.current.add(game.id);
            try {
                await sendSwipe(game.id, 'FAVORITE');
                showToast(`บันทึก ${game.name} เข้า Favorites แล้ว`);
            } catch (err) {
                swipedInSessionRef.current.delete(game.id);
                setFavoritedIds((prev) => ({ ...prev, [game.id]: false }));
                showToast(
                    err instanceof Error ? err.message : 'บันทึก Favorites ไม่สำเร็จ',
                );
            }
        } else {
            swipedInSessionRef.current.delete(game.id);
            try {
                await removeFavorite(game.id);
                showToast(`นำ ${game.name} ออกจาก Favorites แล้ว`);
            } catch (err) {
                swipedInSessionRef.current.add(game.id);
                setFavoritedIds((prev) => ({ ...prev, [game.id]: true }));
                showToast(
                    err instanceof Error ? err.message : 'นำออกจาก Favorites ไม่สำเร็จ',
                );
            }
        }
    }

    async function handleSkipGame(game: Game) {
        const currentIndex = games.findIndex((g) => g.id === game.id);
        if (currentIndex === -1) return;

        swipedInSessionRef.current.add(game.id);
        const remainingCount = games.length - 1;
        setGames((prev) => prev.filter((g) => g.id !== game.id));
        setActiveIndex((prev) =>
            remainingCount === 0 ? 0 : Math.min(prev, remainingCount - 1),
        );
        setPaused(false);

        try {
            await sendSwipe(game.id, 'SKIP');
            showToast(`ข้าม ${game.name} แล้ว`);
        } catch (err) {
            swipedInSessionRef.current.delete(game.id);
            setGames((prev) => {
                if (prev.some((g) => g.id === game.id)) return prev;
                const copy = [...prev];
                copy.splice(Math.min(currentIndex, copy.length), 0, game);
                return copy;
            });
            showToast(err instanceof Error ? err.message : 'บันทึกการข้ามไม่สำเร็จ');
        }
    }

    async function handleShare(game: Game) {
        const steamUrl = `https://store.steampowered.com/app/${game.steamAppId}`;
        try {
            if (navigator.share) {
                await navigator.share({
                    title: game.name,
                    text: `ดูดีลเกม ${game.name} บน Steam`,
                    url: steamUrl,
                });
                return;
            }
            await navigator.clipboard.writeText(steamUrl);
            showToast(`คัดลอกลิงก์ Steam ของ ${game.name} แล้ว`);
        } catch {
            showToast(`คัดลอกลิงก์ไม่สำเร็จ: ${steamUrl}`);
        }
    }

    async function handleResetSkipped() {
        if (actionBusy) return;
        setActionBusy(true);
        try {
            await resetSkipped();
            swipedInSessionRef.current.clear();
            await reloadFeed(feedMode);
        } catch (err) {
            showToast(err instanceof Error ? err.message : 'ล้างเกมที่เคยข้ามไม่สำเร็จ');
        } finally {
            setActionBusy(false);
        }
    }

    // แสดงจุดบอกตำแหน่งสูงสุด 7 จุดรอบตำแหน่งปัจจุบัน
    const dotWindowStart = Math.max(
        0,
        Math.min(activeIndex - 3, Math.max(0, games.length - 7)),
    );
    const visibleDots = games.slice(dotWindowStart, dotWindowStart + 7);

    return (
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-5 px-4 py-6">
            {/* Viewport + Side Controls */}
            <div className="relative flex w-full items-center justify-center gap-4">
                {/* 9:16 Vertical Feed Frame */}
                <div className="relative h-[calc(100dvh-13.5rem)] min-h-[520px] max-h-[740px] w-full max-w-[400px] overflow-hidden rounded-3xl border border-[#1C1A40] bg-[#0B0A18] shadow-2xl">
                    {/* Top Overlay Tabs inside Phone Frame */}
                    <div className="pointer-events-none absolute top-0 right-0 left-0 z-20 flex items-center justify-between bg-gradient-to-b from-[#0B0A18]/80 to-transparent px-4 pt-4 pb-6">
                        <div className="pointer-events-auto flex items-center gap-3 text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => handleSwitchMode('forYou')}
                                className={`transition ${feedMode === 'forYou'
                                    ? 'text-white underline decoration-[#3FE0D0] decoration-2 underline-offset-4'
                                    : 'text-zinc-400 hover:text-zinc-200'
                                    }`}
                            >
                                For You
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSwitchMode('topDeals')}
                                className={`transition ${feedMode === 'topDeals'
                                    ? 'text-white underline decoration-[#3FE0D0] decoration-2 underline-offset-4'
                                    : 'text-zinc-400 hover:text-zinc-200'
                                    }`}
                            >
                                Top Deals (50%+)
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={() => setMuted((v) => !v)}
                            className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#1C1A40]/80 text-white backdrop-blur hover:bg-[#1C1A40]"
                            title={muted ? 'เปิดเสียงวิดีโอ' : 'ปิดเสียงวิดีโอ'}
                        >
                            {muted ? (
                                <VolumeX className="h-4 w-4 text-zinc-300" />
                            ) : (
                                <Volume2 className="h-4 w-4 text-[#3FE0D0]" />
                            )}
                        </button>
                    </div>

                    {/* Toast Feedback */}
                    {toast && (
                        <div className="pointer-events-none absolute top-14 left-1/2 z-30 max-w-[90%] -translate-x-1/2 truncate rounded-full border border-[#0E6E8A] bg-[#1C1A40]/95 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur">
                            {toast}
                        </div>
                    )}

                    {loading ? (
                        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-zinc-400">
                            <Loader2 className="h-6 w-6 animate-spin text-[#3FE0D0]" />
                            <p className="text-sm font-medium text-zinc-200">
                                {loadingMessage}
                            </p>
                        </div>
                    ) : error ? (
                        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                            <p className="text-sm text-rose-400">{error}</p>
                            <button
                                type="button"
                                onClick={() => void reloadFeed(feedMode)}
                                className="rounded-xl bg-[#1C1A40] px-4 py-2 text-sm font-medium text-white hover:bg-[#0E6E8A]"
                            >
                                ลองใหม่
                            </button>
                        </div>
                    ) : games.length === 0 ? (
                        !isExhausted ? (
                            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-zinc-400">
                                <Loader2 className="h-6 w-6 animate-spin text-[#3FE0D0]" />
                                <p className="text-sm font-medium text-zinc-200">
                                    {loadingMoreMessage}
                                </p>
                            </div>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                                <p className="text-lg font-semibold text-zinc-200">
                                    {feedMode === 'topDeals'
                                        ? 'ยังไม่มีเกมที่มีคลิปตัวอย่างและลด 50% ขึ้นไปเหลือให้ดูแล้ว!'
                                        : 'ดูครบทุกเกมที่มีคลิปตัวอย่างในตอนนี้แล้ว!'}
                                </p>
                                <p className="text-xs text-zinc-400">
                                    ลองโหลดเกมลดราคาเพิ่มจาก Steam หรือล้างเกมที่เคยข้าม
                                </p>
                                <div className="flex flex-wrap justify-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => void reloadFeed(feedMode, true)}
                                        disabled={actionBusy}
                                        className="flex items-center gap-2 rounded-xl bg-[#3FE0D0] px-4 py-2 text-xs font-semibold text-[#0B0A18] hover:bg-[#3FE0D0]/90 disabled:opacity-50"
                                    >
                                        <RefreshCw className="h-4 w-4" />
                                        โหลดคลิปเพิ่ม
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => void handleResetSkipped()}
                                        disabled={actionBusy}
                                        className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-50"
                                    >
                                        <RotateCcw className="h-4 w-4" />
                                        ล้างเกมที่เคย Skip
                                    </button>
                                </div>
                            </div>
                        )
                    ) : (
                        /* Snap Scroll Feed */
                        <div
                            ref={containerRef}
                            onScroll={handleScroll}
                            className="h-full w-full snap-y snap-mandatory overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {games.map((game, idx) => (
                                <TikTokSlide
                                    key={game.id}
                                    game={game}
                                    isCurrent={idx === activeIndex}
                                    shouldLoadMedia={Math.abs(idx - activeIndex) <= 2}
                                    shouldPreload={Math.abs(idx - activeIndex) <= 1}
                                    paused={paused || Boolean(detailGame)}
                                    muted={muted}
                                    isFavorited={Boolean(favoritedIds[game.id])}
                                    onTogglePause={() => setPaused((v) => !v)}
                                    onToggleFavorite={(g) => void handleToggleFavorite(g)}
                                    onSkip={(g) => void handleSkipGame(g)}
                                    onOpenDetail={setDetailGame}
                                    onShare={(g) => void handleShare(g)}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Desktop Up/Down Slide Controls + Dots */}
                <div className="hidden flex-col items-center gap-3 sm:flex">
                    <button
                        type="button"
                        onClick={() => scrollToSlide(activeIndex - 1)}
                        disabled={games.length === 0 || activeIndex === 0}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#0E6E8A]/40 bg-[#1C1A40] text-zinc-200 shadow transition hover:border-[#3FE0D0] hover:bg-[#0E6E8A]/40 disabled:opacity-35"
                        title="คลิปก่อนหน้า (Arrow Up)"
                    >
                        <ChevronUp className="h-5 w-5" />
                    </button>

                    <div className="flex flex-col gap-1.5 py-2">
                        {visibleDots.map((game, offset) => {
                            const idx = dotWindowStart + offset;
                            return (
                                <button
                                    key={game.id}
                                    type="button"
                                    onClick={() => scrollToSlide(idx)}
                                    aria-label={`ไปยังคลิปเกม ${game.name}`}
                                    className={`w-2 rounded-full transition-all ${idx === activeIndex
                                        ? 'h-5 bg-[#3FE0D0]'
                                        : 'h-2 bg-[#1C1A40] hover:bg-[#0E6E8A]'
                                        }`}
                                />
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => scrollToSlide(activeIndex + 1)}
                        disabled={games.length === 0 || activeIndex >= games.length - 1}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-[#0E6E8A]/40 bg-[#1C1A40] text-zinc-200 shadow transition hover:border-[#3FE0D0] hover:bg-[#0E6E8A]/40 disabled:opacity-35"
                        title="คลิปถัดไป (Arrow Down)"
                    >
                        <ChevronDown className="h-5 w-5" />
                    </button>

                    <span className="mt-1 text-xs text-zinc-500">
                        {games.length === 0 ? '0 / 0' : `${activeIndex + 1} / ${games.length}`}
                    </span>
                </div>
            </div>

            <GameDetailModal game={detailGame} onClose={() => setDetailGame(null)} />
        </div>
    );
}
