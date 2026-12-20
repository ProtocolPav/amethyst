import { minecraftFetch } from "./minecraft-fetch";

/**
 * Rollback (year in review) endpoints. These aren't in the generated
 * Nexuscore client yet, so they're written by hand on the same fetch helper.
 */

export type RollbackStatus = 'queued' | 'computing' | 'ready' | 'failed'

export interface RollbackStatusOut {
    status: RollbackStatus
    position: number
    progress: number
    error?: string | null
}

/**
 * Ask Nexuscore to compute a user's Rollback. It only queues work when the
 * Rollback is missing, out of date or failed, so it's safe to call often;
 * the returned status says how far along it is.
 */
export const computeRollback = (year: number, thornyId: number): Promise<RollbackStatusOut> =>
    minecraftFetch<RollbackStatusOut>(
        `/v1/guilds/me/rollback/${year}/users/${thornyId}/compute`,
        { method: 'POST' }
    )

