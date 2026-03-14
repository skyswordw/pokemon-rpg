export { getTypeEffectiveness, getCombinedEffectiveness, getEffectivenessLabel } from './typeChart'
export { calculateDamage, calcExpGain, calcMaxHP, calcStat, expForLevel } from './damageCalc'
export type { DamageResult as CalcDamageResult } from './damageCalc'
export {
  initBattle,
  executePlayerMove,
  executeEnemyMove,
  attemptCapture,
  attemptEscape,
  checkBattleEnd,
  gainExp,
} from './battleEngine'
export type { BattleEndResult, CaptureResult } from './battleEngine'
