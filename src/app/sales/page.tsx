'use client';

import { useEffect, useState } from 'react';
import { Calendar, Clock, Sparkles } from 'lucide-react';
import {
    formatSaleDateRange,
    getCountdownParts,
    getNearestSteamSale,
    getResolvedSteamSales,
    type SaleCategory,
} from '@/lib/steam-sales';

function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

const FILTER_TABS: Array<{ label: string; value: 'all' | SaleCategory; activeClass: string }> = [
    { label: 'All', value: 'all', activeClass: 'bg-white text-[#0B0A18]' },
    { label: 'Seasonal Sales', value: 'Seasonal Sales', activeClass: 'bg-white text-[#0B0A18]' },
    { label: 'Next Fest', value: 'Next Fest', activeClass: 'bg-white text-[#0B0A18]' },
    { label: 'Themed Fest', value: 'Themed Fest', activeClass: 'bg-white text-[#0B0A18]' },
    { label: 'Spotlight Fest', value: 'Spotlight Fest', activeClass: 'bg-white text-[#0B0A18]' },
];

function getCategoryBadgeStyle(category: SaleCategory): string {
    switch (category) {
        case 'Seasonal Sales':
            return 'border border-violet-400/40 bg-violet-500/15 text-violet-300';
        case 'Next Fest':
            return 'border border-violet-400/40 bg-violet-500/15 text-violet-300';
        case 'Spotlight Fest':
            return 'border border-violet-400/40 bg-violet-500/15 text-violet-300';
        case 'Themed Fest':
        default:
            return 'border border-violet-400/40 bg-violet-500/15 text-violet-300';
    }
}

