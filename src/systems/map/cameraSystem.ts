import type { Position, MapData } from '../../types/game'

export interface Camera {
  x: number
  y: number
  width: number
  height: number
}

export function followPlayer(
  playerPos: Position,
  mapData: MapData,
  viewport: { w: number; h: number },
  tileSize = 32
): Camera {
  const mapPixelW = mapData.width * tileSize
  const mapPixelH = mapData.height * tileSize

  // Center camera on player
  let camX = playerPos.x * tileSize + tileSize / 2 - viewport.w / 2
  let camY = playerPos.y * tileSize + tileSize / 2 - viewport.h / 2

  // Clamp to map bounds
  camX = Math.max(0, Math.min(camX, mapPixelW - viewport.w))
  camY = Math.max(0, Math.min(camY, mapPixelH - viewport.h))

  // If map is smaller than viewport, center it
  if (mapPixelW <= viewport.w) camX = -(viewport.w - mapPixelW) / 2
  if (mapPixelH <= viewport.h) camY = -(viewport.h - mapPixelH) / 2

  return {
    x: camX,
    y: camY,
    width: viewport.w,
    height: viewport.h,
  }
}
