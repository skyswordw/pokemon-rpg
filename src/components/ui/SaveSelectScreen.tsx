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
        {mode === 'new' && isFilled && (
          <span
            className="text-red-400"
            style={{ fontFamily: "'Press Start 2P', monospace", fontSize: '0.45rem' }}
          >
            [OVERWRITE?]
          </span>
        )}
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
