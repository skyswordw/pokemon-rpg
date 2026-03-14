import type { MapData, Tile, NPC } from '../../types'

// Tile indices - same set as town
// 0 = path, 1 = grass, 2 = wall, 3 = water, 4 = tall_grass, 5 = door, 6 = warp

const TILE_SET: Tile[] = [
  { type: 'path',       walkable: true,  triggersEncounter: false }, // 0
  { type: 'grass',      walkable: true,  triggersEncounter: false }, // 1
  { type: 'wall',       walkable: false, triggersEncounter: false }, // 2
  { type: 'water',      walkable: false, triggersEncounter: false }, // 3
  { type: 'tall_grass', walkable: true,  triggersEncounter: true  }, // 4
  { type: 'door',       walkable: true,  triggersEncounter: false }, // 5
  { type: 'warp',       walkable: true,  triggersEncounter: false }, // 6
]

// Route 1: 20x15 — primarily tall grass with a dirt path through the middle
// Wild Pokemon appear in tile type 4 (tall_grass)
const TILES: number[][] = [
  [2, 2, 2, 2, 2, 2, 2, 2, 6, 6, 6, 6, 2, 2, 2, 2, 2, 2, 2, 2], // row  0: north exit to Viridian City
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row  1
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row  2
  [2, 4, 4, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 2], // row  3
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row  4
  [2, 4, 4, 1, 1, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 1, 1, 4, 4, 2], // row  5: clearings
  [2, 4, 4, 1, 1, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 1, 1, 4, 4, 2], // row  6
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row  7
  [2, 4, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 2], // row  8
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row  9
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row 10
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row 11
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row 12
  [2, 4, 4, 4, 4, 4, 4, 4, 0, 0, 0, 0, 4, 4, 4, 4, 4, 4, 4, 2], // row 13: south border (town warp target)
  [2, 2, 2, 2, 2, 2, 2, 2, 6, 6, 6, 6, 2, 2, 2, 2, 2, 2, 2, 2], // row 14: south warp back to town
]

// Wild encounter table for this route
export const ROUTE1_ENCOUNTERS = [
  { speciesId: 1,  minLevel: 3, maxLevel: 5,  weight: 20  }, // Bulbasaur
  { speciesId: 4,  minLevel: 3, maxLevel: 5,  weight: 20  }, // Charmander
  { speciesId: 7,  minLevel: 3, maxLevel: 5,  weight: 20  }, // Squirtle
  { speciesId: 25, minLevel: 3, maxLevel: 6,  weight: 15  }, // Pikachu
  { speciesId: 39, minLevel: 3, maxLevel: 5,  weight: 15  }, // Jigglypuff
  { speciesId: 63, minLevel: 2, maxLevel: 4,  weight: 10  }, // Abra
]

const NPCS: NPC[] = [
  {
    id: 'trainer_jake',
    name: 'Trainer Jake',
    position: { x: 9, y: 7 },
    direction: 'down',
    dialogueId: 'trainer_jake_challenge',
    sprite: '🧑',
  },
]

export const route1Map: MapData = {
  id: 'route_1',
  name: 'Route 1',
  width: 20,
  height: 15,
  tiles: TILES,
  tileSet: TILE_SET,
  npcs: NPCS,
  warps: [
    { x: 8,  y: 14, targetMap: 'pallet_town', targetX: 8,  targetY: 1 },
    { x: 9,  y: 14, targetMap: 'pallet_town', targetX: 9,  targetY: 1 },
    { x: 10, y: 14, targetMap: 'pallet_town', targetX: 10, targetY: 1 },
    { x: 11, y: 14, targetMap: 'pallet_town', targetX: 11, targetY: 1 },
    { x: 8,  y: 0,  targetMap: 'viridian_city', targetX: 8,  targetY: 13 },
    { x: 9,  y: 0,  targetMap: 'viridian_city', targetX: 9,  targetY: 13 },
    { x: 10, y: 0,  targetMap: 'viridian_city', targetX: 10, targetY: 13 },
    { x: 11, y: 0,  targetMap: 'viridian_city', targetX: 11, targetY: 13 },
  ],
  music: 'route_1',
}
