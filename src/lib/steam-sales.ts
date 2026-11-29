export type SaleCategory = 'Seasonal Sales' | 'Next Fest' | 'Themed Fest' | 'Spotlight Fest';

export interface SteamSaleEvent {
    id: string;
    name: string;
    category: SaleCategory;
    description: string;
    /** Path in /public (e.g. '/sales/winter-sale.png') or full image URL */
    bannerImage?: string;
    startYear: number;
    startMonth: number;
    startDay: number;
    endYear: number;
    endMonth: number;
    endDay: number;
}

/**
 * Official 2026 Steam Sale & Fest Schedule published by Valve (Steamworks).
 * All events start and end at 10:00 AM Pacific Time (17:00 / 18:00 UTC).
 */
const OFFICIAL_2026_SALES: SteamSaleEvent[] = [
    {
        id: 'detective-fest-2026',
        name: 'Detective Fest',
        category: 'Themed Fest',
        description: 'Mystery solving, crime investigation, noir, and whodunit games.',
        startYear: 2026,
        startMonth: 1,
        startDay: 12,
        endYear: 2026,
        endMonth: 1,
        endDay: 19,
    },
    {
        id: 'board-game-fest-2026',
        name: 'Board Game Fest',
        category: 'Themed Fest',
        description: 'Digital adaptations of tabletop games, dice rollers, and card strategy.',
        startYear: 2026,
        startMonth: 1,
        startDay: 26,
        endYear: 2026,
        endMonth: 2,
        endDay: 2,
    },
    {
        id: 'typing-fest-2026',
        name: 'Typing Fest',
        category: 'Spotlight Fest',
        description: 'Fast-paced keyboard action, word games, and typing challenges.',
        startYear: 2026,
        startMonth: 2,
        startDay: 5,
        endYear: 2026,
        endMonth: 2,
        endDay: 9,
    },
    {
        id: 'pvp-fest-2026',
        name: 'PvP Fest',
        category: 'Themed Fest',
        description: 'Competitive player-versus-player arenas, duels, and multiplayer battles.',
        startYear: 2026,
        startMonth: 2,
        startDay: 9,
        endYear: 2026,
        endMonth: 2,
        endDay: 16,
    },
    {
        id: 'horse-fest-2026',
        name: 'Horse Fest',
        category: 'Spotlight Fest',
        description: 'Equestrian adventures, ranching, racing, and horse-riding sims.',
        startYear: 2026,
        startMonth: 2,
        startDay: 19,
        endYear: 2026,
        endMonth: 2,
        endDay: 23,
    },
    {
        id: 'next-fest-feb-2026',
        name: 'Steam Next Fest: February 2026',
        category: 'Next Fest',
        description: 'Play hundreds of free upcoming game demos and watch developer livestreams.',
        startYear: 2026,
        startMonth: 2,
        startDay: 23,
        endYear: 2026,
        endMonth: 3,
        endDay: 2,
    },
    {
        id: 'tower-defense-fest-2026',
        name: 'Tower Defense Fest',
        category: 'Themed Fest',
        description: 'Base defense, turret placement, and wave-survival strategy games.',
        startYear: 2026,
        startMonth: 3,
        startDay: 9,
        endYear: 2026,
        endMonth: 3,
        endDay: 16,
    },
    {
        id: 'spring-sale-2026',
        name: 'Steam Spring Sale 2026',
        category: 'Seasonal Sales',
        description: 'One of the four massive store-wide seasonal sales across thousands of titles.',
        startYear: 2026,
        startMonth: 3,
        startDay: 19,
        endYear: 2026,
        endMonth: 3,
        endDay: 26,
    },
    {
        id: 'house-home-fest-2026',
        name: 'House & Home Fest',
        category: 'Themed Fest',
        description: 'Interior design, renovation, cozy home decoration, and life sims.',
        startYear: 2026,
        startMonth: 3,
        startDay: 30,
        endYear: 2026,
        endMonth: 4,
        endDay: 6,
    },
    {
        id: 'hidden-object-fest-2026',
        name: 'Hidden Object Fest',
        category: 'Spotlight Fest',
        description: 'keen-eyed scavenger hunts, visual puzzles, and detective scenes.',
        startYear: 2026,
        startMonth: 4,
        startDay: 9,
        endYear: 2026,
        endMonth: 4,
        endDay: 13,
    },
    {
        id: 'medieval-fest-2026',
        name: 'Medieval Fest',
        category: 'Themed Fest',
        description: 'Knights, castles, feudal kingdom management, and swordplay.',
        startYear: 2026,
        startMonth: 4,
        startDay: 20,
        endYear: 2026,
        endMonth: 4,
        endDay: 27,
    },
    {
        id: 'deckbuilders-fest-2026',
        name: 'Deckbuilders Fest',
        category: 'Themed Fest',
        description: 'Roguelike deckbuilding, tactical card battlers, and synergy crafting.',
        startYear: 2026,
        startMonth: 5,
        startDay: 4,
        endYear: 2026,
        endMonth: 5,
        endDay: 11,
    },
    {
        id: 'ocean-fest-2026',
        name: 'Ocean Fest',
        category: 'Themed Fest',
        description: 'Deep-sea diving, naval exploration, underwater survival, and sailing.',
        startYear: 2026,
        startMonth: 5,
        startDay: 18,
        endYear: 2026,
        endMonth: 5,
        endDay: 25,
    },
    {
        id: 'bullet-fest-2026',
        name: 'Bullet Fest',
        category: 'Themed Fest',
        description: 'Bullet hell, bullet heaven, twin-stick shooters, and arcade action.',
        startYear: 2026,
        startMonth: 6,
        startDay: 8,
        endYear: 2026,
        endMonth: 6,
        endDay: 15,
    },
    {
        id: 'next-fest-june-2026',
        name: 'Steam Next Fest: June 2026',
        category: 'Next Fest',
        description: 'Mid-year showcase of hundreds of playable demos from upcoming games.',
        startYear: 2026,
        startMonth: 6,
        startDay: 15,
        endYear: 2026,
        endMonth: 6,
        endDay: 22,
    },
    {
        id: 'summer-sale-2026',
        name: 'Steam Summer Sale 2026',
        category: 'Seasonal Sales',
        description: 'The biggest mid-year Steam sale featuring deep discounts across the entire catalog.',
        startYear: 2026,
        startMonth: 6,
        startDay: 25,
        endYear: 2026,
        endMonth: 7,
        endDay: 9,
    },
    {
        id: 'social-deduction-fest-2026',
        name: 'Social Deduction Fest',
        category: 'Spotlight Fest',
        description: 'Bluffing, hidden roles, party deception, and teamwork games.',
        startYear: 2026,
        startMonth: 7,
        startDay: 13,
        endYear: 2026,
        endMonth: 7,
        endDay: 16,
    },
    {
        id: 'train-fest-2026',
        name: 'Train Fest',
        category: 'Themed Fest',
        description: 'Locomotive simulators, railway tycoons, and track-building games.',
        startYear: 2026,
        startMonth: 7,
        startDay: 20,
        endYear: 2026,
        endMonth: 7,
        endDay: 27,
    },
    {
        id: 'cyberpunk-fest-2026',
        name: 'Cyberpunk Fest',
        category: 'Themed Fest',
        description: 'High-tech, low-life dystopian futures, neon cities, and sci-fi RPGs.',
        startYear: 2026,
        startMonth: 8,
        startDay: 3,
        endYear: 2026,
        endMonth: 8,
        endDay: 10,
    },
    {
        id: 'pins-pegs-fest-2026',
        name: 'Pins & Pegs Fest',
        category: 'Spotlight Fest',
        description: 'Pinball, pachinko, bowling, and physics-based arcade boards.',
        startYear: 2026,
        startMonth: 8,
        startDay: 17,
        endYear: 2026,
        endMonth: 8,
        endDay: 20,
    },
    {
        id: 'pve-survival-crafting-fest-2026',
        name: 'PvE Survival Crafting Fest',
        category: 'Themed Fest',
        description: 'Gather resources, build shelters, and survive hostile worlds solo or co-op.',
        startYear: 2026,
        startMonth: 8,
        startDay: 31,
        endYear: 2026,
        endMonth: 9,
        endDay: 7,
    },
    {
        id: 'programming-fest-2026',
        name: 'Programming Fest',
        category: 'Spotlight Fest',
        description: 'Logic puzzles, coding games, circuit design, and automation.',
        startYear: 2026,
        startMonth: 9,
        startDay: 10,
        endYear: 2026,
        endMonth: 9,
        endDay: 14,
    },
    {
        id: 'party-based-rpg-fest-2026',
        name: 'Party-Based RPG Fest',
        category: 'Themed Fest',
        description: 'Squad adventures, tactical companions, and classic role-playing.',
        startYear: 2026,
        startMonth: 9,
        startDay: 14,
        endYear: 2026,
        endMonth: 9,
        endDay: 21,
    },
    {
        id: 'autumn-sale-2026',
        name: 'Steam Autumn Sale 2026',
        category: 'Seasonal Sales',
        description: 'Major store-wide seasonal fall sale across thousands of games.',
        startYear: 2026,
        startMonth: 10,
        startDay: 1,
        endYear: 2026,
        endMonth: 10,
        endDay: 8,
    },
    {
        id: 'cooking-fest-2026',
        name: 'Cooking Fest',
        category: 'Themed Fest',
        description: 'Chaotic kitchens, restaurant management, and culinary sims.',
        startYear: 2026,
        startMonth: 10,
        startDay: 12,
        endYear: 2026,
        endMonth: 10,
        endDay: 19,
    },
    {
        id: 'next-fest-oct-2026',
        name: 'Steam Next Fest: October 2026',
        category: 'Next Fest',
        description: 'Fall showcase of upcoming indie and AAA playable game demos.',
        startYear: 2026,
        startMonth: 10,
        startDay: 19,
        endYear: 2026,
        endMonth: 10,
        endDay: 26,
    },
    {
        id: 'scream-fest-2026',
        name: 'Steam Scream V Fest (Halloween)',
        category: 'Themed Fest',
        description: 'Spooky survival horror, psychological thrillers, and Halloween events.',
        startYear: 2026,
        startMonth: 10,
        startDay: 26,
        endYear: 2026,
        endMonth: 11,
        endDay: 2,
    },
    {
        id: 'auto-battler-rpg-fest-2026',
        name: 'Auto-Battler RPG Fest',
        category: 'Themed Fest',
        description: 'Draft units, position your squad, and watch strategic battles unfold.',
        startYear: 2026,
        startMonth: 11,
        startDay: 16,
        endYear: 2026,
        endMonth: 11,
        endDay: 23,
    },
    {
        id: 'black-friday-2026',
        name: 'Steam Black Friday & Steam Awards Nominations',
        category: 'Themed Fest',
        description: 'Storefront Black Friday discount showcase and Steam Awards nomination period.',
        startYear: 2026,
        startMonth: 11,
        startDay: 26,
        endYear: 2026,
        endMonth: 11,
        endDay: 30,
    },
    {
        id: 'winter-sale-2026',
        name: 'Steam Winter Sale 2026',
        category: 'Seasonal Sales',
        description: 'The massive year-end holiday sale across the entire Steam store and Steam Awards voting.',
        startYear: 2026,
        startMonth: 12,
        startDay: 17,
        endYear: 2027,
        endMonth: 1,
        endDay: 4,
    },
];

