import type { Direction, MapData, Position, Warp } from '../../types/game'

const DIR_DELTA: Record<Direction, Position> = {
  up:    { x: 0,  y: -1 },
  down:  { x: 0,  y: 1  },
  left:  { x: -1, y: 0  },
  right: { x: 1,  y: 0  },
}

const KEY_TO_DIR: Record<string, Direction> = {
  ArrowUp:    'up',
  ArrowDown:  'down',
  ArrowLeft:  'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
  W: 'up',
  S: 'down',
  A: 'left',
  D: 'right',
}

// Probability of wild encounter per step in tall grass (0-1)
const ENCOUNTER_RATE = 0.1

export class MovementController {
  private position: Position
  private direction: Direction
  private stepCooldown = 0
  private readonly stepInterval = 180 // ms between moves

  constructor(initialPos: Position, initialDir: Direction = 'down') {
    this.position = { ...initialPos }
    this.direction = initialDir
  }

  getPosition(): Position { return { ...this.position } }
  getDirection(): Direction { return this.direction }

  handleInput(keys: Set<string>): Direction | null {
    for (const key of keys) {
      const dir = KEY_TO_DIR[key]
      if (dir) return dir
    }
    return null
  }

  /**
   * Call each frame with delta time. Returns the direction moved (or null) and
   * whether a wild encounter should trigger.
   */
  update(
    keys: Set<string>,
    mapData: MapData,
    delta: number
  ): { moved: boolean; direction: Direction; encounter: boolean; warp: Warp | null } {
    this.stepCooldown = Math.max(0, this.stepCooldown - delta)

    const dir = this.handleInput(keys)
    let moved = false
    let encounter = false
    let warp: Warp | null = null

    if (dir) {
      this.direction = dir
      if (this.stepCooldown === 0) {
        moved = this.tryMove(dir, mapData)
        if (moved) {
          this.stepCooldown = this.stepInterval
          encounter = this.checkEncounter(this.position.x, this.position.y, mapData)
          warp = this.checkWarp(this.position.x, this.position.y, mapData)
        }
      }
    }

    return { moved, direction: this.direction, encounter, warp }
  }

  tryMove(direction: Direction, mapData: MapData): boolean {
    const delta = DIR_DELTA[direction]
    const nx = this.position.x + delta.x
    const ny = this.position.y + delta.y

    if (this.checkCollision(nx, ny, mapData)) return false

    this.position = { x: nx, y: ny }
    return true
  }

  checkCollision(x: number, y: number, mapData: MapData): boolean {
    if (x < 0 || y < 0 || x >= mapData.width || y >= mapData.height) return true
    const tileIndex = mapData.tiles[y]?.[x]
    if (tileIndex === undefined) return true
    const tile = mapData.tileSet[tileIndex]
    if (!tile) return true
    return !tile.walkable
  }

  checkWarp(x: number, y: number, mapData: MapData): Warp | null {
    return mapData.warps.find(w => w.x === x && w.y === y) ?? null
  }

  checkEncounter(x: number, y: number, mapData: MapData): boolean {
    const tileIndex = mapData.tiles[y]?.[x]
    if (tileIndex === undefined) return false
    const tile = mapData.tileSet[tileIndex]
    if (!tile?.triggersEncounter) return false
    return Math.random() < ENCOUNTER_RATE
  }

  teleport(pos: Position, dir?: Direction): void {
    this.position = { ...pos }
    if (dir) this.direction = dir
    this.stepCooldown = 0
  }
}
