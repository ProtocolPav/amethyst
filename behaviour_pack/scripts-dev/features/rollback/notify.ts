import { Player } from "@minecraft/server";

export const ROLLBACK_URL = "everthorn.net/rollback"

/**
 * Tells a player their Rollback is ready: a title toast, a chat message with
 * the link (Bedrock chat links aren't clickable) and a sound.
 */
export function notifyRollbackReady(player: Player, year: number) {
    player.onScreenDisplay.setTitle(`§l§dYour Rollback is ready`, {
        subtitle: `§9${ROLLBACK_URL}`,
        fadeInDuration: 10,
        stayDuration: 100,
        fadeOutDuration: 20,
    })

    player.sendMessage(
        `§l§d[ Rollback ${year} ]§r\n` +
        `Your year on Everthorn is all wrapped up and ready to relive!\n` +
        `See it at §9${ROLLBACK_URL}§r`
    )

    player.playSound('random.levelup', { volume: 1, pitch: 1.2 })
}
