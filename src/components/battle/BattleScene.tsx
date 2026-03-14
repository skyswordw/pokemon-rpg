import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useBattleStore } from '../../stores/battleStore'
import {
  executePlayerMove,
  executeEnemyMove,
  attemptCapture,
  attemptEscape,
  checkBattleEnd,
  gainExp,
} from '../../systems/battle'
import type { Item } from '../../types'
import type { Pokemon } from '../../types'
import { ITEMS } from '../../data/items'

// ─── HP Bar ───────────────────────────────────────────────────────────────────

interface HPBarProps {
  current: number
  max: number
  name: string
  level: number
  status: Pokemon['status']
  isPlayer?: boolean
}

function HPBar({ current, max, name, level, status, isPlayer }: HPBarProps) {
  const pct = Math.max(0, Math.min(100, (current / max) * 100))
  const barColor =
    pct > 50 ? 'bg-green-500' :
    pct > 20 ? 'bg-yellow-400' :
    'bg-red-500'

  return (
    <div className={`flex flex-col gap-1 ${isPlayer ? 'items-end' : 'items-start'}`}>
      <div className="flex items-center gap-2 text-sm font-bold text-white drop-shadow">
        <span>{name}</span>
        <span className="text-xs text-gray-300">Lv.{level}</span>
        {status && (
          <span className="px-1 py-0.5 rounded text-xs font-bold bg-orange-600 text-white">
            {status.slice(0, 3).toUpperCase()}
          </span>
        )}
      </div>
      <div className="w-40 h-3 bg-gray-700 rounded-full overflow-hidden border border-gray-600">
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </div>
      {isPlayer && (
        <div className="text-xs text-gray-300">
          {current}/{max}
        </div>
      )}
    </div>
  )
}

// ─── Move Button ──────────────────────────────────────────────────────────────

const TYPE_COLORS: Record<string, string> = {
  Normal: 'bg-gray-400', Fire: 'bg-red-500', Water: 'bg-blue-500',
  Grass: 'bg-green-500', Electric: 'bg-yellow-400', Ice: 'bg-cyan-400',
  Fighting: 'bg-orange-600', Poison: 'bg-purple-500', Ground: 'bg-yellow-600',
  Flying: 'bg-indigo-400', Psychic: 'bg-pink-500', Bug: 'bg-lime-500',
  Rock: 'bg-yellow-700', Ghost: 'bg-violet-700', Dragon: 'bg-indigo-700',
  Dark: 'bg-gray-700', Steel: 'bg-slate-400', Fairy: 'bg-pink-300',
}

// ─── Battle Log ───────────────────────────────────────────────────────────────

interface BattleLogProps {
  messages: string[]
}

function BattleLog({ messages }: BattleLogProps) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="h-28 overflow-y-auto bg-gray-900 border border-gray-600 rounded-lg p-3 text-sm text-gray-200 space-y-1">
      {messages.map((msg, i) => (
        <motion.p
          key={i}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
          className="leading-snug"
        >
          {msg}
        </motion.p>
      ))}
      <div ref={endRef} />
    </div>
  )
}

// ─── Main BattleScene ─────────────────────────────────────────────────────────

interface BattleSceneProps {
  onBattleEnd?: (result: 'win' | 'lose' | 'escaped' | 'caught') => void
}

