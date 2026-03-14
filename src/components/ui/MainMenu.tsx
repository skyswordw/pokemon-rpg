import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../../stores/gameStore'
import { useUIStore } from '../../stores/uiStore'
import { audioEngine } from '../../systems/audio'

interface Star {
  x: number
  y: number
  r: number
  opacity: number
  speed: number
}

function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const stars: Star[] = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.8 + 0.2,
      speed: Math.random() * 0.3 + 0.05,
    }))

    let raf: number
    const draw = () => {
      ctx.fillStyle = 'rgba(10, 5, 30, 0.25)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      stars.forEach(s => {
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(200, 220, 255, ${s.opacity})`
        ctx.fill()
        s.y += s.speed
        if (s.y > canvas.height) {
          s.y = 0
          s.x = Math.random() * canvas.width
        }
      })
      raf = requestAnimationFrame(draw)
    }

    ctx.fillStyle = 'rgb(10, 5, 30)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    draw()

    const onResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
}

const MENU_ITEMS = ['NEW GAME', 'CONTINUE', 'SETTINGS'] as const

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.6 } },
}

const itemVariants = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring' as const, stiffness: 200, damping: 20 } },
}

export function MainMenu() {
  const setPhase = useGameStore(s => s.setPhase)
  const setSaveSelectMode = useGameStore(s => s.setSaveSelectMode)
  const openModal = useUIStore(s => s.openModal)

  useEffect(() => {
    audioEngine.playBGM('town')
    return () => audioEngine.stopBGM()
  }, [])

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

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center select-none">
      <StarField />

      {/* Title */}
      <motion.div
        className="relative z-10 mb-16 text-center"
        initial={{ opacity: 0, y: -60, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, type: 'spring', stiffness: 120 }}
      >
        <div
          className="text-7xl font-black tracking-widest uppercase"
          style={{
            fontFamily: "'Press Start 2P', monospace",
            background: 'linear-gradient(180deg, #ffe44d 0%, #ff9800 50%, #e65c00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: 'none',
            filter: 'drop-shadow(0 0 24px rgba(255,180,0,0.7))',
            lineHeight: 1.1,
          }}
        >
          POKE
        </div>
        <div
          className="text-5xl font-black tracking-widest uppercase mt-1"
          style={{
            fontFamily: "'Press Start 2P', monospace",
            background: 'linear-gradient(180deg, #60cfff 0%, #1565c0 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 18px rgba(30,120,255,0.6))',
          }}
        >
          QUEST
        </div>
        <motion.div
          className="text-xs mt-4 text-blue-300 tracking-[0.4em] uppercase"
          style={{ fontFamily: 'monospace' }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          — a pixel RPG adventure —
        </motion.div>
      </motion.div>

      {/* Menu Buttons */}
      <motion.div
        className="relative z-10 flex flex-col gap-4 w-64"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {MENU_ITEMS.map((label) => (
          <motion.button
            key={label}
            variants={itemVariants}
            className="w-full py-3 px-6 text-sm font-bold tracking-widest uppercase text-white border-2 border-yellow-400 rounded"
            style={{
              fontFamily: "'Press Start 2P', monospace",
              fontSize: '0.65rem',
              background: 'rgba(0,0,40,0.7)',
              boxShadow: '0 0 12px rgba(255,200,0,0.2)',
            }}
            whileHover={{
              scale: 1.04,
              backgroundColor: 'rgba(255,200,0,0.15)',
              boxShadow: '0 0 20px rgba(255,200,0,0.5)',
            }}
            whileTap={{ scale: 0.97 }}
            onHoverStart={() => audioEngine.playMenuSelect()}
            onClick={() => handleSelect(label)}
          >
            {label}
          </motion.button>
        ))}
      </motion.div>

      {/* Version tag */}
      <div
        className="absolute bottom-4 right-4 text-xs text-blue-500 z-10"
        style={{ fontFamily: 'monospace', fontSize: '0.6rem' }}
      >
        v0.1.0
      </div>
    </div>
  )
}
