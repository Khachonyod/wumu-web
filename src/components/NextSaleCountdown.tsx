'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarClock, Flame } from 'lucide-react';
import {
    formatSaleDateRange,
    getCountdownParts,
    getNearestSteamSale,
} from '@/lib/steam-sales';

function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

export function NextSaleCountdown() {
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        setNow(new Date());
        const timer = setInterval(() => {
            setNow(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    if (!now) {
        return (
            <section className="h-32 animate-pulse rounded-2xl border border-[#1C1A40] bg-[#1C1A40]/50 p-5 sm:p-6" />
        );
    }

    const referenceNow = now;
    const sale = getNearestSteamSale(referenceNow);
    const isLive = sale.status === 'live';
    const targetDate = isLive ? sale.endDate : sale.startDate;
    const countdown = getCountdownParts(targetDate, referenceNow);

    return (
        <section className="relative overflow-hidden rounded-2xl border border-[#1C1A40] bg-[#1C1A40]/50 p-5 sm:p-6">
            {/* Angled Linear-Faded Event Banner Backdrop */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <img
                    key={sale.bannerImage}
                    src={sale.bannerImage}
                    alt=""
                    onError={(e) => {
                        e.currentTarget.style.display = 'none';
                    }}
                    className="absolute -top-8 -right-6 h-[145%] w-[65%] -rotate-6 scale-110 object-cover opacity-25 [mask-image:linear-gradient(105deg,transparent_5%,black_55%,black_100%)]"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#1C1A40] via-[#1C1A40]/75 to-transparent" />
            </div>

            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                {/* Left Info */}
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        {isLive ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-2.5 py-0.5 text-xs font-bold text-white">
                                LIVE NOW
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                                <CalendarClock className="h-3.5 w-3.5" />
                                NEXT STEAM SALE
                            </span>
                        )}

                        <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-xs text-violet-300">
                            {sale.category}
                        </span>
                    </div>

                    <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                        {sale.name}
                    </h2>

                    <p className="text-xs text-zinc-400 sm:text-sm">
                        {formatSaleDateRange(sale.startDate, sale.endDate)}
                    </p>
                </div>

                {/* Right Countdown + View All Link */}
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center lg:justify-end">
                    <div>
                        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
                            {isLive ? 'Ends in' : 'Starts in'}
                        </p>
                        <div className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-[#0B0A18]/80 p-2 shadow-lg backdrop-blur-md">
                            {[
                                { label: 'Days', value: pad2(countdown.days) },
                                { label: 'Hours', value: pad2(countdown.hours) },
                                { label: 'Mins', value: pad2(countdown.minutes) },
                                { label: 'Secs', value: pad2(countdown.seconds) },
                            ].map((unit, idx, arr) => (
                                <div key={unit.label} className="flex items-center gap-1.5">
                                    <div className="relative flex min-w-[54px] flex-col items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-[#1C1A40]/90 to-[#0B0A18] px-2.5 py-2 shadow-inner sm:min-w-[60px]">
                                        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-white/[0.03]" />
                                        <span className="font-mono text-lg font-black tracking-tight text-white tabular-nums sm:text-xl">
                                            {unit.value}
                                        </span>
                                        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest text-zinc-400">
                                            {unit.label}
                                        </span>
                                    </div>
                                    {idx < arr.length - 1 && (
                                        <div className="flex flex-col gap-1 pb-2.5 opacity-60">
                                            <span className="h-1 w-1 rounded-full bg-[#3FE0D0]" />
                                            <span className="h-1 w-1 rounded-full bg-[#3FE0D0]" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <Link
                        href="/sales"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0B0A18]/75 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-[#1C1A40] hover:text-white sm:mt-5"
                    >
                        More
                        <ArrowRight className="h-3.5 w-3.5 text-[#3FE0D0]" />
                    </Link>
                </div>
            </div>
        </section>
    );
}
