import { useRef, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from './stores/gameStore'
import { useBattleStore } from './stores/battleStore'
import { useUIStore } from './stores/uiStore'
import type { NPC, DialogueAction, Pokemon } from './types'
import { MapCanvas } from './components/map/MapCanvas'
import { BattleScene } from './components/battle/BattleScene'
import { DialogueBox } from './components/dialogue/DialogueBox'
import { MainMenu } from './components/ui/MainMenu'
import { HUD } from './components/ui/HUD'
import { Inventory } from './components/ui/Inventory'
import { PokemonParty } from './components/ui/PokemonParty'
import { SettingsModal } from './components/ui/SettingsModal'
import { SaveSelectScreen } from './components/ui/SaveSelectScreen'
import { DialogueEngine } from './systems/dialogue/dialogueEngine'
import { POKEMON_SPECIES } from './data/pokemon'
import { MOVES } from './data/moves'
import { calcMaxHP, calcStat } from './systems/battle'
import { ROUTE1_ENCOUNTERS } from './data/maps/route1'
import { audioEngine } from './systems/audio'
import { clearLegacy } from './systems/save/saveManager'

// ─── Pokemon factory ──────────────────────────────────────────────────────────

function createPokemon(speciesId: number, level: number, isWild = false): Pokemon {
  const species = POKEMON_SPECIES[speciesId]
  if (!species) throw new Error(`Unknown species ${speciesId}`)

  const maxHP = calcMaxHP(species.baseStats.hp, level)
  const stats = {
    hp: maxHP,
    attack:    calcStat(species.baseStats.attack,    level),
    defense:   calcStat(species.baseStats.defense,   level),
    spAttack:  calcStat(species.baseStats.spAttack,  level),
    spDefense: calcStat(species.baseStats.spDefense, level),
    speed:     calcStat(species.baseStats.speed,     level),
  }

  const moves = species.moves
    .slice(0, 4)
    .map(id => MOVES[id])
    .filter(Boolean)
    .map(m => ({ ...m }))

  return {
    id: `${speciesId}_${level}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    speciesId,
    name: species.name,
    level,
    exp: 0,
    currentHP: maxHP,
    maxHP,
    stats,
    moves,
    status: null,
    isWild,
  }
}

// ─── Wild encounter helper ────────────────────────────────────────────────────

function pickWildEncounter(mapId: string): { speciesId: number; level: number } | null {
  if (mapId !== 'route_1') return null
  const encounters = ROUTE1_ENCOUNTERS
  const totalWeight = encounters.reduce((s, e) => s + e.weight, 0)
  let roll = Math.random() * totalWeight
  const enc = encounters.find(e => { roll -= e.weight; return roll <= 0 }) ?? encounters[0]
  const level = Math.floor(Math.random() * (enc.maxLevel - enc.minLevel + 1)) + enc.minLevel
  return { speciesId: enc.speciesId, level }
}

// ─── Menu sidebar ─────────────────────────────────────────────────────────────

function MenuSidebar({ onClose }: { onClose: () => void }) {
  const openModal = useUIStore(s => s.openModal)

  const items = [
    { label: 'POKEMON', icon: '🎮', action: () => { audioEngine.playMenuConfirm(); openModal('party'); onClose() } },
    { label: 'BAG',     icon: '🎒', action: () => { audioEngine.playMenuConfirm(); openModal('bag');   onClose() } },
    { label: 'CLOSE',   icon: '✕',  action: () => { audioEngine.playMenuSelect(); onClose() } },
  ]

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-gray-950 border-l-2 border-t-2 border-b-2 border-yellow-500/60 rounded-l-xl p-4 flex flex-col gap-2 mb-16 mr-0"
        style={{ fontFamily: 'monospace', minWidth: 160 }}
        initial={{ x: 200 }}
        animate={{ x: 0 }}
        exit={{ x: 200 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={e => e.stopPropagation()}
      >
        {items.map(item => (
          <motion.button
            key={item.label}
            className="flex items-center gap-3 px-4 py-2 rounded text-white text-xs font-bold hover:bg-yellow-500/20 transition-colors w-full text-left"
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.96 }}
            onClick={item.action}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </motion.button>
        ))}
      </motion.div>
    </motion.div>
  )
}

// ─── No-party notice ──────────────────────────────────────────────────────────

function NoPartyNotice() {
  const setPhase = useGameStore(s => s.setPhase)
  const npcs = useGameStore(s => s.currentMap.npcs)

  // Find professor oak NPC hint
  const hasOak = npcs.some(n => n.id === 'elder_oak')

  return (
    <motion.div
      className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-black/80 border border-yellow-500/50 rounded px-4 py-2 text-yellow-300 text-xs font-mono text-center z-30 pointer-events-none"
      animate={{ opacity: [0.6, 1, 0.6] }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      {hasOak ? 'Talk to Elder Oak to get your first Pokémon! (Press Z)' : 'You have no Pokémon!'}
      <button
        className="ml-3 text-blue-400 pointer-events-auto"
        onClick={() => setPhase('MAIN_MENU')}
      >
        [Menu]
      </button>
    </motion.div>
  )
}

// ─── Overworld screen ─────────────────────────────────────────────────────────

function OverworldScreen() {
  const player        = useGameStore(s => s.player)
  const currentMap    = useGameStore(s => s.currentMap)
  const dialogueNode  = useGameStore(s => s.dialogueNode)
  const phase         = useGameStore(s => s.phase)
  const setPhase      = useGameStore(s => s.setPhase)
  const startDlg      = useGameStore(s => s.startDialogue)
  const endDlg        = useGameStore(s => s.endDialogue)
  const addPokemon    = useGameStore(s => s.addPokemon)
  const addItem       = useGameStore(s => s.addItem)
  const spendMoney    = useGameStore(s => s.spendMoney)
  const warpToMap     = useGameStore(s => s.warpToMap)
  const writeSave     = useGameStore(s => s.writeSave)

  const startBattle   = useBattleStore(s => s.startBattle)
  const isMenuOpen    = useUIStore(s => s.isMenuOpen)
  const setMenuOpen   = useUIStore(s => s.setMenuOpen)
  const activeModal   = useUIStore(s => s.activeModal)

  const engineRef = useRef(new DialogueEngine())
  const isPaused = phase === 'DIALOGUE' || isMenuOpen || activeModal !== null

  // BGM
  useEffect(() => {
    audioEngine.playBGM(currentMap.id === 'route_1' ? 'wild' : 'town')
    return () => audioEngine.stopBGM()
  }, [currentMap.id])

  // Dialogue action handler
  useEffect(() => {
    const handler = (e: Event) => {
      const action = (e as CustomEvent<DialogueAction>).detail
      const gs = useGameStore.getState()

      switch (action.type) {
        case 'give_pokemon': {
          const { speciesId, level } = action.payload as { speciesId: number; level: number }
          try {
            const p = createPokemon(speciesId, level)
            addPokemon(p)
            audioEngine.playLevelUp()
            writeSave()
          } catch (err) { console.error(err) }
          break
        }
        case 'give_item': {
          const { itemId, quantity = 1, cost = 0 } = action.payload as { itemId: string; quantity?: number; cost?: number }
          if (cost > 0 && !spendMoney(cost)) break
          addItem(itemId, quantity)
          audioEngine.playMenuConfirm()
          writeSave()
          break
        }
        case 'start_battle': {
          const party = gs.player.party
          if (party.length === 0) break
          try {
            const trainerPokemon = createPokemon(25, Math.max(5, party[0].level))
            startBattle(party[0], trainerPokemon, false)
            setPhase('BATTLE')
            audioEngine.playBGM('battle')
          } catch (err) { console.error(err) }
          break
        }
        case 'set_flag': {
          const { flag, value } = action.payload as { flag: string; value: boolean }
          gs.setFlag(flag, value)
          break
        }
        case 'complete_quest': {
          // Handled by QuestManager in future
          break
        }
      }
    }
    window.addEventListener('dialogue:action', handler)
    return () => window.removeEventListener('dialogue:action', handler)
  }, [addPokemon, addItem, spendMoney, startBattle, setPhase, writeSave])

  const handleNPCInteract = useCallback((npc: NPC) => {
    const engine = engineRef.current
    engine.setFlags(useGameStore.getState().flags)
    engine.loadScript(npc.dialogueId)
    const firstNode = engine.startDialogue(npc.id)
    if (firstNode) {
      startDlg(firstNode, npc.id)
      audioEngine.playMenuConfirm()
    }
  }, [startDlg])

  const handleDialogueAdvance = useCallback((choiceIndex?: number) => {
    const engine = engineRef.current
    // Fire action BEFORE advancing
    const curNode = engine.getCurrentNode()
    if (curNode?.action) engine.executeAction(curNode.action)

    const nextNode = engine.advance(choiceIndex)
    if (nextNode) {
      startDlg(nextNode)
    } else {
      endDlg()
    }
  }, [startDlg, endDlg])

  const handleEncounter = useCallback(() => {
    const gs = useGameStore.getState()
    if (gs.player.party.length === 0) return
    const pick = pickWildEncounter(currentMap.id)
    if (!pick) return
    try {
      const wild = createPokemon(pick.speciesId, pick.level, true)
      startBattle(gs.player.party[0], wild, true)
      setPhase('BATTLE')
      audioEngine.playBGM('wild')
    } catch (err) { console.error(err) }
  }, [currentMap.id, startBattle, setPhase])

  const handleWarp = useCallback((targetMap: string, targetX: number, targetY: number) => {
    warpToMap(targetMap, targetX, targetY)
    audioEngine.playMenuSelect()
  }, [warpToMap])

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black flex items-center justify-center">
      {/* Map canvas */}
      <MapCanvas
        mapData={currentMap}
        player={player}
        onEncounter={handleEncounter}
        onWarp={handleWarp}
        onNPCInteract={handleNPCInteract}
        paused={isPaused}
        width={480}
        height={352}
      />

      {/* HUD overlay */}
      <div className="absolute inset-0 pointer-events-none z-10">
        <div className="relative w-full h-full pointer-events-auto">
          <HUD />
        </div>
      </div>

      {/* No-party hint */}
      {player.party.length === 0 && phase === 'OVERWORLD' && <NoPartyNotice />}

      {/* Dialogue box */}
      <AnimatePresence>
        {dialogueNode && (
          <DialogueBox
            node={dialogueNode}
            onAdvance={handleDialogueAdvance}
            onClose={endDlg}
          />
        )}
      </AnimatePresence>

      {/* Menu sidebar */}
      <AnimatePresence>
        {isMenuOpen && <MenuSidebar onClose={() => setMenuOpen(false)} />}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {activeModal === 'party' && <PokemonParty />}
      </AnimatePresence>
      <AnimatePresence>
        {activeModal === 'bag' && <Inventory />}
      </AnimatePresence>
      <AnimatePresence>
        {activeModal === 'settings' && <SettingsModal />}
      </AnimatePresence>
    </div>
  )
}

// ─── Battle screen ────────────────────────────────────────────────────────────

function BattleScreen() {
  const setPhase     = useGameStore(s => s.setPhase)
  const updatePokemon = useGameStore(s => s.updatePokemon)
  const addPokemon   = useGameStore(s => s.addPokemon)
  const writeSave    = useGameStore(s => s.writeSave)

  const handleBattleEnd = useCallback((result: 'win' | 'lose' | 'escaped' | 'caught') => {
    // Sync updated pokemon back to party
    const battle = useBattleStore.getState().battle
    if (battle) {
      const { playerPokemon, enemyPokemon } = battle
      updatePokemon(playerPokemon.id, {
        currentHP:  playerPokemon.currentHP,
        exp:        playerPokemon.exp,
        level:      playerPokemon.level,
        stats:      playerPokemon.stats,
        moves:      playerPokemon.moves,
        status:     playerPokemon.status,
        maxHP:      playerPokemon.maxHP,
      })
      if (result === 'caught') {
        addPokemon({ ...enemyPokemon, isWild: false })
        audioEngine.playCatch()
      }
    }
    if (result === 'win') audioEngine.playLevelUp()
    writeSave()
    setPhase('OVERWORLD')
  }, [setPhase, updatePokemon, addPokemon, writeSave])

  return (
    <div className="w-full h-screen">
      <BattleScene onBattleEnd={handleBattleEnd} />
    </div>
  )
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  const phase = useGameStore(s => s.phase)
  const saveSelectMode = useGameStore(s => s.saveSelectMode)
  const writeSave = useGameStore(s => s.writeSave)
  const activeModal = useUIStore(s => s.activeModal)
  const isOverworld = phase === 'OVERWORLD' || phase === 'DIALOGUE' || phase === 'MENU'

  useEffect(() => {
    clearLegacy()
  }, [])

  useEffect(() => {
    if (phase !== 'OVERWORLD' && phase !== 'BATTLE') return
    const id = setInterval(() => {
      useGameStore.setState(state => ({
        player: { ...state.player, playtime: state.player.playtime + 60 }
      }))
      writeSave()
    }, 60_000)
    return () => clearInterval(id)
  }, [phase, writeSave])

  return (
    <AnimatePresence mode="wait">
      {phase === 'MAIN_MENU' && (
        <motion.div
          key="main-menu"
          className="w-full h-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <MainMenu />
          <AnimatePresence>
            {activeModal === 'settings' && <SettingsModal />}
          </AnimatePresence>
        </motion.div>
      )}

      {phase === 'SAVE_SELECT' && (
        <motion.div
          key="save-select"
          className="w-full h-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <SaveSelectScreen mode={saveSelectMode} />
        </motion.div>
      )}

      {isOverworld && (
        <motion.div
          key="overworld"
          className="w-full h-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <OverworldScreen />
        </motion.div>
      )}

      {phase === 'BATTLE' && (
        <motion.div
          key="battle"
          className="w-full h-screen"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.35 }}
        >
          <BattleScreen />
        </motion.div>
      )}

      {phase === 'CUTSCENE' && (
        <motion.div
          key="cutscene"
          className="w-full h-screen bg-black flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="text-white text-xl font-mono animate-pulse">...</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
