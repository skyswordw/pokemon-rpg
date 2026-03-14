import type { Quest, QuestObjective, QuestReward } from '../../types/game'
import { questsData } from '../../data/quests'

export class QuestManager {
  private quests: Map<string, Quest>

  constructor(initialQuests?: Quest[]) {
    this.quests = new Map()
    const source = initialQuests ?? questsData
    for (const q of source) {
      this.quests.set(q.id, { ...q, objectives: q.objectives.map(o => ({ ...o })) })
    }
  }

  /** Accept (activate) a quest by its id */
  acceptQuest(questId: string): void {
    const quest = this.quests.get(questId)
    if (!quest) {
      console.warn(`[QuestManager] Quest "${questId}" not found`)
      return
    }
    if (quest.status !== 'inactive') {
      console.warn(`[QuestManager] Quest "${questId}" is already ${quest.status}`)
      return
    }
    quest.status = 'active'
    this.emit('quest:accepted', { questId })
  }

  /**
   * Update progress for a specific objective.
   * If all objectives are now complete the quest is auto-completed.
   */
  updateObjective(questId: string, objectiveId: string, progress: number): void {
    const quest = this.quests.get(questId)
    if (!quest || quest.status !== 'active') return

    const objective = quest.objectives.find(o => o.id === objectiveId)
    if (!objective || objective.completed) return

    objective.current = Math.min((objective.current ?? 0) + progress, objective.count ?? 1)

    if (objective.current >= (objective.count ?? 1)) {
      objective.completed = true
      this.emit('quest:objective_completed', { questId, objectiveId })
    }

    // Auto-complete if all objectives done
    if (quest.objectives.every(o => o.completed)) {
      this.completeQuest(questId)
    }
  }

  /** Mark quest as completed and return its rewards */
  completeQuest(questId: string): QuestReward[] {
    const quest = this.quests.get(questId)
    if (!quest) return []
    if (quest.status === 'completed') return quest.rewards

    quest.status = 'completed'
    this.emit('quest:completed', { questId, rewards: quest.rewards })
    return quest.rewards
  }

  /** Get all currently active quests */
  getActiveQuests(): Quest[] {
    return Array.from(this.quests.values()).filter(q => q.status === 'active')
  }

  /** Get all quests */
  getAllQuests(): Quest[] {
    return Array.from(this.quests.values())
  }

  /** Check whether a quest can be accepted (status is 'inactive') */
  isQuestAvailable(questId: string): boolean {
    const quest = this.quests.get(questId)
    return quest?.status === 'inactive'
  }

  /** Get a single quest by id */
  getQuest(questId: string): Quest | undefined {
    return this.quests.get(questId)
  }

  /** Get objectives for a quest */
  getObjectives(questId: string): QuestObjective[] {
    return this.quests.get(questId)?.objectives ?? []
  }

  /** Serialise current quest state (for save/load) */
  serialize(): Quest[] {
    return Array.from(this.quests.values())
  }

  /** Restore from serialised state */
  restore(quests: Quest[]): void {
    this.quests.clear()
    for (const q of quests) {
      this.quests.set(q.id, { ...q, objectives: q.objectives.map(o => ({ ...o })) })
    }
  }

  private emit(event: string, detail: unknown): void {
    window.dispatchEvent(new CustomEvent(event, { detail }))
  }
}
