# Save Select Screen Design

**Date:** 2026-03-14
**Feature:** Save slot selection (user "login" flow)
**Status:** Approved

---

## Overview

Add a save slot selection screen that appears between the main menu and the game. Players can choose from 3 independent save slots, each showing their progress. This replaces the current direct "NEW GAME / CONTINUE" flow with a proper slot-based system.

---

## Architecture

### New Game Phase

Add `SAVE_SELECT` to `GamePhase`:

```
MAIN_MENU → SAVE_SELECT → OVERWORLD / BATTLE / ...
```

### Save Slot Storage

3 slots stored independently in localStorage:

- `pokemon-rpg-save-0`
- `pokemon-rpg-save-1`
- `pokemon-rpg-save-2`

The **existing zustand `persist` middleware is removed** from `gameStore`. All save/load operations go through a new `saveManager.ts` utility.

On every app init, `saveManager.clearLegacy()` is called unconditionally — it removes the old `pokemon-rpg-save` key if present (safe no-op if already absent).

### Serialized Blob Format

```ts
type SaveBlob = {
  player: Player   // includes playtime
  quests: Quest[]
  flags: Record<string, boolean>
}
```

`saveSlot` and `battle` are **never** stored in the blob. The slot index is encoded in the localStorage key.

### `saveSlot` Sentinel Value

`saveSlot` holds `-1` while no slot is active (during `MAIN_MENU` and `SAVE_SELECT` phases). It is set to `0`, `1`, or `2` only by `newGame(slot)` or `loadSave(slot)`.

`writeSave()` is a **no-op** when `saveSlot === -1`.

### Responsibility Boundary

- `saveManager.ts` — pure I/O: `readSlot(n): SaveBlob | null`, `writeSlot(n, blob)`, `clearLegacy()`
- `gameStore` actions — call `saveManager`, reconstruct derived state, call `set()`
- `MAP_REGISTRY` stays in `gameStore.ts`; `saveManager.ts` does **not** import it
- `SaveSelectScreen` resolves map display names via `MAP_REGISTRY[id]?.name`, so `MAP_REGISTRY` must be exported from `gameStore.ts` (or extracted to `src/data/maps/index.ts`). A separate `MAP_DISPLAY_NAMES` constant is **not** created — `MAP_REGISTRY[id].name` is the single source of truth.

---

## Data Model Changes

**`GamePhase`** — add `'SAVE_SELECT'`

**`Player`** — add `playtime: number` (seconds, defaults to `0`)

**`GameStoreState`** — `saveSlot` default changes from `0` to `-1`

> Note: The store uses flat fields `dialogueNode` / `dialogueNpcId`. The `GameState` interface in `types/game.ts` has a different (nested) dialogue shape — this pre-existing inconsistency is **left as-is** and out of scope for this feature. All store actions in this spec reference the flat store fields.

**`resetGame()` is removed** and replaced by `newGame(slot)`. Any existing call sites of `resetGame()` (currently only in `MainMenu.tsx`) are updated to call `newGame(slot)` instead.

**`GameStore` actions added:**

### `newGame(slot: number)`
Single atomic `set()` call. Resets all store fields to their initial defaults, then overrides:
- `saveSlot = slot`
- `phase = 'OVERWORLD'`
- `currentMap = townMap`
- `player = { ...DEFAULT_PLAYER, playtime: 0 }`
- `quests = []`, `flags = {}`
- `dialogueNode = null`, `dialogueNpcId = null`
- `battle = undefined`

Does **not** call `writeSave()` — the new game data is written to localStorage only on the first natural save event (playtime interval, battle end, item gain, or return to menu).

### `loadSave(slot: number)`
Single atomic `set()` call:
1. Calls `saveManager.readSlot(slot)` — if null (empty or corrupt data), delegates to `newGame(slot)` and returns. This is intentional: corrupt data is left in localStorage until the next `writeSave()` overwrites it.
2. Restores `player`, `quests`, `flags`
3. Sets `saveSlot = slot`
4. Reconstructs `currentMap` from `MAP_REGISTRY[player.currentMap]`, falls back to `townMap`
5. Resets `dialogueNode = null`, `dialogueNpcId = null`, `battle = undefined`, `phase = 'OVERWORLD'`

### `writeSave()`
No-op if `saveSlot === -1`. Otherwise calls `saveManager.writeSlot(saveSlot, { player, quests, flags })`.

---

## Components

