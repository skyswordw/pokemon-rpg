import type { BattleState, Pokemon, Move, Item, StatusEffect } from '../../types'
import { calculateDamage, calcExpGain, calcMaxHP, calcStat, expForLevel } from './damageCalc'
import { POKEMON_SPECIES } from '../../data/pokemon'

export interface DamageResult {
  damage: number
  isCritical: boolean
  effectiveness: number
  effectivenessLabel: string
  missed: boolean
}

export interface BattleEndResult {
  winner: 'player' | 'enemy' | 'escaped' | 'caught'
  expGained?: number
  capturedPokemon?: Pokemon
}

export interface CaptureResult {
  success: boolean
  shakes: number   // 0–3 shakes before break
  pokemon?: Pokemon
}

// ─── Battle initialization ────────────────────────────────────────────────────

export function initBattle(
  player: Pokemon,
  enemy: Pokemon,
  isWild: boolean
): BattleState {
  const intro = isWild
    ? `A wild ${enemy.name} appeared!`
    : `${enemy.name} wants to fight!`

  return {
    phase: 'SELECT',
    playerPokemon: player,
    enemyPokemon: enemy,
    isWild,
    turn: 1,
    log: [intro],
    canEscape: isWild,
    selectedMove: undefined,
  }
}

// ─── Status helpers ───────────────────────────────────────────────────────────

/**
 * Returns true if the pokemon cannot move this turn due to its status.
 * Mutates the pokemon's status for sleep/freeze cure checks.
 */
function isImmobilizedByStatus(pokemon: Pokemon): { blocked: boolean; message: string } {
  switch (pokemon.status) {
    case 'Sleep': {
      // 33% chance to wake up each turn
      if (Math.random() < 0.33) {
        pokemon.status = null
        return { blocked: false, message: `${pokemon.name} woke up!` }
      }
      return { blocked: true, message: `${pokemon.name} is fast asleep!` }
    }
    case 'Freeze': {
      // 20% chance to thaw each turn
      if (Math.random() < 0.2) {
        pokemon.status = null
        return { blocked: false, message: `${pokemon.name} thawed out!` }
      }
      return { blocked: true, message: `${pokemon.name} is frozen solid!` }
    }
    case 'Paralysis': {
      // 25% chance to be fully paralyzed
      if (Math.random() < 0.25) {
        return { blocked: true, message: `${pokemon.name} is paralyzed and can't move!` }
      }
      return { blocked: false, message: '' }
    }
    case 'Confusion': {
      // 33% chance to hit itself; confusion clears after 2–5 turns (simplified: 25% clear)
      if (Math.random() < 0.25) {
        pokemon.status = null
        return { blocked: false, message: `${pokemon.name} snapped out of confusion!` }
      }
      if (Math.random() < 0.33) {
        return { blocked: true, message: `${pokemon.name} hurt itself in confusion!` }
      }
      return { blocked: false, message: `${pokemon.name} is confused!` }
    }
    default:
      return { blocked: false, message: '' }
  }
}

/**
 * Applies end-of-turn status damage (Burn / Poison) and returns a log message.
 */
function applyStatusDamage(pokemon: Pokemon): string {
  if (pokemon.status === 'Burn' || pokemon.status === 'Poison') {
    const dmg = Math.max(1, Math.floor(pokemon.maxHP / 8))
    pokemon.currentHP = Math.max(0, pokemon.currentHP - dmg)
    const label = pokemon.status === 'Burn' ? 'burned' : 'poisoned'
    return `${pokemon.name} is hurt by its ${label}! (${dmg} dmg)`
  }
  return ''
}

/**
 * Potentially inflicts a move's status effect on the target.
 * Effect chance: ~30% for most status effects.
 */
function tryInflictStatus(target: Pokemon, effect: StatusEffect): string {
  if (!effect || target.status) return ''
  if (Math.random() > 0.3) return ''
  target.status = effect
  const labels: Record<NonNullable<StatusEffect>, string> = {
    Burn: 'was burned',
    Freeze: 'was frozen solid',
    Paralysis: 'was paralyzed',
    Poison: 'was poisoned',
    Sleep: 'fell asleep',
    Confusion: 'became confused',
  }
  return `${target.name} ${labels[effect]}!`
}

// ─── Move execution ───────────────────────────────────────────────────────────

