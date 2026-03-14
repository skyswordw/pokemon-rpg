import type { MapData, NPC, Position, Direction, TileType } from '../../types/game'
import type { Camera } from './cameraSystem'

const TILE_COLORS: Record<TileType, string> = {
  grass: '#4CAF50',
  tall_grass: '#2E7D32',
  water: '#2196F3',
  path: '#795548',
  wall: '#607D8B',
  door: '#8D6E63',
  warp: '#9C27B0',
}

const TILE_BORDER: Record<TileType, string> = {
  grass: '#388E3C',
  tall_grass: '#1B5E20',
  water: '#1565C0',
  path: '#4E342E',
  wall: '#455A64',
  door: '#6D4C41',
  warp: '#7B1FA2',
}

export class TileRenderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  readonly tileSize = 32

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Could not get 2D context')
    this.ctx = ctx
  }

  render(mapData: MapData, camera: Camera, animFrame: number): void {
    const { ctx, tileSize } = this
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

    const startCol = Math.floor(camera.x / tileSize)
    const startRow = Math.floor(camera.y / tileSize)
    const endCol = Math.min(startCol + Math.ceil(camera.width / tileSize) + 1, mapData.width)
    const endRow = Math.min(startRow + Math.ceil(camera.height / tileSize) + 1, mapData.height)

    for (let row = startRow; row < endRow; row++) {
      for (let col = startCol; col < endCol; col++) {
        const tileIndex = mapData.tiles[row]?.[col] ?? 0
        const tile = mapData.tileSet[tileIndex]
        if (!tile) continue
        const screenX = col * tileSize - camera.x
        const screenY = row * tileSize - camera.y
        this.renderTile(tile.type, screenX, screenY, animFrame)
      }
    }
  }

  renderTile(tileType: TileType, x: number, y: number, animFrame = 0): void {
    const { ctx, tileSize } = this

    switch (tileType) {
      case 'water':
        this.renderWaterTile(x, y, animFrame)
        break
      case 'tall_grass':
        this.renderTallGrassTile(x, y, animFrame)
        break
      case 'wall':
        this.renderWallTile(x, y)
        break
      default:
        ctx.fillStyle = TILE_COLORS[tileType]
        ctx.fillRect(x, y, tileSize, tileSize)
        ctx.strokeStyle = TILE_BORDER[tileType]
        ctx.lineWidth = 0.5
        ctx.strokeRect(x, y, tileSize, tileSize)
    }
  }

  private renderWaterTile(x: number, y: number, animFrame: number): void {
    const { ctx, tileSize } = this
    const gradient = ctx.createLinearGradient(x, y, x, y + tileSize)
    gradient.addColorStop(0, '#42A5F5')
    gradient.addColorStop(1, '#1565C0')
    ctx.fillStyle = gradient
    ctx.fillRect(x, y, tileSize, tileSize)

    // Ripple effect
    const phase = (animFrame * 0.1) % (Math.PI * 2)
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'
    ctx.lineWidth = 1.5
    for (let i = 0; i < 2; i++) {
      const waveY = y + 8 + i * 12 + Math.sin(phase + i * Math.PI) * 2
      ctx.beginPath()
      ctx.moveTo(x + 4, waveY)
      ctx.bezierCurveTo(x + 10, waveY - 3, x + 22, waveY + 3, x + tileSize - 4, waveY)
      ctx.stroke()
    }
  }

  private renderTallGrassTile(x: number, y: number, animFrame: number): void {
    const { ctx, tileSize } = this
    ctx.fillStyle = '#2E7D32'
    ctx.fillRect(x, y, tileSize, tileSize)

    const sway = Math.sin(animFrame * 0.08) * 1.5
    ctx.strokeStyle = '#1B5E20'
    ctx.lineWidth = 1.5
    const blades = [6, 14, 22, 28]
    for (const bx of blades) {
      ctx.beginPath()
      ctx.moveTo(x + bx, y + tileSize)
      ctx.quadraticCurveTo(x + bx + sway, y + tileSize / 2, x + bx + sway * 1.5, y + 6)
      ctx.stroke()
    }
    ctx.strokeStyle = '#4CAF50'
    ctx.lineWidth = 1
    const blades2 = [10, 18, 26]
    for (const bx of blades2) {
      ctx.beginPath()
      ctx.moveTo(x + bx, y + tileSize)
      ctx.quadraticCurveTo(x + bx - sway, y + tileSize / 2, x + bx - sway * 1.5, y + 8)
      ctx.stroke()
    }
  }

  private renderWallTile(x: number, y: number): void {
    const { ctx, tileSize } = this
    ctx.fillStyle = '#607D8B'
    ctx.fillRect(x, y, tileSize, tileSize)

    // Brick pattern
    ctx.fillStyle = '#546E7A'
    const brickH = 8
    const rows = tileSize / brickH
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : 8
      for (let c = -offset; c < tileSize; c += 16) {
        ctx.fillRect(x + c + 1, y + r * brickH + 1, 14, brickH - 2)
      }
    }

    ctx.strokeStyle = '#455A64'
    ctx.lineWidth = 0.5
    ctx.strokeRect(x, y, tileSize, tileSize)
  }

  renderNPCs(npcs: NPC[], camera: Camera): void {
    const { ctx, tileSize } = this
    for (const npc of npcs) {
      const screenX = npc.position.x * tileSize - camera.x
      const screenY = npc.position.y * tileSize - camera.y
      if (
        screenX + tileSize < 0 || screenX > this.canvas.width ||
        screenY + tileSize < 0 || screenY > this.canvas.height
      ) continue

      // NPC body (simple pixel-art style)
      ctx.fillStyle = '#FF9800'
      ctx.fillRect(screenX + 8, screenY + 4, 16, 14) // head
      ctx.fillStyle = '#1976D2'
      ctx.fillRect(screenX + 8, screenY + 18, 16, 10) // body

      // Direction indicator
      ctx.fillStyle = '#FFF9C4'
      this.renderFaceDirection(screenX, screenY, npc.direction)

      // Name label background
      ctx.fillStyle = 'rgba(0,0,0,0.55)'
      ctx.roundRect(screenX + 2, screenY - 14, 28, 12, 3)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '8px monospace'
      ctx.textAlign = 'center'
      ctx.fillText(npc.name.slice(0, 5), screenX + 16, screenY - 5)
    }
  }

  renderPlayer(position: Position, direction: Direction, frame: number, camera: Camera): void {
    const { ctx, tileSize } = this
    const screenX = position.x * tileSize - camera.x
    const screenY = position.y * tileSize - camera.y

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)'
    ctx.ellipse(screenX + 16, screenY + 30, 10, 4, 0, 0, Math.PI * 2)
    ctx.fill()

    // Walk cycle: bob offset
    const bobY = frame % 2 === 1 ? -1 : 0

    // Body
    ctx.fillStyle = '#E53935' // red jacket
    ctx.fillRect(screenX + 8, screenY + 16 + bobY, 16, 12)

    // Legs
    const legOffset = frame % 2 === 0 ? 2 : -2
    ctx.fillStyle = '#1A237E'
    ctx.fillRect(screenX + 8, screenY + 22 + bobY, 6, 8 + legOffset)
    ctx.fillRect(screenX + 18, screenY + 22 + bobY, 6, 8 - legOffset)

    // Head
    ctx.fillStyle = '#FFCCBC'
    ctx.fillRect(screenX + 9, screenY + 4 + bobY, 14, 13)

    // Hat
    ctx.fillStyle = '#E53935'
    ctx.fillRect(screenX + 7, screenY + 2 + bobY, 18, 5)
    ctx.fillStyle = '#C62828'
    ctx.fillRect(screenX + 7, screenY + 7 + bobY, 18, 2)

    // Eyes / face detail
    this.renderFaceDirection(screenX, screenY + bobY, direction)
  }

  private renderFaceDirection(x: number, y: number, direction: Direction): void {
    const { ctx } = this
    ctx.fillStyle = '#212121'
    switch (direction) {
      case 'down':
        ctx.fillRect(x + 11, y + 11, 3, 3)
        ctx.fillRect(x + 18, y + 11, 3, 3)
        break
      case 'up':
        // back of head, no eyes visible
        break
      case 'left':
        ctx.fillRect(x + 10, y + 11, 3, 3)
        break
      case 'right':
        ctx.fillRect(x + 19, y + 11, 3, 3)
        break
    }
  }
}
