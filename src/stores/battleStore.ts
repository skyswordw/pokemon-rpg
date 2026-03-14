import { create } from 'zustand'
import type { BattleState, BattlePhase, Pokemon, Move } from '../types'

interface BattleStoreState {
  battle: BattleState | null
}

interface BattleStoreActions {
  startBattle: (playerPokemon: Pokemon, enemyPokemon: Pokemon, isWild: boolean) => void
  selectMove: (move: Move) => void
  setBattlePhase: (phase: BattlePhase) => void
  appendLog: (message: string) => void
  updatePlayerPokemon: (updates: Partial<Pokemon>) => void
  updateEnemyPokemon: (updates: Partial<Pokemon>) => void
  endBattle: () => void
}

type BattleStore = BattleStoreState & BattleStoreActions

export const useBattleStore = create<BattleStore>()((set) => ({
  battle: null,

  startBattle: (playerPokemon, enemyPokemon, isWild) =>
    set({
      battle: {
        phase: 'SELECT',
        playerPokemon,
        enemyPokemon,
        isWild,
        turn: 1,
        log: [`A wild ${enemyPokemon.name} appeared!`],
        canEscape: isWild,
        selectedMove: undefined,
      }
    }),

  selectMove: (move) =>
    set(state => ({
      battle: state.battle ? { ...state.battle, selectedMove: move, phase: 'ANIMATION' } : null
    })),

  setBattlePhase: (phase) =>
    set(state => ({
      battle: state.battle ? { ...state.battle, phase } : null
    })),

  appendLog: (message) =>
    set(state => ({
      battle: state.battle
        ? { ...state.battle, log: [...state.battle.log, message] }
        : null
    })),

  updatePlayerPokemon: (updates) =>
    set(state => ({
      battle: state.battle
        ? { ...state.battle, playerPokemon: { ...state.battle.playerPokemon, ...updates } }
        : null
    })),

  updateEnemyPokemon: (updates) =>
    set(state => ({
      battle: state.battle
        ? { ...state.battle, enemyPokemon: { ...state.battle.enemyPokemon, ...updates } }
        : null
    })),

  endBattle: () => set({ battle: null }),
}))
