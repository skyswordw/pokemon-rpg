import { describe, it, expect, beforeEach } from 'vitest'
import { readSlot, writeSlot, clearLegacy } from './saveManager'
import type { SaveBlob } from './saveManager'

const MOCK_BLOB: SaveBlob = {
  player: {
    id: 'p1', name: 'Red', position: { x: 9, y: 6 },
    direction: 'down', party: [], badges: [], money: 3000,
    items: [], currentMap: 'pallet_town', playtime: 120,
  },
  quests: [],
  flags: {},
}

beforeEach(() => {
  localStorage.clear()
})

describe('readSlot', () => {
  it('returns null for an empty slot', () => {
    expect(readSlot(0)).toBeNull()
  })

  it('returns null for a corrupt slot', () => {
    localStorage.setItem('pokemon-rpg-save-0', 'not-json{{{')
    expect(readSlot(0)).toBeNull()
  })

  it('returns the blob for a valid slot', () => {
    writeSlot(0, MOCK_BLOB)
    expect(readSlot(0)).toEqual(MOCK_BLOB)
  })
})

describe('writeSlot', () => {
  it('writes blob to correct key', () => {
    writeSlot(2, MOCK_BLOB)
    const raw = localStorage.getItem('pokemon-rpg-save-2')
    expect(raw).not.toBeNull()
    expect(JSON.parse(raw!)).toEqual(MOCK_BLOB)
  })

  it('overwrites existing data in a slot', () => {
    writeSlot(0, MOCK_BLOB)
    const updated: SaveBlob = { ...MOCK_BLOB, player: { ...MOCK_BLOB.player, name: 'Blue' } }
    writeSlot(0, updated)
    expect(readSlot(0)?.player.name).toBe('Blue')
  })
})

describe('clearLegacy', () => {
  it('removes the old pokemon-rpg-save key', () => {
    localStorage.setItem('pokemon-rpg-save', '{"old":true}')
    clearLegacy()
    expect(localStorage.getItem('pokemon-rpg-save')).toBeNull()
  })

  it('is a no-op when legacy key is absent', () => {
    expect(() => clearLegacy()).not.toThrow()
    expect(localStorage.length).toBe(0)
  })
})
