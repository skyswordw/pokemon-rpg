import { create } from 'zustand'
import { readSlot, writeSlot } from '../systems/save/saveManager'
import type {
  GamePhase, Player, Pokemon, Quest, MapData, DialogueNode,
  Direction, Position, InventoryItem
} from '../types'
import { townMap } from '../data/maps/town'
import { route1Map } from '../data/maps/route1'

export const MAP_REGISTRY: Record<string, MapData> = {
  pallet_town: townMap,
  route_1: route1Map,
}

interface GameStoreState {
  phase: GamePhase
  player: Player
  quests: Quest[]
  flags: Record<string, boolean>
  currentMap: MapData
  saveSlot: number
  saveSelectMode: 'new' | 'continue'
  dialogueNode: DialogueNode | null
  dialogueNpcId: string | null
}

interface GameStoreActions {
  setPhase: (phase: GamePhase) => void
  movePlayer: (direction: Direction) => void
  setPlayerPosition: (pos: Position) => void
  addPokemon: (pokemon: Pokemon) => void
  removePokemon: (id: string) => void
  updatePokemon: (id: string, updates: Partial<Pokemon>) => void
  addItem: (itemId: string, quantity?: number) => void
  removeItem: (itemId: string, quantity?: number) => void
  spendMoney: (amount: number) => boolean
  earnMoney: (amount: number) => void
  warpToMap: (mapId: string, x: number, y: number) => void
  updateQuest: (questId: string, updates: Partial<Quest>) => void
  setFlag: (flag: string, value: boolean) => void
  startDialogue: (node: DialogueNode, npcId?: string) => void
  advanceDialogue: (nextNodeId?: string) => void
  endDialogue: () => void
  newGame: (slot: number) => void
  loadSave: (slot: number) => void
  writeSave: () => void
  setSaveSelectMode: (mode: 'new' | 'continue') => void
}

type GameStore = GameStoreState & GameStoreActions

const DEFAULT_PLAYER: Player = {
  id: 'player_1',
  name: 'Red',
  position: { x: 9, y: 6 },
  direction: 'down',
  party: [],
  badges: [],
  money: 3000,
  items: [
    { itemId: 'pokeball', quantity: 5 },
    { itemId: 'potion', quantity: 3 },
  ],
  currentMap: 'pallet_town',
  playtime: 0,
}

export const useGameStore = create<GameStore>()((set, get) => ({
  phase: 'MAIN_MENU',
  player: DEFAULT_PLAYER,
  quests: [],
  flags: {},
  currentMap: townMap,
  saveSlot: -1,
  saveSelectMode: 'continue',
  dialogueNode: null,
  dialogueNpcId: null,

  setPhase: (phase) => set({ phase }),

  movePlayer: (direction) => {
    const { player, currentMap } = get()
    const { x, y } = player.position
    const deltas: Record<Direction, Position> = {
      up:    { x: 0,  y: -1 },
      down:  { x: 0,  y:  1 },
      left:  { x: -1, y:  0 },
      right: { x:  1, y:  0 },
    }
    const delta = deltas[direction]
    const nx = x + delta.x
    const ny = y + delta.y

    if (nx < 0 || ny < 0 || nx >= currentMap.width || ny >= currentMap.height) return

    const tileIndex = currentMap.tiles[ny][nx]
    const tile = currentMap.tileSet[tileIndex]
    if (!tile.walkable) return

    // Check for warp
    const warp = currentMap.warps.find(w => w.x === nx && w.y === ny)
    if (warp) {
      get().warpToMap(warp.targetMap, warp.targetX, warp.targetY)
      return
    }

    set(state => ({
      player: { ...state.player, position: { x: nx, y: ny }, direction }
    }))
  },

  setPlayerPosition: (pos) =>
    set(state => ({ player: { ...state.player, position: pos } })),

  addPokemon: (pokemon) =>
    set(state => ({
      player: {
        ...state.player,
        party: state.player.party.length < 6
          ? [...state.player.party, pokemon]
          : state.player.party,
      }
    })),

  removePokemon: (id) =>
    set(state => ({
      player: {
        ...state.player,
        party: state.player.party.filter(p => p.id !== id),
      }
    })),

  updatePokemon: (id, updates) =>
    set(state => ({
      player: {
        ...state.player,
        party: state.player.party.map(p => p.id === id ? { ...p, ...updates } : p),
      }
    })),

  addItem: (itemId, quantity = 1) =>
    set(state => {
      const items = [...state.player.items]
      const existing = items.find(i => i.itemId === itemId)
      if (existing) {
        existing.quantity += quantity
      } else {
        items.push({ itemId, quantity })
      }
      return { player: { ...state.player, items } }
    }),

  removeItem: (itemId, quantity = 1) =>
    set(state => {
      const items: InventoryItem[] = state.player.items
        .map(i => i.itemId === itemId ? { ...i, quantity: i.quantity - quantity } : i)
        .filter(i => i.quantity > 0)
      return { player: { ...state.player, items } }
    }),

  spendMoney: (amount) => {
    const { player } = get()
    if (player.money < amount) return false
    set(state => ({ player: { ...state.player, money: state.player.money - amount } }))
    return true
  },

  earnMoney: (amount) =>
    set(state => ({ player: { ...state.player, money: state.player.money + amount } })),

  warpToMap: (mapId, x, y) => {
    const map = MAP_REGISTRY[mapId]
    if (!map) return
    set(state => ({
      currentMap: map,
      player: { ...state.player, position: { x, y }, currentMap: mapId },
    }))
  },

  updateQuest: (questId, updates) =>
    set(state => ({
      quests: state.quests.map(q => q.id === questId ? { ...q, ...updates } : q),
    })),

  setFlag: (flag, value) =>
    set(state => ({ flags: { ...state.flags, [flag]: value } })),

  startDialogue: (node, npcId) =>
    set({ phase: 'DIALOGUE', dialogueNode: node, dialogueNpcId: npcId ?? null }),

  advanceDialogue: (nextNodeId) => {
    if (!nextNodeId) {
      get().endDialogue()
      return
    }
    // Consumers provide next node from their dialogue data
    set({ dialogueNode: null, dialogueNpcId: null })
  },

  endDialogue: () =>
    set({ phase: 'OVERWORLD', dialogueNode: null, dialogueNpcId: null }),

  newGame: (slot: number) =>
    set({
      phase: 'OVERWORLD',
      player: { ...DEFAULT_PLAYER },
      quests: [],
      flags: {},
      currentMap: townMap,
      saveSlot: slot,
      dialogueNode: null,
      dialogueNpcId: null,
      saveSelectMode: 'continue',
    }),

  loadSave: (slot: number) => {
    const blob = readSlot(slot)
    if (!blob) {
      get().newGame(slot)
      return
    }
    const map = MAP_REGISTRY[blob.player.currentMap] ?? townMap
    set({
      phase: 'OVERWORLD',
      player: blob.player,
      quests: blob.quests,
      flags: blob.flags,
      saveSlot: slot,
      currentMap: map,
      dialogueNode: null,
      dialogueNpcId: null,
      saveSelectMode: 'continue',
    })
  },

  writeSave: () => {
    const { saveSlot, player, quests, flags } = get()
    if (saveSlot === -1) return
    writeSlot(saveSlot, { player, quests, flags })
  },

  setSaveSelectMode: (mode) => set({ saveSelectMode: mode }),
}))
