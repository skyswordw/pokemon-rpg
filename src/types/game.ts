// Game phase state machine
export type GamePhase = 'MAIN_MENU' | 'SAVE_SELECT' | 'OVERWORLD' | 'BATTLE' | 'DIALOGUE' | 'MENU' | 'CUTSCENE'

// Pokemon elemental types
export type PokemonType =
  | 'Normal' | 'Fire' | 'Water' | 'Grass' | 'Electric' | 'Ice'
  | 'Fighting' | 'Poison' | 'Ground' | 'Flying' | 'Psychic' | 'Bug'
  | 'Rock' | 'Ghost' | 'Dragon' | 'Dark' | 'Steel' | 'Fairy'

// Move/skill definition
export interface Move {
  id: string
  name: string
  type: PokemonType
  power: number        // 0 = status move
  accuracy: number     // 0-100
  pp: number
  maxPP: number
  category: 'Physical' | 'Special' | 'Status'
  description: string
  effect?: StatusEffect
}

// Status conditions
export type StatusEffect = 'Burn' | 'Freeze' | 'Paralysis' | 'Poison' | 'Sleep' | 'Confusion' | null

// Base species data
export interface PokemonSpecies {
  id: number
  name: string
  types: [PokemonType] | [PokemonType, PokemonType]
  baseStats: Stats
  moves: string[]      // Move IDs available to learn
  catchRate: number
  baseExp: number
  sprite: string       // emoji or URL
  description: string
  evolutionLevel?: number
  evolvesInto?: number
}

// Battle stats
export interface Stats {
  hp: number
  attack: number
  defense: number
  spAttack: number
  spDefense: number
  speed: number
}

// Player-owned Pokemon instance
export interface Pokemon {
  id: string           // unique instance ID (UUID)
  speciesId: number
  name: string         // nickname or species name
  level: number
  exp: number
  currentHP: number
  maxHP: number
  stats: Stats
  moves: Move[]
  status: StatusEffect
  isWild: boolean
}

// Player character data
export interface Player {
  id: string
  name: string
  position: Position
  direction: Direction
  party: Pokemon[]     // max 6
  badges: number[]
  money: number
  items: InventoryItem[]
  currentMap: string
  playtime: number   // seconds of play time
}

// 2D tile position
export interface Position {
  x: number
  y: number
}

// Character facing direction
export type Direction = 'up' | 'down' | 'left' | 'right'

// Item definition
export interface Item {
  id: string
  name: string
  type: 'pokeball' | 'potion' | 'berry' | 'keyitem'
  description: string
  effect: ItemEffect
}

export interface ItemEffect {
  healAmount?: number
  catchMultiplier?: number
}

export interface InventoryItem {
  itemId: string
  quantity: number
}

// Battle state
export interface BattleState {
  phase: BattlePhase
  playerPokemon: Pokemon
  enemyPokemon: Pokemon
  isWild: boolean
  turn: number
  log: string[]
  canEscape: boolean
  selectedMove?: Move
}

export type BattlePhase = 'SELECT' | 'ANIMATION' | 'ENEMY_TURN' | 'RESULT' | 'CAPTURE' | 'END'

// Non-player character
export interface NPC {
  id: string
  name: string
  position: Position
  direction: Direction
  dialogueId: string
  sprite: string
}

// Dialogue tree node
export interface DialogueNode {
  id: string
  speaker: string
  text: string
  next?: string
  choices?: DialogueChoice[]
  condition?: string
  action?: DialogueAction
}

export interface DialogueChoice {
  text: string
  next: string
  condition?: string
}

export interface DialogueAction {
  type: 'give_item' | 'give_pokemon' | 'start_battle' | 'complete_quest' | 'set_flag'
  payload: unknown
}

// Quest system
export interface Quest {
  id: string
  name: string
  description: string
  status: 'inactive' | 'active' | 'completed'
  objectives: QuestObjective[]
  rewards: QuestReward[]
}

export interface QuestObjective {
  id: string
  description: string
  completed: boolean
  type: 'talk' | 'catch' | 'battle' | 'collect'
  target?: string
  count?: number
  current?: number
}

export interface QuestReward {
  type: 'money' | 'item' | 'pokemon' | 'badge'
  id?: string
  amount?: number
}

// Map tile types
export type TileType = 'grass' | 'water' | 'wall' | 'path' | 'tall_grass' | 'door' | 'warp'

export interface Tile {
  type: TileType
  walkable: boolean
  triggersEncounter: boolean
}

export interface MapData {
  id: string
  name: string
  width: number
  height: number
  tiles: number[][]    // 2D array of tile indices into tileSet
  tileSet: Tile[]
  npcs: NPC[]
  warps: Warp[]
  music?: string
}

export interface Warp {
  x: number
  y: number
  targetMap: string
  targetX: number
  targetY: number
}

// Root game state
export interface GameState {
  phase: GamePhase
  player: Player
  battle?: BattleState
  dialogue?: {
    currentNode: DialogueNode
    npcId?: string
  }
  quests: Quest[]
  flags: Record<string, boolean>
  currentMap: MapData
  saveSlot: number
}
