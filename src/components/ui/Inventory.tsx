import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameStore } from '../../stores/gameStore'
import { useUIStore } from '../../stores/uiStore'
import { audioEngine } from '../../systems/audio'
import { ITEMS } from '../../data/items'
import type { Item } from '../../types'

type Tab = 'all' | 'pokeball' | 'potion' | 'berry' | 'keyitem'

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'all',     label: 'ALL',   icon: '🎒' },
  { key: 'pokeball',label: 'BALLS', icon: '⚪' },
  { key: 'potion',  label: 'POTIONS', icon: '💊' },
  { key: 'berry',   label: 'BERRIES', icon: '🍒' },
  { key: 'keyitem', label: 'KEY',   icon: '🔑' },
]

const ITEM_ICONS: Record<string, string> = {
  pokeball: '⚪', great_ball: '🔵', ultra_ball: '🟡', master_ball: '🟣',
  potion: '💊', super_potion: '💉', hyper_potion: '💉', max_potion: '✨',
  oran_berry: '🍒', sitrus_berry: '🍊', town_map: '🗺️',
}

export function Inventory() {
  const player = useGameStore(s => s.player)
  const removeItem = useGameStore(s => s.removeItem)
  const closeModal = useUIStore(s => s.closeModal)

  const [tab, setTab] = useState<Tab>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = player.items
    .filter(inv => {
      if (tab === 'all') return true
      const item = ITEMS[inv.itemId]
      return item?.type === tab
    })
    .map(inv => ({ inv, item: ITEMS[inv.itemId] as Item | undefined }))
    .filter(({ item }) => !!item)

  const selectedEntry = selectedId
    ? filtered.find(({ inv }) => inv.itemId === selectedId)
    : null

  const handleUse = () => {
    if (!selectedEntry) return
    audioEngine.playMenuConfirm()
    removeItem(selectedEntry.inv.itemId, 1)
    if (selectedEntry.inv.quantity <= 1) setSelectedId(null)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={(e) => { if (e.target === e.currentTarget) { audioEngine.playMenuSelect(); closeModal() } }}
    >
      <motion.div
        className="bg-gray-900 border-2 border-yellow-500 rounded-xl w-[380px] max-h-[80vh] flex flex-col overflow-hidden"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        style={{ fontFamily: 'monospace' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
          <span className="text-yellow-400 font-bold text-sm uppercase tracking-widest">BAG</span>
          <button
            className="text-gray-400 hover:text-white text-lg leading-none"
            onClick={() => { audioEngine.playMenuSelect(); closeModal() }}
          >
            ✕
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-700">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`flex-1 py-2 text-xs font-bold transition-colors ${
                tab === t.key
                  ? 'text-yellow-400 border-b-2 border-yellow-400'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
              onClick={() => { audioEngine.playMenuSelect(); setTab(t.key); setSelectedId(null) }}
            >
              <span className="block">{t.icon}</span>
              <span className="hidden sm:block text-xs">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Item list */}
        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <p className="text-gray-500 text-xs text-center mt-8">Nothing here.</p>
          )}
          <AnimatePresence>
            {filtered.map(({ inv, item }) => (
              <motion.button
                key={inv.itemId}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded mb-1 text-left transition-colors ${
                  selectedId === inv.itemId
                    ? 'bg-yellow-500/20 border border-yellow-500'
                    : 'hover:bg-white/5 border border-transparent'
                }`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onClick={() => {
                  audioEngine.playMenuSelect()
                  setSelectedId(inv.itemId === selectedId ? null : inv.itemId)
                }}
              >
                <span className="text-xl w-6 text-center">
                  {ITEM_ICONS[inv.itemId] ?? '📦'}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-white text-xs font-bold truncate">{item!.name}</div>
                  <div className="text-gray-400 text-xs truncate">{item!.description}</div>
                </div>
                <span className="text-yellow-400 font-bold text-sm ml-2">×{inv.quantity}</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        {/* Selected item detail + use button */}
        <AnimatePresence>
          {selectedEntry && (
            <motion.div
              className="border-t border-gray-700 px-4 py-3 flex items-center justify-between gap-3"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-bold">{selectedEntry.item!.name}</p>
                <p className="text-gray-400 text-xs truncate">{selectedEntry.item!.description}</p>
              </div>
              {selectedEntry.item!.type !== 'keyitem' && (
                <motion.button
                  className="bg-yellow-500 hover:bg-yellow-400 text-black text-xs font-bold px-4 py-2 rounded whitespace-nowrap"
                  whileTap={{ scale: 0.95 }}
                  onClick={handleUse}
                >
                  USE
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
