import { useRef, useEffect, useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { MapData, Player, NPC } from '../../types/game'
import { TileRenderer } from '../../systems/map/tileRenderer'
import { MovementController } from '../../systems/map/movementController'
import { followPlayer } from '../../systems/map/cameraSystem'

const DIR_DELTA: Record<string, { x: number; y: number }> = {
  up:    { x: 0,  y: -1 },
  down:  { x: 0,  y:  1 },
  left:  { x: -1, y:  0 },
  right: { x:  1, y:  0 },
}

interface MapCanvasProps {
  mapData: MapData
  player: Player
  onEncounter: () => void
  onWarp: (targetMap: string, targetX: number, targetY: number) => void
  onNPCInteract?: (npc: NPC) => void
  paused?: boolean
  width?: number
  height?: number
}

const WALK_FRAME_MS = 200
const VIEWPORT = { w: 480, h: 352 }
const INTERACT_KEYS = new Set(['z', 'Z', 'Enter', ' '])

export function MapCanvas({
  mapData,
  player,
  onEncounter,
  onWarp,
  onNPCInteract,
  paused = false,
  width = VIEWPORT.w,
  height = VIEWPORT.h,
}: MapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<TileRenderer | null>(null)
  const controllerRef = useRef<MovementController | null>(null)
  const keysRef = useRef<Set<string>>(new Set())
  const animFrameRef = useRef(0)
  const walkFrameRef = useRef(0)
  const lastWalkRef = useRef(0)
  const rafRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)
  const mapKeyRef = useRef(mapData.id)
  const interactFiredRef = useRef(false)

  const [mapLabel, setMapLabel] = useState<string | null>(mapData.name)
  const [transitioning, setTransitioning] = useState(false)

  // Show map name banner for 2.5s on mount / map change
  useEffect(() => {
    setMapLabel(mapData.name)
    const t = setTimeout(() => setMapLabel(null), 2500)
    return () => clearTimeout(t)
  }, [mapData.id])

  // Init renderer and controller once canvas is mounted, or when map changes
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    rendererRef.current = new TileRenderer(canvas)
    controllerRef.current = new MovementController(player.position, player.direction)
    mapKeyRef.current = mapData.id
  }, [mapData.id]) // re-init on map change

  // Keyboard listeners
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)) {
        e.preventDefault()
      }
      keysRef.current.add(e.key)
    }
    const onUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key)
    }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
    }
  }, [])

  // Game loop
  const gameLoop = useCallback((timestamp: number) => {
    const delta = lastTimeRef.current ? timestamp - lastTimeRef.current : 16
    lastTimeRef.current = timestamp

    const renderer = rendererRef.current
    const controller = controllerRef.current
    if (!renderer || !controller) {
      rafRef.current = requestAnimationFrame(gameLoop)
      return
    }

    // Walk frame animation
    if (timestamp - lastWalkRef.current > WALK_FRAME_MS) {
      walkFrameRef.current = (walkFrameRef.current + 1) % 4
      lastWalkRef.current = timestamp
    }

    animFrameRef.current += 1

    // NPC interaction detection (Z / Enter / Space = just-pressed)
    const interactPressed = [...keysRef.current].some(k => INTERACT_KEYS.has(k))
    if (interactPressed && !interactFiredRef.current && !paused && onNPCInteract) {
      interactFiredRef.current = true
      const pos = controller.getPosition()
      const dir = controller.getDirection()
      const delta2 = DIR_DELTA[dir] ?? { x: 0, y: 1 }
      const checkX = pos.x + delta2.x
      const checkY = pos.y + delta2.y
      const npc = mapData.npcs.find(n => n.position.x === checkX && n.position.y === checkY)
      if (npc) onNPCInteract(npc)
    }
    if (!interactPressed) interactFiredRef.current = false

    // Movement (skip when paused)
    if (!transitioning && !paused) {
      const { moved, encounter, warp } = controller.update(keysRef.current, mapData, delta)

      if (moved && encounter) {
        onEncounter()
      } else if (warp && !transitioning) {
        setTransitioning(true)
        setTimeout(() => {
          onWarp(warp.targetMap, warp.targetX, warp.targetY)
          setTransitioning(false)
        }, 350)
      }
    }

    // Render
    const pos = controller.getPosition()
    const dir = controller.getDirection()
    const camera = followPlayer(pos, mapData, { w: width, h: height })

    renderer.render(mapData, camera, animFrameRef.current)
    renderer.renderNPCs(mapData.npcs, camera)
    renderer.renderPlayer(pos, dir, walkFrameRef.current, camera)

    rafRef.current = requestAnimationFrame(gameLoop)
  }, [mapData, width, height, onEncounter, onWarp, onNPCInteract, paused, transitioning])

  useEffect(() => {
    rafRef.current = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [gameLoop])

  return (
    <div style={{ position: 'relative', width, height, overflow: 'hidden', background: '#000' }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ display: 'block', imageRendering: 'pixelated' }}
      />

      {/* Warp fade overlay */}
      <AnimatePresence>
        {transitioning && (
          <motion.div
            key="warp-fade"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'absolute',
              inset: 0,
              background: '#000',
              pointerEvents: 'none',
            }}
          />
        )}
      </AnimatePresence>

      {/* Map name banner */}
      <AnimatePresence>
        {mapLabel && (
          <motion.div
            key="map-label"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            style={{
              position: 'absolute',
              bottom: 16,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(0,0,0,0.7)',
              color: '#fff',
              fontFamily: 'monospace',
              fontSize: 14,
              padding: '4px 16px',
              borderRadius: 4,
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {mapLabel}
          </motion.div>
        )}
      </AnimatePresence>

      {/* NPC name tooltips rendered via CSS overlay (supplemental to canvas) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          fontFamily: 'monospace',
          fontSize: 10,
          color: '#fff',
        }}
      />
    </div>
  )
}

export default MapCanvas
