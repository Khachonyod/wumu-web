'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Home, Smartphone } from 'lucide-react';

const NAV_ITEMS = [
    {
        href: '/',
        label: 'Home',
        shortLabel: 'Home',
        activeClass: 'bg-[#0B0A18] text-white',
    },
    {
        href: '/swipe',
        label: 'Swipe',
        shortLabel: 'Tinder',
        activeClass: 'bg-[#0B0A18] text-white',
    },
    {
        href: '/tiktok',
        label: 'Scroll',
        shortLabel: 'TikTok',
        activeClass: 'bg-[#0B0A18] text-white',
    },
    {
        href: '/sales',
        label: 'Sales',
        shortLabel: 'Sales',
        activeClass: 'bg-[#0B0A18] text-white',
    },
    {
        href: '/free',
        label: 'Free',
        shortLabel: 'Free',
        activeClass: 'bg-[#0B0A18] text-white',
    },
    {
        href: '/favorites',
        label: 'Favorites',
        shortLabel: 'Favorites',
        icon: Heart,
        activeClass: 'bg-[#0B0A18] text-white',
    },
];

export function Navbar() {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-30 bg-[#1C1A40] backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4">
                <Link
                    href="/"
                    className="flex shrink-0 items-center gap-2 font-bold text-white"
                >
                    <span className="hidden xs:inline sm:inline">Wumu</span>
                </Link>

                <nav className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition sm:px-3 ${isActive
                                    ? item.activeClass
                                    : 'text-zinc-400 hover:bg-[#0B0A18]/70 hover:text-white'
                                    }`}
                            >
                                {Icon && <Icon className="h-4 w-4 shrink-0 text-rose-400" />}
                                <span className="sm:hidden">{item.shortLabel}</span>
                                <span className="hidden sm:inline">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </header>
    );
}