function executeMove(
  attacker: Pokemon,
  defender: Pokemon,
  move: Move,
  log: string[]
): void {
  log.push(`${attacker.name} used ${move.name}!`)

  // Check if attacker can move
  const statusCheck = isImmobilizedByStatus(attacker)
  if (statusCheck.message) log.push(statusCheck.message)
  if (statusCheck.blocked) return

  const result = calculateDamage(attacker, defender, move)

  if (result.missed) {
    log.push(`${attacker.name}'s attack missed!`)
    return
  }

  if (move.category === 'Status') {
    // Status moves: apply effect immediately
    if (move.effect) {
      const msg = tryInflictStatus(defender, move.effect)
      if (msg) log.push(msg)
      else log.push(`But it had no effect!`)
    }
    return
  }

  defender.currentHP = Math.max(0, defender.currentHP - result.damage)
  log.push(`${defender.name} took ${result.damage} damage!`)

  if (result.isCritical) log.push('A critical hit!')
  if (result.effectivenessLabel) log.push(result.effectivenessLabel)

  // Try to inflict secondary status effect
  if (move.effect) {
    const msg = tryInflictStatus(defender, move.effect)
    if (msg) log.push(msg)
  }
}

// ─── Enemy AI ─────────────────────────────────────────────────────────────────

