# Save Select Screen Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a 3-slot save selection screen so players can maintain independent game saves, replacing the single auto-persist slot.

**Architecture:** Remove zustand `persist` middleware; introduce `saveManager.ts` for raw localStorage I/O; add `newGame`/`loadSave`/`writeSave` actions to `gameStore`; add `SaveSelectScreen` component rendered on new `SAVE_SELECT` phase.

**Tech Stack:** React 19, TypeScript 5.9, Zustand 5, Framer Motion 12, Tailwind CSS 4, Vite 8, Vitest (added in Task 1)

---

## Chunk 1: Foundation — types, test setup, saveManager

### Task 1: Install Vitest and write saveManager tests

**Files:**
- Modify: `package.json`
- Modify: `vite.config.ts` (or create it)
- Create: `src/systems/save/saveManager.test.ts`

> **Why:** `saveManager.ts` is the only pure-logic module in this feature — ideal for unit testing. Everything else is React UI tested manually in the browser.

- [ ] **Step 1: Install vitest and jsdom**

```bash
npm install --save-dev vitest @vitest/ui jsdom
```

Expected: vitest appears in `devDependencies` in `package.json`.

- [ ] **Step 2: Check if vite.config.ts exists**

```bash
ls src/../vite.config*
```

The file exists. Make two changes to `vite.config.ts`:

1. Change the import from `'vite'` to `'vitest/config'` (a superset that types the `test` block):

```ts
import { defineConfig } from 'vitest/config'
```

2. Add the `test` block inside `defineConfig({...})` alongside `plugins`:

```ts
  test: {
    environment: 'jsdom',
  },
```

Final `vite.config.ts` should look like:

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
  },
})
```

- [ ] **Step 3: Add test script to package.json**

In `package.json`, add to `"scripts"`:
```json
"test": "vitest run"
```

- [ ] **Step 4: Write failing tests for saveManager**

Create `src/systems/save/saveManager.test.ts`:

```ts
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
})

describe('clearLegacy', () => {
  it('removes the old pokemon-rpg-save key', () => {
    localStorage.setItem('pokemon-rpg-save', '{"old":true}')
    clearLegacy()
    expect(localStorage.getItem('pokemon-rpg-save')).toBeNull()
  })

  it('is a no-op when legacy key is absent', () => {
    expect(() => clearLegacy()).not.toThrow()
  })
})
```

- [ ] **Step 5: Run tests — verify they all fail**

```bash
npm test
```

Expected: 6 test failures — `readSlot`, `writeSlot`, `clearLegacy` not defined.

---

### Task 2: Add `SAVE_SELECT` to GamePhase and `playtime` to Player

**Files:**
- Modify: `src/types/game.ts`

- [ ] **Step 1: Add `SAVE_SELECT` to GamePhase**

In `src/types/game.ts` line 2, change:
```ts
export type GamePhase = 'MAIN_MENU' | 'OVERWORLD' | 'BATTLE' | 'DIALOGUE' | 'MENU' | 'CUTSCENE'
```
to:
```ts
export type GamePhase = 'MAIN_MENU' | 'SAVE_SELECT' | 'OVERWORLD' | 'BATTLE' | 'DIALOGUE' | 'MENU' | 'CUTSCENE'
```

- [ ] **Step 2: Add `playtime` to Player**

In `src/types/game.ts`, add `playtime: number` to the `Player` interface after `currentMap`:

```ts
export interface Player {
  id: string
  name: string
  position: Position
  direction: Direction
  party: Pokemon[]
  badges: number[]
  money: number
  items: InventoryItem[]
  currentMap: string
  playtime: number   // seconds of play time
}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npm run build 2>&1 | head -30
```

Expected: TypeScript errors on `DEFAULT_PLAYER` in `gameStore.ts` (missing `playtime`) — that is expected and will be fixed in Task 4.

- [ ] **Step 4: Commit**

```bash
git add src/types/game.ts
git commit -m "feat: add SAVE_SELECT phase and playtime to Player type"
```

---

### Task 3: Implement saveManager

**Files:**
- Create: `src/systems/save/saveManager.ts`

- [ ] **Step 1: Create saveManager.ts**

Create `src/systems/save/saveManager.ts`:

```ts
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
  localStorage.setItem(SLOT_KEY(n), JSON.stringify(blob))
}

