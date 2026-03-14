import type { PokemonSpecies } from '../types'

export const POKEMON_SPECIES: Record<number, PokemonSpecies> = {
  1: {
    id: 1, name: 'Bulbasaur', types: ['Grass', 'Poison'],
    baseStats: { hp: 45, attack: 49, defense: 49, spAttack: 65, spDefense: 65, speed: 45 },
    moves: ['tackle', 'growl', 'vine_whip', 'razor_leaf', 'sleep_powder', 'solar_beam'],
    catchRate: 45, baseExp: 64, sprite: '🌱',
    description: 'A strange seed was planted on its back at birth. The plant sprouts and grows with this Pokémon.',
    evolutionLevel: 16, evolvesInto: 2,
  },
  2: {
    id: 2, name: 'Ivysaur', types: ['Grass', 'Poison'],
    baseStats: { hp: 60, attack: 62, defense: 63, spAttack: 80, spDefense: 80, speed: 60 },
    moves: ['tackle', 'vine_whip', 'razor_leaf', 'sleep_powder', 'solar_beam', 'sludge_bomb'],
    catchRate: 45, baseExp: 142, sprite: '🌿',
    description: 'When the bulb on its back grows large, it appears to lose the ability to stand on its hind legs.',
    evolutionLevel: 32, evolvesInto: 3,
  },
  3: {
    id: 3, name: 'Venusaur', types: ['Grass', 'Poison'],
    baseStats: { hp: 80, attack: 82, defense: 83, spAttack: 100, spDefense: 100, speed: 80 },
    moves: ['vine_whip', 'razor_leaf', 'sleep_powder', 'solar_beam', 'sludge_bomb'],
    catchRate: 45, baseExp: 236, sprite: '🌺',
    description: 'The plant blooms when it is absorbing solar energy. It stays on the move to seek sunlight.',
  },
  4: {
    id: 4, name: 'Charmander', types: ['Fire'],
    baseStats: { hp: 39, attack: 52, defense: 43, spAttack: 60, spDefense: 50, speed: 65 },
    moves: ['scratch', 'growl', 'ember', 'flamethrower', 'fire_blast'],
    catchRate: 45, baseExp: 62, sprite: '🔥',
    description: 'Obviously prefers hot places. When it rains, steam is said to spout from the tip of its tail.',
    evolutionLevel: 16, evolvesInto: 5,
  },
  5: {
    id: 5, name: 'Charmeleon', types: ['Fire'],
    baseStats: { hp: 58, attack: 64, defense: 58, spAttack: 80, spDefense: 65, speed: 80 },
    moves: ['scratch', 'ember', 'flamethrower', 'fire_blast', 'quick_attack'],
    catchRate: 45, baseExp: 142, sprite: '🦎',
    description: 'When it swings its burning tail, it elevates the temperature to unbearably high levels.',
    evolutionLevel: 36, evolvesInto: 6,
  },
  6: {
    id: 6, name: 'Charizard', types: ['Fire', 'Flying'],
    baseStats: { hp: 78, attack: 84, defense: 78, spAttack: 109, spDefense: 85, speed: 100 },
    moves: ['flamethrower', 'fire_blast', 'quick_attack', 'hyper_beam'],
    catchRate: 45, baseExp: 240, sprite: '🐉',
    description: 'It spits fire that is hot enough to melt boulders. It may cause forest fires by blowing flames.',
  },
  7: {
    id: 7, name: 'Squirtle', types: ['Water'],
    baseStats: { hp: 44, attack: 48, defense: 65, spAttack: 50, spDefense: 64, speed: 43 },
    moves: ['tackle', 'growl', 'water_gun', 'surf', 'hydro_pump'],
    catchRate: 45, baseExp: 63, sprite: '🐢',
    description: 'After birth, its back swells and hardens into a shell. Powerfully sprays foam from its mouth.',
    evolutionLevel: 16, evolvesInto: 8,
  },
  8: {
    id: 8, name: 'Wartortle', types: ['Water'],
    baseStats: { hp: 59, attack: 63, defense: 80, spAttack: 65, spDefense: 80, speed: 58 },
    moves: ['water_gun', 'surf', 'hydro_pump', 'quick_attack'],
    catchRate: 45, baseExp: 142, sprite: '🐠',
    description: 'Often hides in water to stalk unwary prey. For swimming fast, it moves its ears to maintain balance.',
    evolutionLevel: 36, evolvesInto: 9,
  },
  9: {
    id: 9, name: 'Blastoise', types: ['Water'],
    baseStats: { hp: 79, attack: 83, defense: 100, spAttack: 85, spDefense: 105, speed: 78 },
    moves: ['water_gun', 'surf', 'hydro_pump', 'hyper_beam'],
    catchRate: 45, baseExp: 239, sprite: '🫧',
    description: 'A brutal Pokémon with pressurized water jets on its shell. They are used for high-speed tackles.',
  },
  25: {
    id: 25, name: 'Pikachu', types: ['Electric'],
    baseStats: { hp: 35, attack: 55, defense: 40, spAttack: 50, spDefense: 50, speed: 90 },
    moves: ['quick_attack', 'thunder_shock', 'thunderbolt', 'thunder'],
    catchRate: 190, baseExp: 112, sprite: '⚡',
    description: 'When several of these Pokémon gather, their electricity could build and cause lightning storms.',
  },
  26: {
    id: 26, name: 'Raichu', types: ['Electric'],
    baseStats: { hp: 60, attack: 90, defense: 55, spAttack: 90, spDefense: 80, speed: 110 },
    moves: ['quick_attack', 'thunderbolt', 'thunder', 'hyper_beam'],
    catchRate: 75, baseExp: 218, sprite: '🌩️',
    description: 'If its electric pouches run empty, it raises its tail to gather electricity from the atmosphere.',
  },
  39: {
    id: 39, name: 'Jigglypuff', types: ['Normal', 'Fairy'],
    baseStats: { hp: 115, attack: 45, defense: 20, spAttack: 45, spDefense: 25, speed: 20 },
    moves: ['tackle', 'growl', 'sleep_powder', 'hyper_beam'],
    catchRate: 170, baseExp: 95, sprite: '🎵',
    description: 'When it sings, it never pauses to breathe. If it is in a battle against an opponent that does not easily fall asleep, it cannot breathe.',
    evolutionLevel: 0, evolvesInto: 40,
  },
  40: {
    id: 40, name: 'Wigglytuff', types: ['Normal', 'Fairy'],
    baseStats: { hp: 140, attack: 70, defense: 45, spAttack: 85, spDefense: 50, speed: 45 },
    moves: ['tackle', 'hyper_beam', 'sleep_powder'],
    catchRate: 50, baseExp: 196, sprite: '🩷',
    description: 'The body is soft and rubbery. When angered, it will suck in air and inflate itself to an enormous size.',
  },
  63: {
    id: 63, name: 'Abra', types: ['Psychic'],
    baseStats: { hp: 25, attack: 20, defense: 15, spAttack: 105, spDefense: 55, speed: 90 },
    moves: ['confusion', 'psychic'],
    catchRate: 200, baseExp: 62, sprite: '🔮',
    description: 'Using its ability to read minds, it will identify impending danger and teleport to safety.',
    evolutionLevel: 16, evolvesInto: 64,
  },
  64: {
    id: 64, name: 'Kadabra', types: ['Psychic'],
    baseStats: { hp: 40, attack: 35, defense: 30, spAttack: 120, spDefense: 70, speed: 105 },
    moves: ['confusion', 'psychic', 'shadow_ball'],
    catchRate: 100, baseExp: 140, sprite: '🌀',
    description: 'It emits special alpha waves from its body that induce headaches just by being close to it.',
  },
  74: {
    id: 74, name: 'Geodude', types: ['Rock', 'Ground'],
    baseStats: { hp: 40, attack: 80, defense: 100, spAttack: 30, spDefense: 30, speed: 20 },
    moves: ['tackle', 'rock_throw', 'rock_blast'],
    catchRate: 255, baseExp: 60, sprite: '🪨',
    description: 'Found in fields and mountains. Mistaking them for boulders, people often step or trip on them.',
    evolutionLevel: 25, evolvesInto: 75,
  },
  75: {
    id: 75, name: 'Graveler', types: ['Rock', 'Ground'],
    baseStats: { hp: 55, attack: 95, defense: 115, spAttack: 45, spDefense: 45, speed: 35 },
    moves: ['rock_throw', 'rock_blast', 'tackle'],
    catchRate: 120, baseExp: 137, sprite: '🗿',
    description: 'Rolls down slopes to move. It rolls over any obstacle without slowing or changing its direction.',
  },
}

export function getSpeciesById(id: number): PokemonSpecies | undefined {
  return POKEMON_SPECIES[id]
}

export const ALL_SPECIES = Object.values(POKEMON_SPECIES)
