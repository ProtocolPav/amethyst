// core/objective-lookup.ts
import { QuestOut, QuestProgressOut, ObjectiveOut, ObjectiveProgressOut, ObjectiveProgressOutStatus } from "../../../../api/nexuscore/model";

export interface ActiveObjective {
    obj_def: ObjectiveOut
    obj_progress: ObjectiveProgressOut
}

/**
 * Finds the active objective's progress entry, if any.
 */
export function findActiveObjectiveProgress(questProgress: QuestProgressOut): ObjectiveProgressOut | undefined {
    return questProgress.objectives.find(o => o.status === ObjectiveProgressOutStatus.active)
}

/**
 * Resolves the active objective for a quest, pairing the progress entry
 * with its definition. Returns undefined if there's no active objective
 * or its definition can't be found (data inconsistency).
 */
export function getActiveObjective(quest: QuestOut, questProgress: QuestProgressOut): ActiveObjective | undefined {
    const quest_progress = findActiveObjectiveProgress(questProgress)
    if (!quest_progress) return undefined

    const quest_def = quest.objectives.find(o => o.objective_id === quest_progress.objective_id)
    if (!quest_def) return undefined

    return { obj_def: quest_def, obj_progress: quest_progress }
}

/**
 * Resolves the next objective to start: the first pending one in quest
 * order (order_index), paired with its definition. Returns undefined if
 * none is pending.
 */
export function getNextPendingObjective(quest: QuestOut, questProgress: QuestProgressOut): ActiveObjective | undefined {
    const progressById = new Map(questProgress.objectives.map(o => [o.objective_id, o]))
    const byOrder = [...quest.objectives].sort((a, b) => a.order_index - b.order_index)

    for (const obj_def of byOrder) {
        const obj_progress = progressById.get(obj_def.objective_id)
        if (obj_progress?.status === ObjectiveProgressOutStatus.pending) {
            return { obj_def, obj_progress }
        }
    }

    return undefined
}