function pickEnemyMove(enemy: Pokemon): Move {
  const usable = enemy.moves.filter(m => m.pp > 0)
  if (usable.length === 0) {
    // Struggle fallback
    return {
      id: 'struggle', name: 'Struggle', type: 'Normal', power: 50,
      accuracy: 100, pp: 1, maxPP: 1, category: 'Physical',
      description: 'An attack that is used in desperation only if the user has no PP.',
    }
  }
  // Simple AI: pick a random usable move (weighted toward higher power)
  return usable[Math.floor(Math.random() * usable.length)]
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Executes the player's chosen move, then triggers enemy turn.
 * Returns the updated BattleState (immutable — never mutates input).
 */
export function executePlayerMove(state: BattleState, moveIndex: number): BattleState {
  // Deep-clone mutable parts
  const player: Pokemon = {
    ...state.playerPokemon,
    moves: state.playerPokemon.moves.map(m => ({ ...m })),
  }
  const enemy: Pokemon = {
    ...state.enemyPokemon,
    moves: state.enemyPokemon.moves.map(m => ({ ...m })),
  }
  const log = [...state.log]

  const move = player.moves[moveIndex]
  if (!move || move.pp <= 0) {
    log.push("Can't use that move!")
    return { ...state, log }
  }

  // Deduct PP
  move.pp = Math.max(0, move.pp - 1)

  // Speed check — player goes first if faster, or 50/50 tie
  const playerFirst =
    player.stats.speed > enemy.stats.speed ||
    (player.stats.speed === enemy.stats.speed && Math.random() < 0.5)

  if (playerFirst) {
    executeMove(player, enemy, move, log)
    if (enemy.currentHP > 0) {
      // End-of-turn status for enemy
      const eoMsg = applyStatusDamage(enemy)
      if (eoMsg) log.push(eoMsg)
    }
    if (enemy.currentHP > 0) {
      const enemyMove = pickEnemyMove(enemy)
      enemyMove.pp = Math.max(0, enemyMove.pp - 1)
      executeMove(enemy, player, enemyMove, log)
      const eoMsg2 = applyStatusDamage(player)
      if (eoMsg2) log.push(eoMsg2)
    }
  } else {
    const enemyMove = pickEnemyMove(enemy)
    enemyMove.pp = Math.max(0, enemyMove.pp - 1)
    executeMove(enemy, player, enemyMove, log)
    const eoMsg = applyStatusDamage(player)
    if (eoMsg) log.push(eoMsg)
    if (player.currentHP > 0) {
      executeMove(player, enemy, move, log)
      if (enemy.currentHP > 0) {
        const eoMsg2 = applyStatusDamage(enemy)
        if (eoMsg2) log.push(eoMsg2)
      }
    }
  }

  const newPhase = player.currentHP <= 0 || enemy.currentHP <= 0 ? 'RESULT' : 'SELECT'

  return {
    ...state,
    playerPokemon: { ...player, moves: move ? player.moves : state.playerPokemon.moves },
    enemyPokemon: enemy,
    turn: state.turn + 1,
    log,
    phase: newPhase,
    selectedMove: move,
  }
}

/**
 * Executes only the enemy's move (for cases where the player used an item or fled attempt failed).
 */
export function executeEnemyMove(state: BattleState): BattleState {
  const player: Pokemon = {
    ...state.playerPokemon,
    moves: state.playerPokemon.moves.map(m => ({ ...m })),
  }
  const enemy: Pokemon = {
    ...state.enemyPokemon,
    moves: state.enemyPokemon.moves.map(m => ({ ...m })),
  }
  const log = [...state.log]

  const enemyMove = pickEnemyMove(enemy)
  enemyMove.pp = Math.max(0, enemyMove.pp - 1)
  executeMove(enemy, player, enemyMove, log)
  const eoMsg = applyStatusDamage(player)
  if (eoMsg) log.push(eoMsg)

  const newPhase = player.currentHP <= 0 ? 'RESULT' : 'SELECT'

  return {
    ...state,
    playerPokemon: player,
    enemyPokemon: enemy,
    turn: state.turn + 1,
    log,
    phase: newPhase,
  }
}

/**
 * Attempts to capture the enemy Pokemon with the given Pokeball.
 * Uses the Gen III+ capture formula (simplified).
 * a = ((3 * maxHP - 2 * currentHP) * catchRate * ballMultiplier) / (3 * maxHP)
 * shakeProb = 65536 / (255/a)^0.1875
 */
export function attemptCapture(state: BattleState, pokeball: Item): CaptureResult {
  const enemy = state.enemyPokemon
  const species = POKEMON_SPECIES[enemy.speciesId]
  const catchRate = species?.catchRate ?? 45
  const ballMult = pokeball.effect.catchMultiplier ?? 1

  // Master Ball: always catches
  if (ballMult >= 255) {
    const captured: Pokemon = { ...enemy, isWild: false }
    return { success: true, shakes: 3, pokemon: captured }
  }

  const a = Math.floor(
    ((3 * enemy.maxHP - 2 * enemy.currentHP) * catchRate * ballMult) / (3 * enemy.maxHP)
  )
  const clampedA = Math.min(255, Math.max(1, a))

  // Status bonus
  const statusBonus =
    enemy.status === 'Sleep' || enemy.status === 'Freeze' ? 2.5 :
    enemy.status === 'Paralysis' || enemy.status === 'Poison' || enemy.status === 'Burn' ? 1.5 : 1
  const finalA = Math.min(255, clampedA * statusBonus)

  // Shake check — need 4 successful shakes
  const shakeProbability = 65536 / Math.pow(255 / finalA, 0.1875)
  let shakes = 0
  for (let i = 0; i < 4; i++) {
    if (Math.random() * 65536 < shakeProbability) shakes++
    else break
  }

  const success = shakes === 4
  const captured: Pokemon | undefined = success ? { ...enemy, isWild: false } : undefined

  return { success, shakes, pokemon: captured }
}

/**
 * Attempts to escape from a wild battle.
 * Escape formula: (playerSpeed * 32 / enemySpeed + 30 * attempts) % 256 >= 256 ? escape
 * Simplified: uses turn count as escape attempts.
 */
export function attemptEscape(state: BattleState): boolean {
  if (!state.canEscape) return false
  const playerSpeed = state.playerPokemon.stats.speed
  const enemySpeed = state.enemyPokemon.stats.speed
  const attempts = state.turn
  const escapeValue = (Math.floor(playerSpeed * 32 / (enemySpeed || 1)) + 30 * attempts) % 256
  return escapeValue >= 256 || Math.random() < 0.5
}

/**
 * Checks whether the battle has ended and returns the result, or null if still ongoing.
 */
export function checkBattleEnd(state: BattleState): BattleEndResult | null {
  if (state.playerPokemon.currentHP <= 0) {
    return { winner: 'enemy' }
  }
  if (state.enemyPokemon.currentHP <= 0) {
    const expGained = calcExpGain(state.enemyPokemon, state.isWild)
    return { winner: 'player', expGained }
  }
  return null
}

/**
 * Awards EXP to the winning Pokemon and handles level-up logic.
 * Returns the updated Pokemon (immutable).
 */
export function gainExp(pokemon: Pokemon, defeatedPokemon: Pokemon): Pokemon {
  const expGained = calcExpGain(defeatedPokemon, defeatedPokemon.isWild)
  let updated = { ...pokemon, exp: pokemon.exp + expGained }

  // Level-up loop (can gain multiple levels)
  while (updated.level < 100 && updated.exp >= expForLevel(updated.level + 1)) {
    updated = levelUp(updated)
  }

  return updated
}

function levelUp(pokemon: Pokemon): Pokemon {
  const newLevel = pokemon.level + 1
  const species = POKEMON_SPECIES[pokemon.speciesId]
  if (!species) return { ...pokemon, level: newLevel }

  // Recalculate stats at new level
  const newMaxHP = calcMaxHP(species.baseStats.hp, newLevel)
  const hpDiff = newMaxHP - pokemon.maxHP

  const newStats = {
    hp: newMaxHP,
    attack: calcStat(species.baseStats.attack, newLevel),
    defense: calcStat(species.baseStats.defense, newLevel),
    spAttack: calcStat(species.baseStats.spAttack, newLevel),
    spDefense: calcStat(species.baseStats.spDefense, newLevel),
    speed: calcStat(species.baseStats.speed, newLevel),
  }

  return {
    ...pokemon,
    level: newLevel,
    maxHP: newMaxHP,
    currentHP: pokemon.currentHP + hpDiff, // heal by the HP gained
    stats: newStats,
  }
}
