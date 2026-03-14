import { useState } from 'react'
import { motion } from 'framer-motion'
import { useUIStore } from '../../stores/uiStore'
import { useGameStore } from '../../stores/gameStore'
import { audioEngine } from '../../systems/audio'

export function SettingsModal() {
  const closeModal = useUIStore(s => s.closeModal)
  const setPhase = useGameStore(s => s.setPhase)
  const [volume, setVolume] = useState(50)
  const [confirmReset, setConfirmReset] = useState(false)

  const handleVolumeChange = (v: number) => {
    setVolume(v)
    audioEngine.setVolume(v / 100)
  }

  const handleReset = () => {
    if (!confirmReset) { setConfirmReset(true); return }
    audioEngine.playMenuSelect()
    useGameStore.setState({ saveSlot: -1 })
    closeModal()
    setPhase('MAIN_MENU')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={e => { if (e.target === e.currentTarget) { audioEngine.playMenuSelect(); closeModal() } }}
    >
      <motion.div
        className="bg-gray-900 border-2 border-yellow-500 rounded-xl w-[360px] flex flex-col overflow-hidden"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        style={{ fontFamily: 'monospace' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-700">
          <span className="text-yellow-400 font-bold text-sm uppercase tracking-widest">SETTINGS</span>
          <button
            className="text-gray-400 hover:text-white text-lg leading-none"
            onClick={() => { audioEngine.playMenuSelect(); closeModal() }}
          >✕</button>
        </div>

        <div className="p-5 flex flex-col gap-6">
          {/* Volume */}
          <div>
            <label className="block text-gray-300 text-xs mb-2 uppercase tracking-widest">
              Volume — {volume}%
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={e => handleVolumeChange(Number(e.target.value))}
              className="w-full accent-yellow-400"
            />
          </div>

          {/* Controls reference */}
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-widest mb-2">Controls</p>
            <div className="grid grid-cols-2 gap-1 text-xs text-gray-300">
              <span className="text-gray-500">Move</span><span>WASD / Arrow keys</span>
              <span className="text-gray-500">Talk / Confirm</span><span>Z / Enter</span>
              <span className="text-gray-500">Menu</span><span>MENU button</span>
            </div>
          </div>

          {/* Reset save */}
          <div className="border-t border-gray-700 pt-4">
            <motion.button
              className={`w-full py-2 rounded text-xs font-bold uppercase tracking-widest transition-colors ${
                confirmReset
                  ? 'bg-red-600 hover:bg-red-500 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              }`}
              whileTap={{ scale: 0.97 }}
              onClick={handleReset}
            >
              {confirmReset ? '⚠ Confirm Reset Save?' : 'Reset Save Data'}
            </motion.button>
            {confirmReset && (
              <p className="text-red-400 text-xs text-center mt-1">Click again to confirm. This cannot be undone.</p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