export function clearLegacy(): void {
  localStorage.removeItem(LEGACY_KEY)
}
```

- [ ] **Step 2: Run tests — all should pass**

```bash
npm test
```

Expected: 6 tests passing.

- [ ] **Step 3: Commit**

```bash
git add src/systems/save/saveManager.ts src/systems/save/saveManager.test.ts package.json vite.config.ts
git commit -m "feat: add saveManager with read/write/clearLegacy"
```

---

## Chunk 2: Store Refactor

### Task 4: Refactor gameStore — remove persist, add newGame/loadSave/writeSave

**Files:**
- Modify: `src/stores/gameStore.ts`

> **Key changes:**
> 1. Remove `persist` middleware
> 2. Export `MAP_REGISTRY`
> 3. Add `playtime: 0` to `DEFAULT_PLAYER`
> 4. Change `saveSlot` default to `-1`
> 5. Remove `resetGame`, add `newGame(slot)`, `loadSave(slot)`, `writeSave()`

- [ ] **Step 1: Open `src/stores/gameStore.ts` and read it in full**

Confirm current structure before editing.

- [ ] **Step 2: Add saveManager import and export MAP_REGISTRY**

At the top of `src/stores/gameStore.ts`, add the import:
```ts
import { readSlot, writeSlot, clearLegacy } from '../systems/save/saveManager'
```

Change the `MAP_REGISTRY` declaration from:
```ts
const MAP_REGISTRY: Record<string, MapData> = {
```
to:
```ts
export const MAP_REGISTRY: Record<string, MapData> = {
```

- [ ] **Step 3: Add `playtime: 0` to DEFAULT_PLAYER**

In `DEFAULT_PLAYER`, add after `currentMap`:
```ts
  currentMap: 'pallet_town',
  playtime: 0,
```

- [ ] **Step 4: Change saveSlot default to -1**

In the store initial state, change:
```ts
      saveSlot: 0,
```
to:
```ts
      saveSlot: -1,
```

Also update `GameState` in `src/types/game.ts` if `saveSlot` defaults there — but `GameState` is a type interface, no action needed.

- [ ] **Step 5: Remove persist middleware**

The store is currently wrapped with `persist(...)`. Remove the wrapper:

Before:
```ts
export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...
    }),
    {
      name: 'pokemon-rpg-save',
      partialize: (state) => ({ ... }),
    }
  )
)
```

After:
```ts
export const useGameStore = create<GameStore>()(
  (set, get) => ({
    ...
  })
)
```

Remove the `persist` import from `'zustand/middleware'`.

- [ ] **Step 6: Remove resetGame, add newGame**

Remove the `resetGame` action entirely. Add `newGame` in its place:

```ts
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
  }),
```

Also remove `resetGame` from the `GameStoreActions` interface.

Add `newGame` to the `GameStoreActions` interface:
```ts
newGame: (slot: number) => void
```

- [ ] **Step 7: Add loadSave action**

Add to the store (and to `GameStoreActions` interface):

```ts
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
  })
},
```

In `GameStoreActions`:
```ts
loadSave: (slot: number) => void
```

- [ ] **Step 8: Add writeSave action**

Add to the store (and interface):

```ts
writeSave: () => {
  const { saveSlot, player, quests, flags } = get()
  if (saveSlot === -1) return
  writeSlot(saveSlot, { player, quests, flags })
},
```

```ts
writeSave: () => void
```

- [ ] **Step 9: Verify TypeScript compiles**

```bash
npm run build 2>&1 | head -40
```

Expected: Errors about `resetGame` call in `MainMenu.tsx` (will fix in Task 6), but no errors in `gameStore.ts` itself.

- [ ] **Step 10: Commit**

```bash
git add src/stores/gameStore.ts
git commit -m "feat: refactor gameStore — multi-slot save, remove persist"
```

---

## Chunk 3: UI and Integration

### Task 5: Build SaveSelectScreen component

**Files:**
- Create: `src/components/ui/SaveSelectScreen.tsx`
- Modify: `src/components/ui/index.ts`

> This is the slot selection UI. It reads slot data directly via `readSlot` (not through the store) so it can display all slots before any is loaded.

- [ ] **Step 1: Create `src/components/ui/SaveSelectScreen.tsx`**

```tsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { readSlot } from '../../systems/save/saveManager'
import { useGameStore, MAP_REGISTRY } from '../../stores/gameStore'
import { audioEngine } from '../../systems/audio'

