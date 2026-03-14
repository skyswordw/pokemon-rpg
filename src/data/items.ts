import type { Item } from '../types'

export const ITEMS: Record<string, Item> = {
  pokeball: {
    id: 'pokeball', name: 'Poké Ball', type: 'pokeball',
    description: 'A device for catching wild Pokémon.',
    effect: { catchMultiplier: 1 },
  },
  great_ball: {
    id: 'great_ball', name: 'Great Ball', type: 'pokeball',
    description: 'A good, high-performance Ball that provides a higher Pokémon catch rate than a standard Poké Ball.',
    effect: { catchMultiplier: 1.5 },
  },
  ultra_ball: {
    id: 'ultra_ball', name: 'Ultra Ball', type: 'pokeball',
    description: 'An ultra-high-performance Ball that provides a higher Pokémon catch rate than a Great Ball.',
    effect: { catchMultiplier: 2 },
  },
  master_ball: {
    id: 'master_ball', name: 'Master Ball', type: 'pokeball',
    description: 'The best Ball with the ultimate performance. It will catch any wild Pokémon without fail.',
    effect: { catchMultiplier: 255 },
  },
  potion: {
    id: 'potion', name: 'Potion', type: 'potion',
    description: 'A spray-type medicine for treating wounds. It restores the HP of one Pokémon by 20 points.',
    effect: { healAmount: 20 },
  },
  super_potion: {
    id: 'super_potion', name: 'Super Potion', type: 'potion',
    description: 'A spray-type medicine for treating wounds. It restores the HP of one Pokémon by 50 points.',
    effect: { healAmount: 50 },
  },
  hyper_potion: {
    id: 'hyper_potion', name: 'Hyper Potion', type: 'potion',
    description: 'A spray-type medicine for treating wounds. It restores the HP of one Pokémon by 200 points.',
    effect: { healAmount: 200 },
  },
  max_potion: {
    id: 'max_potion', name: 'Max Potion', type: 'potion',
    description: 'A medicine that fully restores the max HP of a single Pokémon.',
    effect: { healAmount: 9999 },
  },
  oran_berry: {
    id: 'oran_berry', name: 'Oran Berry', type: 'berry',
    description: 'A Berry to be used in battle. Restores the HP of one Pokémon by 10 points.',
    effect: { healAmount: 10 },
  },
  sitrus_berry: {
    id: 'sitrus_berry', name: 'Sitrus Berry', type: 'berry',
    description: 'A Berry to be used in battle. Restores 25% of the user\'s max HP.',
    effect: { healAmount: 25 },
  },
  town_map: {
    id: 'town_map', name: 'Town Map', type: 'keyitem',
    description: 'A very convenient map that can be viewed anytime. It shows your present location and other places.',
    effect: {},
  },
}

export function getItemById(id: string): Item | undefined {
  return ITEMS[id]
}
