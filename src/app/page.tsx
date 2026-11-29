'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    Clock,
    ExternalLink,
    Film,
    Heart,
    Layers,
    Newspaper,
    Play,
    Smartphone,
    Sparkles,
    X,
} from 'lucide-react';
import { fetchSteamNews } from '@/lib/api';
import { NextSaleCountdown } from '@/components/NextSaleCountdown';
import type { SteamNewsArticle } from '@/types/game';

function formatNewsDate(unixSeconds: number): string {
    const date = new Date(unixSeconds * 1000);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function HomePage() {
    const [news, setNews] = useState<SteamNewsArticle[]>([]);
    const [loadingNews, setLoadingNews] = useState(true);
    const discoverRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        fetchSteamNews()
            .then(setNews)
            .catch(() => setNews([]))
            .finally(() => setLoadingNews(false));
    }, []);

    function handleScrollToDiscover() {
        discoverRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    return (
        <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:py-14">
            {/* Hero Section */}
            <section className="py-6 sm:py-10">
                <div className="max-w-2xl space-y-5">
                    <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                        Wumu!
                        <span className="block bg-gradient-to-r from-[#3FE0D0] via-violet-400 to-rose-400 bg-clip-text text-transparent">
                            Let's you Swipe
                        </span>
                    </h1>

                    <p className="text-base leading-relaxed text-zinc-300/85 sm:text-lg">
                        We're here to change the way you discover games
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleScrollToDiscover}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#0B0A18] shadow-lg shadow-black/20 transition hover:bg-white/90"
                        >
                            <Sparkles className="h-4 w-4" />
                            Discover
                        </button>

                        <Link
                            href="/favorites"
                            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-200 transition hover:border-rose-400/60 hover:bg-rose-500/20 hover:text-white"
                        >
                            <Heart className="h-4 w-4 text-rose-400" />
                            Favorites
                        </Link>
                    </div>
                </div>
            </section>

            {/* Nearest Upcoming / Live Steam Sale Countdown */}
            <NextSaleCountdown />

            {/* Discover Modes: Swipe vs Scroll */}
            <section
                ref={discoverRef}
                id="discover"
                className="scroll-mt-20 space-y-5 pt-4"
            >
                <h2 className="text-xl font-bold text-white sm:text-2xl">
                    Featured
                </h2>

                <div className="grid gap-5 md:grid-cols-2">
                    {/* Swipe Card */}
                    <Link
                        href="/swipe"
                        className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#1C1A40] bg-gradient-to-b from-[#1C1A40]/70 to-[#0B0A18]/90 p-6 transition hover:bg-[#1C1A40]/80"
                    >
                        {/* Visual Mockup: Stacked Swipe Cards */}
                        <div className="relative mb-6 flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/5 bg-[#0B0A18]/70">
                            <div className="pointer-events-none absolute -bottom-10 h-32 w-32 rounded-full bg-rose-500/20 blur-2xl" />

                            {/* Back Left Card */}
                            <div className="absolute h-28 w-44 -translate-x-5 translate-y-2 -rotate-12 rounded-xl border border-white/10 bg-[#1C1A40]/60" />
                            {/* Back Right Card */}
                            <div className="absolute h-28 w-44 translate-x-5 translate-y-2 rotate-12 rounded-xl border border-white/10 bg-[#1C1A40]/60" />

                            {/* Front Active Card */}
                            <div className="relative flex h-28 w-48 flex-col justify-between rounded-xl border border-white/15 bg-gradient-to-br from-[#1C1A40] to-[#0B0A18] p-3 shadow-2xl transition duration-300 group-hover:-translate-y-1 group-hover:rotate-3">
                                <div className="flex items-center justify-between">
                                    <span className="rounded border border-emerald-400/50 bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-emerald-300">
                                        FAVORITE
                                    </span>
                                    <span className="rounded bg-[#3FE0D0] px-1.5 py-0.5 text-[10px] font-bold text-[#0B0A18]">
                                        -75%
                                    </span>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="h-2 w-28 rounded-full bg-white/80" />
                                    <div className="flex items-center justify-between">
                                        <div className="h-1.5 w-16 rounded-full bg-white/30" />
                                        <div className="flex items-center gap-1">
                                            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-rose-500/40 bg-rose-500/15 text-rose-400">
                                                <X className="h-3 w-3" />
                                            </span>
                                            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/15 text-emerald-300">
                                                <Heart className="h-3 w-3 fill-current" />
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-end justify-between gap-4">
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                    <Layers className="h-4 w-4 text-violet-400" />
                                    <h3 className="text-lg font-bold text-white">
                                        Swipe
                                    </h3>
                                </div>
                                <p className="text-sm text-zinc-400">
                                    Swipe right to save games you like, or left to skip.
                                </p>
                            </div>

                            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B0A18] transition group-hover:translate-x-0.5">
                                <ArrowRight className="h-4 w-4" />
                            </span>
                        </div>
                    </Link>

                    {/* Scroll Card */}
                    <Link
                        href="/tiktok"
                        className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#1C1A40] bg-gradient-to-b from-[#1C1A40]/70 to-[#0B0A18]/90 p-6 transition hover:bg-[#1C1A40]/80"
                    >
                        {/* Visual Mockup: Vertical Trailer Feed */}
                        <div className="relative mb-6 flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/5 bg-[#0B0A18]/70">
                            <div className="pointer-events-none absolute -bottom-10 h-32 w-32 rounded-full bg-violet-500/25 blur-2xl" />

                            {/* Vertical Phone / Feed Frame */}
                            <div className="relative flex h-36 w-52 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-gradient-to-b from-[#1C1A40] to-[#0B0A18] p-3 shadow-2xl transition duration-300 group-hover:-translate-y-1">
                                <div className="flex items-center justify-between text-[10px] font-semibold">
                                    <span className="flex items-center gap-1 text-violet-300">
                                        <Film className="h-3 w-3" />
                                        Trailer
                                    </span>
                                    <span className="rounded bg-violet-500/25 px-1.5 py-0.5 text-[9px] text-violet-200">
                                        Top Deals
                                    </span>
                                </div>

                                {/* Center Play Button */}
                                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition group-hover:scale-110 group-hover:bg-violet-500">
                                    <Play className="h-4 w-4 translate-x-0.5 fill-current" />
                                </div>

                                {/* Bottom Caption & Progress */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <div className="h-2 w-24 rounded-full bg-white/80" />
                                        <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
                                    </div>
                                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
                                        <div className="h-full w-2/3 rounded-full bg-violet-400" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-end justify-between gap-4">
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                    <Smartphone className="h-4 w-4 text-violet-400" />
                                    <h3 className="text-lg font-bold text-white">
                                        Scroll
                                    </h3>
                                </div>
                                <p className="text-sm text-zinc-400">
                                    Scroll through official gameplay trailers in a vertical feed.
                                </p>
                            </div>

                            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B0A18] transition group-hover:translate-x-0.5">
                                <ArrowRight className="h-4 w-4" />
                            </span>
                        </div>
                    </Link>
                </div>
            </section>

            {/* Steam News & Announcements */}
            <section className="space-y-5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Newspaper className="h-5 w-5 text-amber-300" />
                        <h2 className="text-xl font-bold text-white sm:text-2xl">
                            Steam News & Updates
                        </h2>
                    </div>
                    <a
                        href="https://store.steampowered.com/news/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 transition hover:text-white"
                    >
                        Steam News Hub
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </div>

                {loadingNews ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                            <div
                                key={i}
                                className="h-64 animate-pulse rounded-2xl border border-[#1C1A40] bg-[#1C1A40]/40"
                            />
                        ))}
                    </div>
                ) : news.length === 0 ? (
                    <div className="rounded-2xl border border-[#1C1A40] bg-[#1C1A40]/40 p-6 text-sm text-zinc-400">
                        No recent Steam news available right now.
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {news.map((item) => (
                            <a
                                key={item.gid}
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1C1A40] bg-[#1C1A40]/50 transition hover:bg-[#1C1A40]/75"
                            >
                                <div>
                                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B0A18]">
                                        {item.bannerImage ? (
                                            <img
                                                src={item.bannerImage}
                                                alt={item.title}
                                                onError={(e) => {
                                                    if (item.headerImage && e.currentTarget.src !== item.headerImage) {
                                                        e.currentTarget.src = item.headerImage;
                                                    } else {
                                                        e.currentTarget.style.display = 'none';
                                                    }
                                                }}
                                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                                                Steam News
                                            </div>
                                        )}

                                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                                            <span className="rounded-md bg-[#0B0A18]/85 px-2 py-0.5 text-[11px] font-semibold text-zinc-200 backdrop-blur">
                                                {item.gameName}
                                            </span>
                                        </div>

                                        {item.discountPercent > 0 && (
                                            <span className="absolute top-2.5 right-2.5 rounded-md bg-lime-400 px-2 py-0.5 text-[11px] font-bold text-[#0B0A18]">
                                                -{item.discountPercent}%
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-2 p-4">
                                        <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                                            <span className="rounded bg-violet-500/15 px-2 py-0.5 font-medium text-violet-300">
                                                {item.feedLabel}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {formatNewsDate(item.date)}
                                            </span>
                                        </div>

                                        <h3 className="line-clamp-2 text-sm font-bold text-white group-hover:text-[#3FE0D0]">
                                            {item.title}
                                        </h3>

                                        <p className="line-clamp-2 text-xs leading-relaxed text-zinc-400">
                                            {item.summary}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between border-t border-[#1C1A40] px-4 py-3 text-xs font-medium text-zinc-300">
                                    <span>Read article</span>
                                    <ExternalLink className="h-3.5 w-3.5 text-zinc-400 transition group-hover:text-white" />
                                </div>
                            </a>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