interface SaveSelectScreenProps {
  mode: 'new' | 'continue'
}

function formatPlaytime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

function SlotCard({
  slotIndex,
  mode,
  onSelect,
}: {
  slotIndex: number
  mode: 'new' | 'continue'
  onSelect: (slot: number) => void
}) {
  const [confirming, setConfirming] = useState(false)
  const blob = readSlot(slotIndex)
  const isFilled = blob !== null
  const mapName = isFilled
    ? (MAP_REGISTRY[blob.player.currentMap]?.name ?? 'Unknown')
    : null

  const handleClick = () => {
    audioEngine.playMenuSelect()
    if (mode === 'new' && isFilled) {
      setConfirming(true)
    } else {
      onSelect(slotIndex)
    }
  }

  if (confirming) {
    return (
      <motion.div
        className="border-2 border-red-500 rounded-lg p-4 bg-gray-950 text-center"
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
      >
        <p className="text-red-400 text-xs mb-4" style={{ fontFamily: 'monospace' }}>
          Overwrite this save?
        </p>
        <div className="flex gap-4 justify-center">
          <button
            className="px-4 py-2 border border-red-500 text-red-400 text-xs rounded hover:bg-red-500/20"
            style={{ fontFamily: "'Press Start 2P', monospace", fontSize: '0.6rem' }}
            onClick={() => onSelect(slotIndex)}
          >
            YES
          </button>
          <button
            className="px-4 py-2 border border-gray-500 text-gray-400 text-xs rounded hover:bg-gray-500/20"
            style={{ fontFamily: "'Press Start 2P', monospace", fontSize: '0.6rem' }}
            onClick={() => { audioEngine.playMenuSelect(); setConfirming(false) }}
          >
            NO
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.button
      className="w-full border-2 border-yellow-500/60 rounded-lg p-4 text-left bg-gray-950 hover:border-yellow-400 hover:bg-yellow-500/10 transition-colors"
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      onHoverStart={() => audioEngine.playMenuSelect()}
    >
      <div className="flex items-center justify-between mb-1">
        <span
          className="text-yellow-400 text-xs"
          style={{ fontFamily: "'Press Start 2P', monospace", fontSize: '0.55rem' }}
        >
          SLOT {slotIndex + 1}
        </span>
      </div>

      {isFilled ? (
        <div className="text-white font-mono text-xs space-y-1">
          <div className="text-base font-bold text-yellow-200">{blob.player.name}</div>
          <div className="flex gap-4 text-gray-400 text-xs">
            <span>{mapName}</span>
            <span>{blob.player.badges.length} badges</span>
            <span>{formatPlaytime(blob.player.playtime)}</span>
          </div>
        </div>
      ) : (
        <div
          className="text-gray-600 text-xs"
          style={{ fontFamily: "'Press Start 2P', monospace", fontSize: '0.55rem' }}
        >
          --- EMPTY ---
        </div>
      )}
    </motion.button>
  )
}

export function SaveSelectScreen({ mode }: SaveSelectScreenProps) {
  const loadSave = useGameStore(s => s.loadSave)
  const newGame = useGameStore(s => s.newGame)
  const setPhase = useGameStore(s => s.setPhase)

  const handleSelect = (slot: number) => {
    audioEngine.playMenuConfirm()
    const blob = readSlot(slot)
    if (blob && mode === 'continue') {
      loadSave(slot)
    } else {
      newGame(slot)
    }
  }

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center select-none bg-gray-950">
      {/* Title */}
      <motion.div
        className="mb-10 text-center"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div
          className="text-2xl font-black tracking-widest uppercase text-yellow-400"
          style={{ fontFamily: "'Press Start 2P', monospace" }}
        >
          {mode === 'new' ? 'NEW GAME' : 'CONTINUE'}
        </div>
        <div className="text-xs text-gray-500 mt-2 font-mono">
          {mode === 'new' ? 'Choose a save slot' : 'Select your save'}
        </div>
      </motion.div>

      {/* Slot cards */}
      <motion.div
        className="flex flex-col gap-4 w-80"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.1 } },
        }}
      >
        <AnimatePresence>
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, x: -30 },
                visible: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 200, damping: 22 } },
              }}
            >
              <SlotCard slotIndex={i} mode={mode} onSelect={handleSelect} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Back button */}
      <motion.button
        className="mt-8 text-xs text-gray-500 hover:text-yellow-400 transition-colors font-mono"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        onClick={() => { audioEngine.playMenuSelect(); setPhase('MAIN_MENU') }}
      >
        ← BACK
      </motion.button>
    </div>
  )
}
```

- [ ] **Step 2: Export from `src/components/ui/index.ts`**

Add to `src/components/ui/index.ts`:
```ts
export { SaveSelectScreen } from './SaveSelectScreen'
```

- [ ] **Step 3: Verify TypeScript compiles (ignoring MainMenu errors)**

```bash
npm run build 2>&1 | grep -v "MainMenu"
```

Expected: No errors related to `SaveSelectScreen.tsx`.

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/SaveSelectScreen.tsx src/components/ui/index.ts
git commit -m "feat: add SaveSelectScreen component"
```

