'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Gift, Leaf, Wind } from 'lucide-react';
import { fetchFreeToKeepGames, formatBaht } from '@/lib/api';
import type { Game } from '@/types/game';

export default function FreeGamesPage() {
    const [freeGames, setFreeGames] = useState<Game[]>([]);
    const [loadingFree, setLoadingFree] = useState(true);

    useEffect(() => {
        fetchFreeToKeepGames()
            .then(setFreeGames)
            .catch(() => setFreeGames([]))
            .finally(() => setLoadingFree(false));
    }, []);

    return (
        <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
            <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                    <Gift className="h-7 w-7 text-lime-400" />
                    <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
                        100% off for a limited time
                    </h1>
                </div>
                <p className="text-sm text-zinc-400 sm:text-base">
                    Paid Steam games that are currently 100% off and free to keep forever.
                </p>
            </div>

            {loadingFree ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[0, 1, 2].map((i) => (
                        <div
                            key={i}
                            className="h-64 animate-pulse rounded-2xl border border-[#1C1A40] bg-[#1C1A40]/40"
                        />
                    ))}
                </div>
            ) : freeGames.length === 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="relative col-span-full row-span-2 flex min-h-[28rem] flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#1C1A40] bg-gradient-to-b from-[#1C1A40]/50 to-[#0B0A18]/80 p-10 text-center">
                        {/* Subtle background glow */}
                        <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-lime-400/5 blur-3xl" />

                        {/* Floating leaves visual */}
                        <div className="relative mb-6 flex h-24 w-40 items-center justify-center">
                            <Wind className="h-14 w-14 -translate-x-3 text-zinc-600/60" />
                            <Leaf className="absolute top-2 right-6 h-7 w-7 rotate-45 text-lime-400/70 transition-transform duration-700" />
                            <Leaf className="absolute bottom-3 left-6 h-5 w-5 -rotate-12 text-emerald-400/50" />
                            <Leaf className="absolute top-10 right-2 h-4 w-4 rotate-90 text-lime-300/40" />
                        </div>

                        <h2 className="text-xl font-bold text-white sm:text-2xl">
                            It&apos;s pretty quiet and lonely here...
                        </h2>
                        <p className="mt-2 max-w-md text-sm text-zinc-400">
                            No 100% off games on Steam right now. Check back later when a new giveaway drops!
                        </p>
                    </div>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {freeGames.map((game) => (
                        <div
                            key={game.id}
                            className="overflow-hidden rounded-2xl border border-[#1C1A40] bg-[#1C1A40]/60"
                        >
                            {game.headerImage && (
                                <img
                                    src={game.headerImage}
                                    alt={game.name}
                                    className="h-40 w-full object-cover"
                                />
                            )}
                            <div className="space-y-3 p-4">
                                <h3 className="line-clamp-1 font-semibold text-white">
                                    {game.name}
                                </h3>

                                <div className="flex items-center gap-2 text-sm">
                                    <span className="rounded bg-lime-400 px-2 py-0.5 text-xs font-bold text-[#0B0A18]">
                                        -100%
                                    </span>

                                    <span className="text-zinc-500 line-through">
                                        {formatBaht(game.priceInitial)}
                                    </span>
                                </div>

                                <a
                                    href={`https://store.steampowered.com/app/${game.steamAppId}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-4 py-2 text-sm font-semibold text-[#0B0A18] transition hover:bg-lime-300"
                                >
                                    Go to store
                                    <ExternalLink className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
