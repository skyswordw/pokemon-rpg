import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBattleStore } from '../../stores/battleStore'
import { useGameStore } from '../../stores/gameStore'
import { useUIStore } from '../../stores/uiStore'
import { audioEngine } from '../../systems/audio'
import type { Move, PokemonType } from '../../types'

// Pokemon type badge colors
const TYPE_COLORS: Record<PokemonType, string> = {
  Normal:   '#A8A878', Fire:     '#F08030', Water:    '#6890F0',
  Grass:    '#78C850', Electric: '#F8D030', Ice:      '#98D8D8',
  Fighting: '#C03028', Poison:   '#A040A0', Ground:   '#E0C068',
  Flying:   '#A890F0', Psychic:  '#F85888', Bug:      '#A8B820',
  Rock:     '#B8A038', Ghost:    '#705898', Dragon:   '#7038F8',
  Dark:     '#705848', Steel:    '#B8B8D0', Fairy:    '#EE99AC',
}

function HPBar({ current, max, label }: { current: number; max: number; label: string }) {
  const pct = max > 0 ? Math.max(0, current / max) : 0
  const barColor = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#facc15' : '#ef4444'

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs mb-1" style={{ fontFamily: 'monospace' }}>
        <span className="text-gray-300">{label}</span>
        <span style={{ color: barColor }}>{current}/{max}</span>
      </div>
      <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-600">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: barColor }}
          initial={false}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

function EXPBar({ exp, level }: { exp: number; level: number }) {
  const expToNext = level * level * 10
  const pct = Math.min(1, exp / expToNext)

  return (
    <div className="w-full mt-1">
      <div className="flex justify-between text-xs mb-0.5" style={{ fontFamily: 'monospace' }}>
        <span className="text-blue-400 text-xs">EXP</span>
        <span className="text-gray-400 text-xs">{exp}/{expToNext}</span>
      </div>
      <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
        <motion.div
          className="h-full rounded-full bg-blue-500"
          initial={false}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

function MoveButton({ move, onSelect }: { move: Move; onSelect: (move: Move) => void }) {
  const typeColor = TYPE_COLORS[move.type] ?? '#A8A878'
  const depleted = move.pp === 0

  return (
    <motion.button
      className="flex flex-col items-start p-2 rounded border text-left transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      style={{
        borderColor: typeColor + '80',
        background: `linear-gradient(135deg, rgba(0,0,0,0.7), ${typeColor}22)`,
        fontFamily: 'monospace',
      }}
      whileHover={!depleted ? { scale: 1.02, borderColor: typeColor } : {}}
      whileTap={!depleted ? { scale: 0.97 } : {}}
      disabled={depleted}
      onClick={() => {
        audioEngine.playBattleMove(move.category)
        onSelect(move)
      }}
      onHoverStart={() => !depleted && audioEngine.playMenuSelect()}
    >
      <span className="text-white font-bold text-xs uppercase tracking-wide truncate w-full">
        {move.name}
      </span>
      <div className="flex items-center gap-2 mt-1">
        <span
          className="text-xs px-1.5 py-0.5 rounded font-bold"
          style={{ backgroundColor: typeColor, color: '#fff', fontSize: '0.6rem' }}
        >
          {move.type}
        </span>
        <span className="text-gray-400 text-xs">PP {move.pp}/{move.maxPP}</span>
      </div>
    </motion.button>
  )
}

type ActionMode = 'main' | 'moves'

const ACTION_BTNS = [
  { label: 'FIGHT', icon: '⚔️', mode: 'moves' as const },
  { label: 'BAG',   icon: '🎒', mode: null },
  { label: 'PARTY', icon: '💊', mode: null },
  { label: 'RUN',   icon: '💨', mode: null },
]

export function BattleUI() {
  const battle = useBattleStore(s => s.battle)
  const selectMove = useBattleStore(s => s.selectMove)
  const setPhase = useGameStore(s => s.setPhase)
  const openModal = useUIStore(s => s.openModal)

  const [mode, setMode] = useState<ActionMode>('main')
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMode('main')
  }, [battle?.phase])

  // Auto-scroll battle log
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [battle?.log])

  if (!battle) return null

  const { playerPokemon, enemyPokemon, log, phase, canEscape } = battle

  const handleAction = (label: string, targetMode: ActionMode | null) => {
    audioEngine.playMenuSelect()
    if (targetMode === 'moves') {
      setMode('moves')
    } else if (label === 'RUN') {
      if (canEscape) {
        audioEngine.playMenuConfirm()
        setPhase('OVERWORLD')
      }
    } else if (label === 'BAG') {
      openModal('bag')
    } else if (label === 'PARTY') {
      openModal('party')
    }
  }

  const latestLog = log[log.length - 1] ?? ''

  return (
    <div className="absolute inset-0 flex flex-col justify-end pointer-events-none z-30">
      {/* Enemy Pokemon */}
      <div className="absolute top-6 left-6 pointer-events-auto">
        <div
          className="bg-black/80 border border-gray-600 rounded-lg px-4 py-3 min-w-48"
          style={{ fontFamily: 'monospace' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-white font-bold text-sm uppercase">{enemyPokemon.name}</span>
            <span className="text-gray-400 text-xs">Lv.{enemyPokemon.level}</span>
          </div>
          <HPBar current={enemyPokemon.currentHP} max={enemyPokemon.maxHP} label="HP" />
          {enemyPokemon.status && (
            <span className="text-yellow-400 text-xs mt-1 block">[{enemyPokemon.status}]</span>
          )}
        </div>
      </div>

      {/* Enemy sprite */}
      <div className="absolute top-16 right-16 pointer-events-none">
        <motion.div
          className="text-8xl select-none"
          animate={phase === 'ANIMATION' ? { x: [0, -10, 10, -6, 6, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          {enemyPokemon.status === 'Sleep' ? '💤' : '👾'}
        </motion.div>
      </div>

      {/* Player Pokemon */}
      <div className="absolute bottom-48 right-6 pointer-events-auto">
        <div
          className="bg-black/80 border border-gray-600 rounded-lg px-4 py-3 min-w-52"
          style={{ fontFamily: 'monospace' }}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-white font-bold text-sm uppercase">{playerPokemon.name}</span>
            <span className="text-gray-400 text-xs">Lv.{playerPokemon.level}</span>
          </div>
          <HPBar current={playerPokemon.currentHP} max={playerPokemon.maxHP} label="HP" />
          <EXPBar exp={playerPokemon.exp} level={playerPokemon.level} />
          {playerPokemon.status && (
            <span className="text-yellow-400 text-xs mt-1 block">[{playerPokemon.status}]</span>
          )}
        </div>
      </div>

      {/* Player Pokemon sprite */}
      <div className="absolute bottom-44 left-16 pointer-events-none">
        <motion.div
          className="text-7xl select-none"
          animate={phase === 'ANIMATION' ? { x: [0, 15, -5, 10, 0] } : {}}
          transition={{ duration: 0.35 }}
        >
          🐾
        </motion.div>
      </div>

      {/* Bottom panel */}
      <div className="pointer-events-auto">
        {/* Battle log text box */}
        <div
          className="mx-4 mb-2 bg-white/95 border-2 border-gray-800 rounded-t-lg px-4 py-2 min-h-12 flex items-center"
          style={{ fontFamily: 'monospace' }}
        >
          <AnimatePresence mode="wait">
            <motion.p
              key={latestLog}
              className="text-gray-900 text-sm"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {latestLog}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Action panel */}
        <div className="mx-4 mb-4 bg-white/95 border-2 border-gray-800 rounded-b-lg p-3">
          <AnimatePresence mode="wait">
            {mode === 'main' && (
              <motion.div
                key="main"
                className="grid grid-cols-2 gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {ACTION_BTNS.map(({ label, icon, mode: targetMode }) => (
                  <motion.button
                    key={label}
                    className="py-2 px-3 border-2 border-gray-700 rounded font-bold text-gray-900 text-sm flex items-center gap-2 hover:bg-yellow-100 transition-colors disabled:opacity-40"
                    style={{ fontFamily: 'monospace' }}
                    whileTap={{ scale: 0.96 }}
                    disabled={label === 'RUN' && !canEscape}
                    onClick={() => handleAction(label, targetMode)}
                  >
                    <span>{icon}</span>
                    <span>{label}</span>
                  </motion.button>
                ))}
              </motion.div>
            )}

            {mode === 'moves' && (
              <motion.div
                key="moves"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {playerPokemon.moves.map(move => (
                    <MoveButton
                      key={move.id}
                      move={move}
                      onSelect={selectMove}
                    />
                  ))}
                  {/* Fill empty move slots */}
                  {Array.from({ length: Math.max(0, 4 - playerPokemon.moves.length) }).map((_, i) => (
                    <div
                      key={`empty-${i}`}
                      className="p-2 rounded border border-gray-700/30 opacity-30 text-gray-500 text-xs flex items-center justify-center"
                      style={{ fontFamily: 'monospace' }}
                    >
                      —
                    </div>
                  ))}
                </div>
                <button
                  className="text-xs text-gray-600 hover:text-gray-900 underline"
                  style={{ fontFamily: 'monospace' }}
                  onClick={() => { audioEngine.playMenuSelect(); setMode('main') }}
                >
                  &laquo; Back
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Full log drawer (hidden, can be opened) */}
      <div
        ref={logRef}
        className="hidden"
        aria-hidden
      >
        {log.join('\n')}
      </div>
    </div>
  )
}