---

### Task 6: Update MainMenu

**Files:**
- Modify: `src/components/ui/MainMenu.tsx`

> Change "NEW GAME" to go to `SAVE_SELECT` (mode='new'), "CONTINUE" to `SAVE_SELECT` (mode='continue'). Remove `resetGame` call.

- [ ] **Step 1: Read `src/components/ui/MainMenu.tsx`**

Review current state, especially `handleSelect` and `MENU_ITEMS`.

- [ ] **Step 2: Update store imports — remove resetGame**

Change:
```ts
const setPhase = useGameStore(s => s.setPhase)
const resetGame = useGameStore(s => s.resetGame)
```
to:
```ts
const setPhase = useGameStore(s => s.setPhase)
```

- [ ] **Step 3: Update `MENU_ITEMS` to route both game buttons to SAVE_SELECT**

Change:
```ts
const MENU_ITEMS = [
  { label: 'NEW GAME', phase: 'OVERWORLD' as const },
  { label: 'CONTINUE', phase: 'OVERWORLD' as const },
  { label: 'SETTINGS', phase: 'MENU' as const },
] as const
```
to:
```ts
const MENU_ITEMS = [
  { label: 'NEW GAME', mode: 'new' as const },
  { label: 'CONTINUE', mode: 'continue' as const },
  { label: 'SETTINGS', mode: null },
] as const
```

- [ ] **Step 4: Add `saveSelectMode` field and action to `src/stores/gameStore.ts`**

Open `src/stores/gameStore.ts` and make these four additions:

In `GameStoreState` interface, add:
```ts
saveSelectMode: 'new' | 'continue'
```

In the initial state object, add:
```ts
saveSelectMode: 'continue',
```

In `GameStoreActions` interface, add:
```ts
setSaveSelectMode: (mode: 'new' | 'continue') => void
```

In the store body, add:
```ts
setSaveSelectMode: (mode) => set({ saveSelectMode: mode }),
```

- [ ] **Step 5: Update `handleSelect` in `src/components/ui/MainMenu.tsx`**

Add the `setSaveSelectMode` selector at the top of `MainMenu()`:
```ts
const setSaveSelectMode = useGameStore(s => s.setSaveSelectMode)
```

Replace `handleSelect`:
```ts
const handleSelect = (label: string) => {
  audioEngine.playMenuConfirm()
  if (label === 'NEW GAME') {
    setSaveSelectMode('new')
    setPhase('SAVE_SELECT')
  } else if (label === 'CONTINUE') {
    setSaveSelectMode('continue')
    setPhase('SAVE_SELECT')
  } else {
    openModal('settings')
  }
}
```

- [ ] **Step 6: Verify TypeScript compiles**

```bash
npm run build 2>&1 | head -30
```

