import { motion } from 'framer-motion'
import { useGameStore } from '../../stores/gameStore'
import { useUIStore } from '../../stores/uiStore'
import type { Pokemon } from '../../types'

function PartyIcon({ pokemon, index }: { pokemon: Pokemon; index: number }) {
  const hpPct = pokemon.maxHP > 0 ? pokemon.currentHP / pokemon.maxHP : 0
  const barColor =
    hpPct > 0.5 ? '#22c55e' : hpPct > 0.25 ? '#facc15' : '#ef4444'

  return (
    <div
      key={index}
      className="flex flex-col items-center gap-0.5"
      title={`${pokemon.name} Lv.${pokemon.level} HP:${pokemon.currentHP}/${pokemon.maxHP}`}
    >
      <span className="text-lg leading-none" style={{ filter: pokemon.currentHP === 0 ? 'grayscale(1) opacity(0.4)' : 'none' }}>
        {pokemon.status ? '💤' : '●'}
      </span>
      <div className="w-8 h-1 rounded-full bg-gray-700 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${hpPct * 100}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  )
}

export function HUD() {
  const player = useGameStore(s => s.player)
  const toggleMenu = useUIStore(s => s.toggleMenu)

  // Fill up to 6 slots with empty placeholders
  const slots = Array.from({ length: 6 }, (_, i) => player.party[i] ?? null)

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {/* Top-left: player info */}
      <motion.div
        className="absolute top-3 left-3 pointer-events-auto"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div
          className="bg-black/70 border border-yellow-500/50 rounded px-3 py-2 text-white"
          style={{ fontFamily: 'monospace' }}
        >
          <div className="text-yellow-400 font-bold text-sm">{player.name}</div>
          <div className="text-green-400 text-xs mt-0.5">
            ¥ {player.money.toLocaleString()}
          </div>
        </div>
      </motion.div>

      {/* Top-right: party icons */}
      <motion.div
        className="absolute top-3 right-3 pointer-events-auto"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="bg-black/70 border border-blue-500/50 rounded px-3 py-2">
          <div className="flex gap-2">
            {slots.map((pokemon, i) =>
              pokemon ? (
                <PartyIcon key={pokemon.id} pokemon={pokemon} index={i} />
              ) : (
                <div key={i} className="flex flex-col items-center gap-0.5">
                  <span className="text-lg leading-none text-gray-700">○</span>
                  <div className="w-8 h-1 rounded-full bg-gray-800" />
                </div>
              )
            )}
          </div>
        </div>
      </motion.div>

      {/* Bottom-right: menu button */}
      <motion.button
        className="absolute bottom-4 right-4 pointer-events-auto bg-black/70 border border-white/30 rounded px-4 py-2 text-white text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors"
        style={{ fontFamily: 'monospace' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        onClick={toggleMenu}
        whileTap={{ scale: 0.95 }}
      >
        MENU
      </motion.button>
    </div>
  )
}