export function BattleScene({ onBattleEnd }: BattleSceneProps) {
  const {
    battle,
    setBattlePhase,
    appendLog,
    updatePlayerPokemon,
    updateEnemyPokemon,
    endBattle,
  } = useBattleStore()

  const [playerAttacking, setPlayerAttacking] = useState(false)
  const [_enemyAttacking] = useState(false)

  if (!battle) return null

  const { playerPokemon, enemyPokemon, phase, log, isWild } = battle

  const playerFainted = playerPokemon.currentHP <= 0
  const enemyFainted = enemyPokemon.currentHP <= 0

  function handleMoveSelect(moveIndex: number) {
    if (!battle || phase !== 'SELECT') return

    setPlayerAttacking(true)
    setTimeout(() => setPlayerAttacking(false), 300)

    const newState = executePlayerMove(battle, moveIndex)

    // Sync store
    updatePlayerPokemon({
      currentHP: newState.playerPokemon.currentHP,
      status: newState.playerPokemon.status,
      moves: newState.playerPokemon.moves,
    })
    updateEnemyPokemon({
      currentHP: newState.enemyPokemon.currentHP,
      status: newState.enemyPokemon.status,
    })

    // Append new log lines
    const newLines = newState.log.slice(battle.log.length)
    newLines.forEach(line => appendLog(line))

    setBattlePhase(newState.phase)

    // Check end
    const endResult = checkBattleEnd(newState)
    if (endResult) {
      setTimeout(() => {
        if (endResult.winner === 'player') {
          const updated = gainExp(newState.playerPokemon, newState.enemyPokemon)
          updatePlayerPokemon(updated)
          if (endResult.expGained) {
            appendLog(`${newState.playerPokemon.name} gained ${endResult.expGained} EXP!`)
            if (updated.level > newState.playerPokemon.level) {
              appendLog(`${updated.name} grew to level ${updated.level}!`)
            }
          }
          onBattleEnd?.('win')
        } else {
          onBattleEnd?.('lose')
        }
        endBattle()
      }, 1500)
    }
  }

  function handleCapture() {
    if (!battle || !isWild) return
    // Use Pokeball from inventory (simplified: always use pokeball)
    const pokeball: Item = ITEMS['pokeball']
    const result = attemptCapture(battle, pokeball)

    appendLog(`You threw a Poké Ball!`)
    for (let i = 0; i < result.shakes; i++) {
      appendLog(`...`)
    }

    if (result.success && result.pokemon) {
      appendLog(`Gotcha! ${enemyPokemon.name} was caught!`)
      setBattlePhase('CAPTURE')
      setTimeout(() => {
        onBattleEnd?.('caught')
        endBattle()
      }, 1500)
    } else {
      appendLog(`${enemyPokemon.name} broke free!`)
      // Enemy gets a turn
      const newState = executeEnemyMove(battle)
      updatePlayerPokemon({ currentHP: newState.playerPokemon.currentHP })
      const newLines = newState.log.slice(battle.log.length + 2)
      newLines.forEach(line => appendLog(line))

      const endResult = checkBattleEnd(newState)
      if (endResult?.winner === 'enemy') {
        setTimeout(() => { onBattleEnd?.('lose'); endBattle() }, 1000)
      }
    }
  }

  function handleEscape() {
    if (!battle) return
    const escaped = attemptEscape(battle)
    if (escaped) {
      appendLog(`Got away safely!`)
      setBattlePhase('END')
      setTimeout(() => { onBattleEnd?.('escaped'); endBattle() }, 800)
    } else {
      appendLog(`Can't escape!`)
      const newState = executeEnemyMove(battle)
      updatePlayerPokemon({ currentHP: newState.playerPokemon.currentHP })
      const newLines = newState.log.slice(battle.log.length + 1)
      newLines.forEach(line => appendLog(line))
    }
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-sky-300 to-green-600 flex flex-col items-center justify-center">
      {/* Battle arena */}
      <div className="w-full max-w-2xl bg-black/30 backdrop-blur rounded-2xl p-6 flex flex-col gap-4">

        {/* Enemy side */}
        <div className="flex justify-between items-end">
          <HPBar
            current={enemyPokemon.currentHP}
            max={enemyPokemon.maxHP}
            name={enemyPokemon.name}
            level={enemyPokemon.level}
            status={enemyPokemon.status}
          />
          <AnimatePresence>
            <motion.div
              key={enemyPokemon.id}
              initial={{ opacity: 0, scale: 0.5, x: -60 }}
              animate={{
                opacity: enemyFainted ? 0 : 1,
                scale: _enemyAttacking ? 1.2 : 1,
                x: _enemyAttacking ? 12 : 0,
                y: enemyFainted ? 30 : 0,
              }}
              transition={{ duration: 0.3 }}
              className="text-6xl"
            >
              {/* sprite placeholder — real sprites can be added here */}
              {enemyFainted ? '💨' : '👾'}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* VS divider */}
        <div className="text-center text-white/60 text-xs tracking-widest">─── VS ───</div>

        {/* Player side */}
        <div className="flex justify-between items-start">
          <AnimatePresence>
            <motion.div
              key={playerPokemon.id}
              initial={{ opacity: 0, scale: 0.5, x: 60 }}
              animate={{
                opacity: playerFainted ? 0 : 1,
                scale: playerAttacking ? 1.2 : 1,
                x: playerAttacking ? -12 : 0,
                y: playerFainted ? 30 : 0,
              }}
              transition={{ duration: 0.3 }}
              className="text-6xl"
            >
              {playerFainted ? '💨' : '🧑‍🤝‍🧑'}
            </motion.div>
          </AnimatePresence>
          <HPBar
            current={playerPokemon.currentHP}
            max={playerPokemon.maxHP}
            name={playerPokemon.name}
            level={playerPokemon.level}
            status={playerPokemon.status}
            isPlayer
          />
        </div>

        {/* Battle log */}
        <BattleLog messages={log} />

        {/* Action panel */}
        <AnimatePresence mode="wait">
          {phase === 'SELECT' && (
            <motion.div
              key="select"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="flex flex-col gap-3"
            >
              {/* Move grid */}
              <div className="grid grid-cols-2 gap-2">
                {playerPokemon.moves.map((move, i) => (
                  <motion.button
                    key={move.id}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleMoveSelect(i)}
                    disabled={move.pp <= 0}
                    className={`
                      flex flex-col items-start px-3 py-2 rounded-lg border border-white/20
                      text-white font-semibold text-sm transition-opacity
                      ${TYPE_COLORS[move.type] ?? 'bg-gray-500'}
                      ${move.pp <= 0 ? 'opacity-40 cursor-not-allowed' : 'hover:brightness-110 cursor-pointer'}
                    `}
                  >
                    <span>{move.name}</span>
                    <span className="text-xs opacity-80">{move.type} · PP {move.pp}/{move.maxPP}</span>
                  </motion.button>
                ))}
              </div>

              {/* Escape / Catch buttons */}
              <div className="flex gap-2">
                {isWild && (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleCapture}
                    className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-sm border border-white/20 cursor-pointer"
                  >
                    Throw Ball
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleEscape}
                  disabled={!battle.canEscape}
                  className={`
                    flex-1 py-2 rounded-lg text-white font-bold text-sm border border-white/20
                    ${battle.canEscape ? 'bg-gray-600 hover:bg-gray-500 cursor-pointer' : 'bg-gray-800 opacity-40 cursor-not-allowed'}
                  `}
                >
                  Run
                </motion.button>
              </div>
            </motion.div>
          )}

          {(phase === 'ANIMATION' || phase === 'ENEMY_TURN') && (
            <motion.div
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center text-white/70 text-sm py-4"
            >
              ...
            </motion.div>
          )}

          {phase === 'RESULT' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center text-white font-bold text-lg py-4"
            >
              {playerFainted ? 'You lost...' : enemyFainted ? 'Victory!' : ''}
            </motion.div>
          )}

          {phase === 'CAPTURE' && (
            <motion.div
              key="capture"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center text-yellow-300 font-bold text-lg py-4"
            >
              {enemyPokemon.name} was caught!
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default BattleScene
