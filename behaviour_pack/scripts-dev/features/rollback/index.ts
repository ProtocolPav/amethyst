import { Player, system, TicksPerSecond, world } from "@minecraft/server";
import ThornyUser from "../../api/user";
import { computeRollback } from "../../api/rollback";
import { isRollbackSeason, notifiedProperty, ROLLBACK_SEASON } from "./season";
import { notifyRollbackReady } from "./notify";

/** How long after spawning to wait, so the toast isn't lost under the join messages. */
const JOIN_DELAY_TICKS = TicksPerSecond * 8
const POLL_INTERVAL_TICKS = TicksPerSecond * 20
const MAX_POLL_MS = 10 * 60 * 1000

/**
 * The player each running Rollback watch belongs to, by name. A watch stops
 * once its player is no longer the one here (they left, or rejoined and a
 * new watch took over).
 */
const watching = new Map<string, Player>()

async function resolveThornyId(playerName: string): Promise<number | undefined> {
    const user = ThornyUser.fetch_user(playerName)
        ?? await ThornyUser.get_user_from_api(playerName).catch(() => undefined)
    return user?.thorny_id
}

/**
 * Asks Nexuscore to compute the player's Rollback, then polls until it's
 * ready (and tells them), it fails, they leave, or we give up.
 */
async function watchRollback(player: Player, playerName: string) {
    const year = ROLLBACK_SEASON.year
    const deadline = Date.now() + MAX_POLL_MS

    const stillWatching = () => player.isValid && watching.get(playerName) === player

    if (!stillWatching()) return
    const thornyId = await resolveThornyId(playerName)
    if (thornyId === undefined) return

    while (stillWatching() && Date.now() < deadline && isRollbackSeason()) {
        try {
            const status = await computeRollback(year, thornyId)

            if (status.status === 'failed') return

            if (status.status === 'ready') {
                if (!stillWatching() || player.getDynamicProperty(notifiedProperty(year))) return

                notifyRollbackReady(player, year)
                player.setDynamicProperty(notifiedProperty(year), true)
                return
            }
        } catch (e) {
            console.warn(`[rollback] Couldn't check the Rollback for ${playerName}, retrying:`, e)
        }

        await system.waitTicks(POLL_INTERVAL_TICKS)
    }
}

export default function loadRollbackFeature() {
    world.afterEvents.playerSpawn.subscribe((event) => {
        if (!event.initialSpawn || !isRollbackSeason()) return

        const player = event.player
        const playerName = player.name

        if (player.getDynamicProperty(notifiedProperty())) return
        watching.set(playerName, player)

        system.runTimeout(() => {
            watchRollback(player, playerName)
                .catch((e) => console.error(`[rollback] Rollback watch for ${playerName} stopped:`, e))
                .finally(() => {
                    if (watching.get(playerName) === player) watching.delete(playerName)
                })
        }, JOIN_DELAY_TICKS)
    })

    world.afterEvents.playerLeave.subscribe((event) => {
        watching.delete(event.playerName)
    })
}
