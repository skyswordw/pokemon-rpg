import type { DialogueNode, DialogueAction } from '../../types/game'
import { dialogueScripts } from '../../data/scripts/dialogs'

export class DialogueEngine {
  private currentScript: DialogueNode[] = []
  private currentNode: DialogueNode | null = null
  private flags: Record<string, boolean> = {}

  /** Register external game flags so conditions can be evaluated */
  setFlags(flags: Record<string, boolean>): void {
    this.flags = flags
  }

  /** Load a dialogue script by its ID (matches key in dialogueScripts) */
  loadScript(dialogueId: string): void {
    const script = dialogueScripts[dialogueId]
    if (!script) {
      console.warn(`[DialogueEngine] No script found for id "${dialogueId}"`)
      this.currentScript = []
      this.currentNode = null
      return
    }
    this.currentScript = script
  }

  /**
   * Start dialogue for an NPC.  The NPC's dialogueId must already be loaded
   * via loadScript().  Returns the first visible node (conditions resolved).
   */
  startDialogue(npcId: string): DialogueNode | null {
    void npcId // npcId reserved for future per-NPC state tracking
    if (this.currentScript.length === 0) {
      console.warn('[DialogueEngine] No script loaded. Call loadScript() first.')
      return null
    }

    // Find first node whose condition passes (or has no condition)
    const first = this.currentScript.find(node => this.checkCondition(node.condition ?? ''))
    this.currentNode = first ?? null
    return this.currentNode
  }

  /**
   * Advance the dialogue.
   * - If current node has choices and choiceIndex is provided, follow that branch.
   * - Otherwise follow the `next` pointer.
   * Returns null when the dialogue is finished.
   */
  advance(choiceIndex?: number): DialogueNode | null {
    if (!this.currentNode) return null

    let nextId: string | undefined

    if (
      this.currentNode.choices &&
      this.currentNode.choices.length > 0 &&
      choiceIndex !== undefined
    ) {
      const choice = this.currentNode.choices[choiceIndex]
      if (!choice) {
        console.warn(`[DialogueEngine] Invalid choice index ${choiceIndex}`)
        return this.currentNode
      }
      nextId = choice.next
    } else {
      nextId = this.currentNode.next
    }

    if (!nextId) {
      // Dialogue finished
      this.currentNode = null
      return null
    }

    const nextNode = this.findNode(nextId)
    if (!nextNode) {
      console.warn(`[DialogueEngine] Node "${nextId}" not found in current script`)
      this.currentNode = null
      return null
    }

    // Skip nodes whose conditions fail
    if (!this.checkCondition(nextNode.condition ?? '')) {
      // Try to follow next from the skipped node
      this.currentNode = nextNode
      return this.advance()
    }

    this.currentNode = nextNode
    return this.currentNode
  }

  /** Execute a dialogue action. The game store / system should listen to these. */
  executeAction(action: DialogueAction): void {
    // Dispatch an event so game systems can react without tight coupling
    const event = new CustomEvent('dialogue:action', { detail: action })
    window.dispatchEvent(event)
  }

  /**
   * Check a condition string against current flags.
   * Empty / undefined condition always passes.
   * Supported formats:
   *   ""              → true
   *   "has_badge_0"   → flags["has_badge_0"] === true
   *   "no_badge_0"    → flags["has_badge_0"] !== true  (prefix "no_" negates)
   */
  checkCondition(condition: string): boolean {
    if (!condition) return true

    if (condition.startsWith('no_')) {
      const key = condition.slice(3)
      return !this.flags[key]
    }

    return !!this.flags[condition]
  }

  getCurrentNode(): DialogueNode | null {
    return this.currentNode
  }

  isActive(): boolean {
    return this.currentNode !== null
  }

  private findNode(id: string): DialogueNode | undefined {
    return this.currentScript.find(n => n.id === id)
  }
}
