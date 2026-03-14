import type { MapData, Tile, NPC } from '../../types'

// Tile indices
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

// 20x15 town map
// Layout: town with buildings (walls), paths, a pond, and north exit
const TILES: number[][] = [
  [2, 2, 2, 2, 2, 2, 2, 2, 6, 6, 6, 6, 2, 2, 2, 2, 2, 2, 2, 2], // row  0: north wall + exit
  [2, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2], // row  1
  [2, 1, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 1, 2], // row  2: buildings
  [2, 1, 2, 5, 2, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 2, 5, 2, 1, 2], // row  3: building doors
  [2, 1, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 1, 2], // row  4
  [2, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2], // row  5
  [2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2], // row  6: main road
  [2, 1, 1, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0, 3, 3, 0, 0, 1, 1, 2], // row  7: ponds
  [2, 1, 1, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0, 3, 3, 0, 0, 1, 1, 2], // row  8
  [2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2], // row  9
  [2, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2], // row 10
  [2, 1, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 1, 2], // row 11: buildings
  [2, 1, 2, 5, 2, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 2, 5, 2, 1, 2], // row 12: building doors
  [2, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2], // row 13
  [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], // row 14: south wall
]

const NPCS: NPC[] = [
  {
    id: 'elder_oak',
    name: 'Elder Oak',
    position: { x: 9, y: 6 },
    direction: 'down',
    dialogueId: 'professor_oak',
    sprite: '👴',
  },
  {
    id: 'girl_mei',
    name: 'Mei',
    position: { x: 5, y: 5 },
    direction: 'right',
    dialogueId: 'resident_martha',
    sprite: '👧',
  },
  {
    id: 'shopkeeper',
    name: 'Shopkeeper',
    position: { x: 16, y: 3 },
    direction: 'down',
    dialogueId: 'shopkeeper',
    sprite: '🛒',
  },
]

export const townMap: MapData = {
  id: 'pallet_town',
  name: 'Pallet Town',
  width: 20,
  height: 15,
  tiles: TILES,
  tileSet: TILE_SET,
  npcs: NPCS,
  warps: [
    { x: 8,  y: 0, targetMap: 'route_1', targetX: 8,  targetY: 13 },
    { x: 9,  y: 0, targetMap: 'route_1', targetX: 9,  targetY: 13 },
    { x: 10, y: 0, targetMap: 'route_1', targetX: 10, targetY: 13 },
    { x: 11, y: 0, targetMap: 'route_1', targetX: 11, targetY: 13 },
  ],
  music: 'pallet_town',
}