export type SaleStatus = 'live' | 'upcoming' | 'ended';

export interface ResolvedSteamSale {
    id: string;
    name: string;
    category: SaleCategory;
    description: string;
    bannerImage: string;
    startDate: Date;
    endDate: Date;
    status: SaleStatus;
}

/**
 * Steam sales start/end at 10:00 AM Pacific Time (17:00 UTC in DST / 18:00 UTC in Standard Time).
 */
function buildSaleDate(year: number, month: number, day: number): Date {
    const isStandardTime = month === 11 || month === 12 || month === 1 || month === 2;
    const utcHour = isStandardTime ? 18 : 17;
    return new Date(Date.UTC(year, month - 1, day, utcHour, 0, 0));
}

export function getResolvedSteamSales(now: Date = new Date()): ResolvedSteamSale[] {
    const resolved: ResolvedSteamSale[] = [];

    for (const yearOffset of [0, 1]) {
        for (const tpl of OFFICIAL_2026_SALES) {
            const startYear = tpl.startYear + yearOffset;
            const endYear = tpl.endYear + yearOffset;
            const startDate = buildSaleDate(startYear, tpl.startMonth, tpl.startDay);
            const endDate = buildSaleDate(endYear, tpl.endMonth, tpl.endDay);

            let status: SaleStatus = 'upcoming';
            if (now >= startDate && now < endDate) {
                status = 'live';
            } else if (now >= endDate) {
                status = 'ended';
            }

            // ถ้าไม่ได้ระบุ bannerImage ไว้ จะชี้ไปที่ /sales/<id-ไม่มีปี>.png อัตโนมัติ
            const slug = tpl.id.replace(/-\d{4}$/, '');
            const bannerImage = tpl.bannerImage ?? `/sales/${slug}.png`;

            resolved.push({
                id: `${slug}-${startYear}`,
                name: tpl.name.replace(/\b2026\b/, String(startYear)),
                category: tpl.category,
                description: tpl.description,
                bannerImage,
                startDate,
                endDate,
                status,
            });
        }
    }

    const oneYearAhead = new Date(now.getTime() + 365 * 86400 * 1000);
    return resolved
        .filter((s) => s.status !== 'ended' && s.startDate <= oneYearAhead)
        .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
}

/**
 * Returns the currently live sale (if any), otherwise the nearest upcoming sale.
 */
export function getNearestSteamSale(now: Date = new Date()): ResolvedSteamSale {
    const sales = getResolvedSteamSales(now);
    const live = sales.find((s) => s.status === 'live');
    if (live) return live;

    const upcoming = sales.find((s) => s.status === 'upcoming');
    return upcoming ?? sales[sales.length - 1];
}

export interface CountdownParts {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalMs: number;
}

export function getCountdownParts(targetDate: Date, now: Date = new Date()): CountdownParts {
    const totalMs = Math.max(0, targetDate.getTime() - now.getTime());
    const totalSeconds = Math.floor(totalMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { days, hours, minutes, seconds, totalMs };
}

export function formatSaleDateRange(startDate: Date, endDate: Date): string {
    const opts: Intl.DateTimeFormatOptions = {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    };
    const startStr = startDate.toLocaleDateString('en-US', opts);
    const endStr = endDate.toLocaleDateString('en-US', opts);
    return `${startStr} – ${endStr}`;
}
