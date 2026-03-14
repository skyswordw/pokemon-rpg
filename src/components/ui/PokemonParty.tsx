import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../../stores/gameStore'
import { useUIStore } from '../../stores/uiStore'
import { audioEngine } from '../../systems/audio'
import { POKEMON_SPECIES } from '../../data/pokemon'
import type { Pokemon } from '../../types'

function HPBar({ current, max }: { current: number; max: number }) {
  const pct = max > 0 ? Math.max(0, current / max) : 0
  const color = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#facc15' : '#ef4444'
  return (
    <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={false}
        animate={{ width: `${pct * 100}%` }}
        transition={{ duration: 0.5 }}
      />
    </div>
  )
}

function PokemonCard({
  pokemon,
  index,
  selected,
  onSelect,
}: {
  pokemon: Pokemon
  index: number
  selected: boolean
  onSelect: (i: number) => void
}) {
  const species = POKEMON_SPECIES[pokemon.speciesId]
  const isFainted = pokemon.currentHP === 0
  const hpPct = pokemon.maxHP > 0 ? pokemon.currentHP / pokemon.maxHP : 0
  const hpColor = hpPct > 0.5 ? 'text-green-400' : hpPct > 0.25 ? 'text-yellow-400' : 'text-red-400'

  return (
    <motion.button
      className={`relative w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 text-left transition-colors ${
        selected
          ? 'border-yellow-400 bg-yellow-500/10'
          : 'border-gray-700 hover:border-gray-500 bg-gray-800/60'
      } ${isFainted ? 'opacity-50' : ''}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => { audioEngine.playMenuSelect(); onSelect(index) }}
      style={{ fontFamily: 'monospace' }}
    >
      {/* Sprite */}
      <div
        className="text-4xl w-12 h-12 flex items-center justify-center rounded-full bg-gray-700/60 flex-shrink-0"
        style={{ filter: isFainted ? 'grayscale(1)' : 'none' }}
      >
        {species?.sprite ?? '?'}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-white font-bold text-sm truncate">{pokemon.name}</span>
          <span className="text-gray-400 text-xs ml-2 flex-shrink-0">Lv.{pokemon.level}</span>
        </div>
        <HPBar current={pokemon.currentHP} max={pokemon.maxHP} />
        <div className={`text-xs mt-1 ${hpColor}`}>
          {isFainted ? 'FAINTED' : `${pokemon.currentHP}/${pokemon.maxHP}`}
        </div>
      </div>

      {/* Status badge */}
      {pokemon.status && !isFainted && (
        <span className="absolute top-1 right-2 text-yellow-400 text-xs font-bold">
          {pokemon.status.slice(0, 3).toUpperCase()}
        </span>
      )}

      {/* Selected indicator */}
      {selected && (
        <motion.div
          className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg bg-yellow-400"
          layoutId="party-indicator"
        />
      )}
    </motion.button>
  )
}

export function PokemonParty() {
  const player = useGameStore(s => s.player)
  const closeModal = useUIStore(s => s.closeModal)
  const selectedIndex = useUIStore(s => s.selectedPartyIndex)
  const setSelectedIndex = useUIStore(s => s.setSelectedPartyIndex)

  const selected = player.party[selectedIndex] as Pokemon | undefined

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={(e) => {
        if (e.target === e.currentTarget) { audioEngine.playMenuSelect(); closeModal() }
      }}
    >
      <motion.div
        className="bg-gray-900 border-2 border-blue-500 rounded-xl w-[420px] max-h-[85vh] flex flex-col overflow-hidden"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        style={{ fontFamily: 'monospace' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
          <span className="text-blue-400 font-bold text-sm uppercase tracking-widest">
            PARTY ({player.party.length}/6)
          </span>
          <button
            className="text-gray-400 hover:text-white text-lg leading-none"
            onClick={() => { audioEngine.playMenuSelect(); closeModal() }}
          >
            ✕
          </button>
        </div>

        {/* Party list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {player.party.length === 0 && (
            <p className="text-gray-500 text-xs text-center mt-12">No Pokémon in party.</p>
          )}
          {player.party.map((pokemon, i) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              index={i}
              selected={selectedIndex === i}
              onSelect={setSelectedIndex}
            />
          ))}
        </div>

        {/* Detail panel for selected */}
        <AnimatePresence>
          {selected && (
            <motion.div
              className="border-t border-gray-700 px-4 py-3 bg-gray-800/50"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">
                  {POKEMON_SPECIES[selected.speciesId]?.sprite ?? '?'}
                </span>
                <div className="flex-1 text-xs text-gray-300 space-y-0.5">
                  <div>
                    <span className="text-gray-500">Moves: </span>
                    {selected.moves.map(m => m.name).join(', ') || '—'}
                  </div>
                  <div>
                    <span className="text-gray-500">Status: </span>
                    <span className={selected.status ? 'text-yellow-400' : 'text-green-400'}>
                      {selected.status ?? 'OK'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">EXP: </span>
                    {selected.exp}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