### `SaveSelectScreen` (new)

Props: `mode: 'new' | 'continue'`

Visual style: starfield background, Press Start 2P font, yellow borders (matches main menu).

Displays 3 save slot cards vertically. `SaveSelectScreen` reads each slot via `saveManager.readSlot(N)` directly (does not go through the store). Map names resolved via `MAP_REGISTRY[player.currentMap]?.name ?? 'Unknown'`.

**Slot card — empty slot (`readSlot(N)` returns null):**
- Shows `--- EMPTY ---`, no sub-fields

**Slot card — filled slot:**
- Player name
- Map display name (`MAP_REGISTRY[player.currentMap]?.name ?? 'Unknown'`)
- `player.badges.length` badges
- Playtime: `MM:SS` if under 1 hour, `H:MM:SS` if 1 hour or more. `playtime: 0` shows `00:00`.

**Entry point: CONTINUE (`mode='continue'`)**
- Filled slot → `loadSave(N)` → `phase = 'OVERWORLD'`
- Empty slot → `newGame(N)` → `phase = 'OVERWORLD'` *(intentional; no confirmation)*

**Entry point: NEW GAME (`mode='new'`)**
- Empty slot → `newGame(N)` → `phase = 'OVERWORLD'`
- Filled slot → disabled; shows `[OVERWRITE?]`; click reveals inline confirm: "Overwrite? YES / NO"
  - YES → `newGame(N)` → `phase = 'OVERWORLD'`
  - NO → card reverts

**Back / ESC:** `phase = 'MAIN_MENU'`

---

## Flow

```
Main Menu
  ├── NEW GAME  → SAVE_SELECT (mode='new')
  ├── CONTINUE  → SAVE_SELECT (mode='continue')
  └── SETTINGS  → settings modal (unchanged)

SAVE_SELECT (mode='continue')
  ├── Filled slot  → loadSave(N) → OVERWORLD
  ├── Empty slot   → newGame(N)  → OVERWORLD
  └── Back         → MAIN_MENU

SAVE_SELECT (mode='new')
  ├── Empty slot   → newGame(N) → OVERWORLD
  ├── Filled slot  → confirm → newGame(N) → OVERWORLD (or cancel)
  └── Back         → MAIN_MENU
```

Phases `DIALOGUE`, `MENU`, `CUTSCENE` are internal sub-states during gameplay and do not require additional `writeSave()` calls beyond what is specified below.

---

## Playtime Tracking

- `playtime` on `Player`, defaults to `0`
- A single `useEffect` in `App.tsx` with dependency array `[phase]`. When `phase` changes to `OVERWORLD` or `BATTLE`, the effect starts a 60-second `setInterval` that reads the current `playtime` from the store, increments it by 60, and calls `writeSave()`. The effect returns `clearInterval` as cleanup — so whenever `phase` changes away from those values, the interval is torn down.
- `writeSave()` is also called:
  - At call sites in `App.tsx` that transition to `MAIN_MENU`
  - Inside `handleBattleEnd` after syncing pokemon state
  - Inside dialogue action handlers after `give_pokemon` / `give_item`

---

## Error Handling

- Corrupt slot blob → `readSlot` returns null → `loadSave` delegates to `newGame(slot)` (intentional, silent)
- Unknown map ID → fall back to `townMap`
- `writeSave()` when `saveSlot === -1` → no-op

---

## Files Changed

| File | Change |
|------|--------|
| `src/types/game.ts` | Add `SAVE_SELECT` to `GamePhase`; add `playtime: number` to `Player` |
| `src/stores/gameStore.ts` | Remove `persist`; `saveSlot` default → `-1`; remove `resetGame`; add `newGame`, `loadSave`, `writeSave`; export `MAP_REGISTRY` |
| `src/systems/save/saveManager.ts` | **New** — `readSlot`, `writeSlot`, `clearLegacy` |
| `src/components/ui/SaveSelectScreen.tsx` | **New** — slot UI with `mode` prop |
| `src/components/ui/MainMenu.tsx` | Route buttons to `SAVE_SELECT` with correct mode; remove `resetGame` call |
| `src/App.tsx` | Render `SaveSelectScreen`; call `clearLegacy()` on init; playtime `useEffect([phase])`; `writeSave()` at transition/event sites |

---

## Out of Scope

- Delete save slot UI
- Backend / account system
- Network requests
- More than 3 slots
- Migration of legacy save data into a new slot
