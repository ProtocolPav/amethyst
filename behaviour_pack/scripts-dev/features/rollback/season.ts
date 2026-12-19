/**
 * The current Rollback season: when everthorn.net/rollback opens for the
 * year, and when Amethyst stops nudging players about it.
 */
export const ROLLBACK_SEASON = {
    year: 2026,
    opensAt: new Date('2026-12-27T00:00:00Z'),
    endsAt: new Date('2027-02-01T00:00:00Z'),
}

export function isRollbackSeason(now: Date = new Date()): boolean {
    return now >= ROLLBACK_SEASON.opensAt && now < ROLLBACK_SEASON.endsAt
}

/** Player dynamic property set once a player has been told this year's Rollback is ready. */
export function notifiedProperty(year: number = ROLLBACK_SEASON.year): string {
    return `rollback:notified:${year}`
}