export default function SteamSalesPage() {
    const [now, setNow] = useState<Date | null>(null);
    const [categoryFilter, setCategoryFilter] = useState<'all' | SaleCategory>('all');

    useEffect(() => {
        setNow(new Date());
        const timer = setInterval(() => {
            setNow(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    if (!now) {
        return (
            <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
                <div className="space-y-2">
                    <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
                        Steam Sale Schedule
                    </h1>
                    <p className="text-sm text-zinc-400 sm:text-base">
                        Full annual overview of official Steam seasonal sales, Next Fests, and themed events.
                    </p>
                </div>
                <div className="h-52 animate-pulse rounded-3xl border border-[#1C1A40] bg-[#1C1A40]/40" />
            </div>
        );
    }

    const referenceNow = now;
    const nearestSale = getNearestSteamSale(referenceNow);
    const isLive = nearestSale.status === 'live';
    const nearestTarget = isLive ? nearestSale.endDate : nearestSale.startDate;
    const nearestCountdown = getCountdownParts(nearestTarget, referenceNow);

    // แสดงเฉพาะเทศกาลที่กำลังจัดอยู่ (live) และที่กำลังจะมาถึง (upcoming)
    const allSales = getResolvedSteamSales(referenceNow).filter(
        (s) => s.status !== 'ended',
    );

    const filteredSales = allSales.filter(
        (s) => categoryFilter === 'all' || s.category === categoryFilter,
    );

    return (
        <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
            {/* Page Header */}
            <div className="space-y-2">
                <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
                    Steam Sale Schedule
                </h1>
                <p className="text-sm text-zinc-400 sm:text-base">
                    Full annual overview of official Steam seasonal sales, Next Fests, and themed events.
                </p>
            </div>

            {/* Highlighted Nearest / Live Event */}
            <div className="relative overflow-hidden rounded-3xl border border-[#0E6E8A]/50 bg-[#1C1A40]/70 p-6 sm:p-8">
                {/* Angled Linear-Faded Event Banner Backdrop */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                    <img
                        key={nearestSale.bannerImage}
                        src={nearestSale.bannerImage}
                        alt=""
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                        }}
                        className="absolute -top-10 -right-8 h-[150%] w-[65%] -rotate-6 scale-110 object-cover opacity-30 [mask-image:linear-gradient(105deg,transparent_5%,black_55%,black_100%)]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#1C1A40] via-[#1C1A40]/80 to-transparent" />
                </div>

                <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                            {isLive ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
                                    LIVE NOW
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    UP NEXT
                                </span>
                            )}
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getCategoryBadgeStyle(nearestSale.category)}`}>
                                {nearestSale.category}
                            </span>
                        </div>

                        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                            {nearestSale.name}
                        </h2>

                        <p className="max-w-xl text-sm text-zinc-300">
                            {nearestSale.description}
                        </p>

                        <p className="flex items-center gap-1.5 text-xs text-zinc-400">
                            <Calendar className="h-3.5 w-3.5 text-amber-300" />
                            {formatSaleDateRange(nearestSale.startDate, nearestSale.endDate)}
                        </p>
                    </div>

                    {/* Live Countdown Clock */}
                    <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-400 lg:text-right">
                            {isLive ? 'Sale Ends In' : 'Countdown to Launch'}
                        </p>
                        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-[#0B0A18]/80 p-2.5 shadow-xl backdrop-blur-md sm:gap-2 sm:p-3">
                            {[
                                { label: 'Days', value: pad2(nearestCountdown.days) },
                                { label: 'Hours', value: pad2(nearestCountdown.hours) },
                                { label: 'Mins', value: pad2(nearestCountdown.minutes) },
                                { label: 'Secs', value: pad2(nearestCountdown.seconds) },
                            ].map((unit, idx, arr) => (
                                <div key={unit.label} className="flex items-center gap-1.5 sm:gap-2">
                                    <div className="relative flex min-w-[60px] flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-[#1C1A40]/90 to-[#0B0A18] px-3 py-2.5 shadow-inner sm:min-w-[70px] sm:py-3">
                                        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-white/[0.03]" />
                                        <span className="font-mono text-2xl font-black tracking-tight text-white tabular-nums sm:text-3xl">
                                            {unit.value}
                                        </span>
                                        <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                                            {unit.label}
                                        </span>
                                    </div>
                                    {idx < arr.length - 1 && (
                                        <div className="flex flex-col gap-1.5 pb-3 opacity-60">
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#3FE0D0]" />
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#3FE0D0]" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
                {FILTER_TABS.map((tab) => {
                    const active = categoryFilter === tab.value;
                    return (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => setCategoryFilter(tab.value)}
                            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${active
                                ? tab.activeClass
                                : 'border border-[#1C1A40] bg-[#1C1A40]/50 text-zinc-300 hover:bg-[#1C1A40] hover:text-white'
                                }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Full Schedule List */}
            <div className="grid gap-4 sm:grid-cols-2">
                {filteredSales.map((event) => {
                    const isMajor = event.category === 'Seasonal Sales';
                    const daysLeft = getCountdownParts(
                        event.status === 'live' ? event.endDate : event.startDate,
                        referenceNow,
                    ).days;

                    return (
                        <div
                            key={event.id}
                            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 ${event.status === 'live'
                                ? 'border-[#1C1A40] bg-[#1C1A40]/80'
                                : isMajor
                                    ? 'border-[#1C1A40] bg-[#1C1A40]/40'
                                    : 'border-[#1C1A40] bg-[#1C1A40]/40'
                                } ${event.status === 'ended' ? 'opacity-55' : ''}`}
                        >
                            {/* Angled Linear-Faded Event Card Backdrop */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 overflow-hidden"
                            >
                                <img
                                    src={event.bannerImage}
                                    alt=""
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                    }}
                                    className="absolute -top-6 -right-6 h-[140%] w-[65%] -rotate-6 scale-110 object-cover opacity-20 [mask-image:linear-gradient(105deg,transparent_10%,black_60%,black_100%)]"
                                />
                            </div>

                            <div className="relative z-10 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeStyle(event.category)}`}
                                    >
                                        {event.category}
                                    </span>

                                    {event.status === 'live' ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                                            LIVE
                                        </span>
                                    ) : event.status === 'upcoming' ? (
                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-white">
                                            <Clock className="h-3.5 w-3.5" />
                                            In {daysLeft} days
                                        </span>
                                    ) : (
                                        <span className="text-xs text-zinc-500">
                                            Ended
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-lg font-bold text-white">
                                    {event.name}
                                </h3>

                                <p className="text-xs leading-relaxed text-zinc-400">
                                    {event.description}
                                </p>
                            </div>

                            <div className="relative z-10 mt-4 flex items-center gap-1.5 border-t border-[#1C1A40] pt-3 text-xs text-zinc-300">
                                {formatSaleDateRange(event.startDate, event.endDate)}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
