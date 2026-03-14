import type { Pokemon, Move } from '../../types'
import { POKEMON_SPECIES } from '../../data/pokemon'
import { getCombinedEffectiveness, getEffectivenessLabel } from './typeChart'

export interface DamageResult {
  damage: number
  isCritical: boolean
  effectiveness: number      // 0 | 0.5 | 1 | 2 | 4
  effectivenessLabel: string
  missed: boolean
}

/**
 * Calculates HP stat from base stat, level, and IV (simplified).
 * HP = floor(((2 * Base + IV) * Level / 100) + Level + 10)
 */
export function calcMaxHP(baseHP: number, level: number, iv = 15): number {
  return Math.floor(((2 * baseHP + iv) * level) / 100) + level + 10
}

/**
 * Calculates a non-HP stat.
 * Stat = floor(((2 * Base + IV) * Level / 100) + 5)
 */
export function calcStat(baseStat: number, level: number, iv = 15): number {
  return Math.floor(((2 * baseStat + iv) * level) / 100) + 5
}

/**
 * Pokemon damage formula (Gen III+):
 * Damage = floor((floor((floor(2 * Level / 5 + 2) * Power * Atk / Def) / 50) + 2) * STAB * TypeEffect * Critical * Random)
 *
 * STAB = 1.5 if move type matches any of attacker's types, else 1
 * Critical = 1.5 (1/16 chance)
 * Random = uniform from [0.85, 1.00]
 */
export function calculateDamage(attacker: Pokemon, defender: Pokemon, move: Move): DamageResult {
  // Status moves deal no damage
  if (move.category === 'Status' || move.power === 0) {
    return { damage: 0, isCritical: false, effectiveness: 1, effectivenessLabel: '', missed: false }
  }

  // Accuracy check
  const hitRoll = Math.random() * 100
  if (hitRoll > move.accuracy) {
    return { damage: 0, isCritical: false, effectiveness: 1, effectivenessLabel: '', missed: true }
  }

  // Choose offensive/defensive stats based on move category
  const atk = move.category === 'Physical' ? attacker.stats.attack : attacker.stats.spAttack
  const def = move.category === 'Physical' ? defender.stats.defense : defender.stats.spDefense

  // Base damage
  const base = Math.floor(
    (Math.floor((Math.floor(2 * attacker.level / 5 + 2) * move.power * atk) / def) / 50) + 2
  )

  // STAB (Same Type Attack Bonus)
  const attackerSpecies = POKEMON_SPECIES[attacker.speciesId]
  const hasSTAB = attackerSpecies?.types.includes(move.type) ?? false
  const stab = hasSTAB ? 1.5 : 1

  // Type effectiveness against defender
  const defenderSpecies = POKEMON_SPECIES[defender.speciesId]
  const defenderTypes = defenderSpecies?.types ?? ['Normal']
  const effectiveness = getCombinedEffectiveness(move.type, defenderTypes as [import('../../types').PokemonType] | [import('../../types').PokemonType, import('../../types').PokemonType])
  const effectivenessLabel = getEffectivenessLabel(effectiveness)

  // Critical hit (1/16 chance = 6.25%)
  const isCritical = Math.random() < 0.0625
  const critMultiplier = isCritical ? 1.5 : 1

  // Random factor: 85–100%
  const random = (Math.floor(Math.random() * 16) + 85) / 100

  const damage = Math.max(1, Math.floor(base * stab * effectiveness * critMultiplier * random))

  return { damage, isCritical, effectiveness, effectivenessLabel, missed: false }
}

/**
 * Calculates EXP gained from defeating a Pokemon.
 * Simplified formula: baseExp * level / 7
 */
export function calcExpGain(defeatedPokemon: Pokemon, isWild: boolean): number {
  const species = POKEMON_SPECIES[defeatedPokemon.speciesId]
  const baseExp = species?.baseExp ?? 50
  const trainerBonus = isWild ? 1 : 1.5
  return Math.floor((baseExp * defeatedPokemon.level * trainerBonus) / 7)
}

/**
 * Calculates EXP required for a given level.
 * Using medium-fast growth: EXP = Level^3
 */
export function expForLevel(level: number): number {
  return level * level * level
}