Expected: No errors (or only errors in `App.tsx` where `SAVE_SELECT` isn't rendered yet).

- [ ] **Step 7: Commit**

```bash
git add src/components/ui/MainMenu.tsx src/stores/gameStore.ts
git commit -m "feat: route MainMenu buttons to SaveSelectScreen"
```

---

### Task 7: Integrate into App.tsx — render SaveSelectScreen, playtime interval, writeSave calls

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Read `src/App.tsx` in full**

Review the current structure to understand all phase renders and event handlers.

- [ ] **Step 2: Add SaveSelectScreen import and call clearLegacy on init**

Add import at top:
```ts
import { SaveSelectScreen } from './components/ui/SaveSelectScreen'
import { clearLegacy } from './systems/save/saveManager'
```

In the root `App()` component, add a one-time init effect:
```ts
useEffect(() => {
  clearLegacy()
}, [])
```

- [ ] **Step 3: Render SaveSelectScreen for SAVE_SELECT phase**

In the root `App()` component, add inside `<AnimatePresence mode="wait">`:

```tsx
{phase === 'SAVE_SELECT' && (
  <motion.div
    key="save-select"
    className="w-full h-screen"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.3 }}
  >
    <SaveSelectScreen mode={saveSelectMode} />
  </motion.div>
)}
```

Add `saveSelectMode` to the destructured store values at the top of `App()`:
```ts
const saveSelectMode = useGameStore(s => s.saveSelectMode)
```

- [ ] **Step 4: Add playtime interval to App.tsx**

In the `App()` component, add a `useEffect` that tracks playtime:

```ts
const writeSave = useGameStore(s => s.writeSave)

useEffect(() => {
  if (phase !== 'OVERWORLD' && phase !== 'BATTLE' && phase !== 'DIALOGUE') return
  const id = setInterval(() => {
    useGameStore.setState(state => ({
      player: { ...state.player, playtime: state.player.playtime + 60 }
    }))
    writeSave()
  }, 60_000)
  return () => clearInterval(id)
}, [phase, writeSave])
```

> This effect re-runs when phase changes. When phase is OVERWORLD, BATTLE, or DIALOGUE it starts the interval. When phase changes to anything else (MAIN_MENU, SAVE_SELECT) the cleanup fires and clears the interval.

- [ ] **Step 5: Add writeSave calls at key moments**

**On return to main menu** — find all `setPhase('MAIN_MENU')` calls in `App.tsx`. Before each one, add `writeSave()`. Example in `handleBattleEnd`:

```ts
const writeSave = useGameStore(s => s.writeSave)  // already added above

const handleBattleEnd = useCallback((result: 'win' | 'lose' | 'escaped' | 'caught') => {
  // ... existing pokemon sync code ...
  writeSave()  // ← add this
  if (result === 'win') audioEngine.playLevelUp()
  setPhase('OVERWORLD')
}, [setPhase, updatePokemon, addPokemon, writeSave])
```

**In dialogue action handler** — inside `useEffect` that handles `dialogue:action`, add `writeSave()` after `give_pokemon` and `give_item` cases:

```ts
case 'give_pokemon': {
  // ... existing code ...
  writeSave()
  break
}
case 'give_item': {
  // ... existing code ...
  writeSave()
  break
}
```

- [ ] **Step 6: Final TypeScript build check**

```bash
npm run build
```

Expected: Clean build with no errors.

- [ ] **Step 7: Manual browser test**

```bash
npm run dev
```

Verify:
1. Opening the app shows main menu (no console errors)
2. Clicking "NEW GAME" → shows SaveSelectScreen with 3 empty slots
3. Clicking Slot 1 → starts game in OVERWORLD as "Red"
4. Returning to main menu, clicking "CONTINUE" → slot 1 shows player name + location
5. Clicking Slot 2 in continue mode → starts fresh game (empty slot = new game)
6. Starting new game on Slot 1 with existing data → shows "Overwrite? YES/NO"

- [ ] **Step 8: Run tests one final time**

```bash
npm test
```

Expected: All 6 tests passing.

- [ ] **Step 9: Final commit**

```bash
git add src/App.tsx
git commit -m "feat: integrate SaveSelectScreen into App — playtime tracking, writeSave events"
```
