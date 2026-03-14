import type { Player, Quest } from '../../types'

export interface SaveBlob {
  player: Player
  quests: Quest[]
  flags: Record<string, boolean>
}

const SLOT_KEY = (n: number) => `pokemon-rpg-save-${n}`
const LEGACY_KEY = 'pokemon-rpg-save'

export function readSlot(n: number): SaveBlob | null {
  try {
    const raw = localStorage.getItem(SLOT_KEY(n))
    if (!raw) return null
    return JSON.parse(raw) as SaveBlob
  } catch {
    return null
  }
}

export function writeSlot(n: number, blob: SaveBlob): void {
  try {
    localStorage.setItem(SLOT_KEY(n), JSON.stringify(blob))
  } catch (e) {
    console.error(`[saveManager] Failed to write slot ${n}:`, e)
  }
}

export function clearLegacy(): void {
  localStorage.removeItem(LEGACY_KEY)
}
