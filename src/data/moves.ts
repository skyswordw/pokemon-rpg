import type { Move } from '../types'

export const MOVES: Record<string, Move> = {
  // Normal
  tackle: {
    id: 'tackle', name: 'Tackle', type: 'Normal', power: 40, accuracy: 100,
    pp: 35, maxPP: 35, category: 'Physical', description: 'A physical attack in which the user charges and slams into the target.',
  },
  scratch: {
    id: 'scratch', name: 'Scratch', type: 'Normal', power: 40, accuracy: 100,
    pp: 35, maxPP: 35, category: 'Physical', description: 'Hard, pointed, sharp claws rake the target to inflict damage.',
  },
  quick_attack: {
    id: 'quick_attack', name: 'Quick Attack', type: 'Normal', power: 40, accuracy: 100,
    pp: 30, maxPP: 30, category: 'Physical', description: 'The user lunges at the target at a speed that makes it almost invisible.',
  },
  hyper_beam: {
    id: 'hyper_beam', name: 'Hyper Beam', type: 'Normal', power: 150, accuracy: 90,
    pp: 5, maxPP: 5, category: 'Special', description: 'The target is attacked with a powerful beam. The user must rest after.',
  },
  // Fire
  ember: {
    id: 'ember', name: 'Ember', type: 'Fire', power: 40, accuracy: 100,
    pp: 25, maxPP: 25, category: 'Special', description: 'The target is attacked with small flames. May inflict Burn.',
    effect: 'Burn',
  },
  flamethrower: {
    id: 'flamethrower', name: 'Flamethrower', type: 'Fire', power: 90, accuracy: 100,
    pp: 15, maxPP: 15, category: 'Special', description: 'The target is scorched with an intense blast of fire. May inflict Burn.',
    effect: 'Burn',
  },
  fire_blast: {
    id: 'fire_blast', name: 'Fire Blast', type: 'Fire', power: 110, accuracy: 85,
    pp: 5, maxPP: 5, category: 'Special', description: 'Fire is shot as a massive blaze. May inflict Burn.',
    effect: 'Burn',
  },
  // Water
  water_gun: {
    id: 'water_gun', name: 'Water Gun', type: 'Water', power: 40, accuracy: 100,
    pp: 25, maxPP: 25, category: 'Special', description: 'The target is blasted with a forceful shot of water.',
  },
  surf: {
    id: 'surf', name: 'Surf', type: 'Water', power: 90, accuracy: 100,
    pp: 15, maxPP: 15, category: 'Special', description: 'The user rides a huge wave that crashes down on all opposing Pokemon.',
  },
  hydro_pump: {
    id: 'hydro_pump', name: 'Hydro Pump', type: 'Water', power: 110, accuracy: 80,
    pp: 5, maxPP: 5, category: 'Special', description: 'The target is blasted by a huge volume of water launched under great pressure.',
  },
  // Grass
  vine_whip: {
    id: 'vine_whip', name: 'Vine Whip', type: 'Grass', power: 45, accuracy: 100,
    pp: 25, maxPP: 25, category: 'Physical', description: 'The target is struck with slender, whiplike vines.',
  },
  razor_leaf: {
    id: 'razor_leaf', name: 'Razor Leaf', type: 'Grass', power: 55, accuracy: 95,
    pp: 25, maxPP: 25, category: 'Physical', description: 'Sharp-edged leaves are launched to slash at the opposing Pokemon.',
  },
  solar_beam: {
    id: 'solar_beam', name: 'Solar Beam', type: 'Grass', power: 120, accuracy: 100,
    pp: 10, maxPP: 10, category: 'Special', description: 'A two-turn attack. The user gathers light, then blasts a bundled beam.',
  },
  // Electric
  thunder_shock: {
    id: 'thunder_shock', name: 'Thunder Shock', type: 'Electric', power: 40, accuracy: 100,
    pp: 30, maxPP: 30, category: 'Special', description: 'A jolt of electricity crashes down on the target to inflict damage. May cause Paralysis.',
    effect: 'Paralysis',
  },
  thunderbolt: {
    id: 'thunderbolt', name: 'Thunderbolt', type: 'Electric', power: 90, accuracy: 100,
    pp: 15, maxPP: 15, category: 'Special', description: 'A strong electric blast crashes down on the target. May cause Paralysis.',
    effect: 'Paralysis',
  },
  thunder: {
    id: 'thunder', name: 'Thunder', type: 'Electric', power: 110, accuracy: 70,
    pp: 10, maxPP: 10, category: 'Special', description: 'A wicked thunderbolt is dropped on the target to inflict damage. May cause Paralysis.',
    effect: 'Paralysis',
  },
  // Ice
  ice_punch: {
    id: 'ice_punch', name: 'Ice Punch', type: 'Ice', power: 75, accuracy: 100,
    pp: 15, maxPP: 15, category: 'Physical', description: 'The target is punched with an icy fist. May Freeze.',
    effect: 'Freeze',
  },
  blizzard: {
    id: 'blizzard', name: 'Blizzard', type: 'Ice', power: 110, accuracy: 70,
    pp: 5, maxPP: 5, category: 'Special', description: 'A howling blizzard is summoned to strike opposing Pokemon. May Freeze.',
    effect: 'Freeze',
  },
  // Fighting
  low_kick: {
    id: 'low_kick', name: 'Low Kick', type: 'Fighting', power: 50, accuracy: 100,
    pp: 20, maxPP: 20, category: 'Physical', description: 'A powerful low kick that makes the target fall over.',
  },
  close_combat: {
    id: 'close_combat', name: 'Close Combat', type: 'Fighting', power: 120, accuracy: 100,
    pp: 5, maxPP: 5, category: 'Physical', description: 'The user fights the target up close without guarding itself.',
  },
  // Poison
  poison_sting: {
    id: 'poison_sting', name: 'Poison Sting', type: 'Poison', power: 15, accuracy: 100,
    pp: 35, maxPP: 35, category: 'Physical', description: 'The user stabs the target with a toxic spike. May Poison.',
    effect: 'Poison',
  },
  sludge_bomb: {
    id: 'sludge_bomb', name: 'Sludge Bomb', type: 'Poison', power: 90, accuracy: 100,
    pp: 10, maxPP: 10, category: 'Special', description: 'Unsanitary sludge is hurled at the target. May Poison.',
    effect: 'Poison',
  },
  // Psychic
  confusion: {
    id: 'confusion', name: 'Confusion', type: 'Psychic', power: 50, accuracy: 100,
    pp: 25, maxPP: 25, category: 'Special', description: 'The target is hit by a weak telekinetic force. May Confuse.',
    effect: 'Confusion',
  },
  psychic: {
    id: 'psychic', name: 'Psychic', type: 'Psychic', power: 90, accuracy: 100,
    pp: 10, maxPP: 10, category: 'Special', description: 'The target is hit by a strong telekinetic force. May lower Sp. Def.',
  },
  // Rock
  rock_throw: {
    id: 'rock_throw', name: 'Rock Throw', type: 'Rock', power: 50, accuracy: 90,
    pp: 15, maxPP: 15, category: 'Physical', description: 'The user picks up and throws a small rock at the target.',
  },
  rock_blast: {
    id: 'rock_blast', name: 'Rock Blast', type: 'Rock', power: 25, accuracy: 90,
    pp: 10, maxPP: 10, category: 'Physical', description: 'The user hurls hard rocks at the target. Strikes 2-5 times.',
  },
  // Ghost
  shadow_ball: {
    id: 'shadow_ball', name: 'Shadow Ball', type: 'Ghost', power: 80, accuracy: 100,
    pp: 15, maxPP: 15, category: 'Special', description: 'The user hurls a shadowy blob at the target. May lower Sp. Def.',
  },
  // Dragon
  dragon_rage: {
    id: 'dragon_rage', name: 'Dragon Rage', type: 'Dragon', power: 40, accuracy: 100,
    pp: 10, maxPP: 10, category: 'Special', description: 'This attack hits the target with a shock wave of pure rage.',
  },
  // Status moves
  growl: {
    id: 'growl', name: 'Growl', type: 'Normal', power: 0, accuracy: 100,
    pp: 40, maxPP: 40, category: 'Status', description: 'The user growls in an endearing way, making opposing Pokemon less wary. Lowers Attack.',
  },
  sleep_powder: {
    id: 'sleep_powder', name: 'Sleep Powder', type: 'Grass', power: 0, accuracy: 75,
    pp: 15, maxPP: 15, category: 'Status', description: 'The user scatters a big cloud of sleep-inducing dust around the target.',
    effect: 'Sleep',
  },
}

export function getMoveById(id: string): Move | undefined {
  return MOVES[id]
}

export function getMovesById(ids: string[]): Move[] {
  return ids.map(id => MOVES[id]).filter(Boolean)
}
