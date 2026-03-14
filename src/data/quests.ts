import type { Quest } from '../types/game'

export const questsData: Quest[] = [
  // ─── Quest 1: 新手任务 ────────────────────────────────────────────────────────
  {
    id: 'quest_starter',
    name: '踏上旅途',
    description: '前往橡树教授的研究所，从他那里领取你的第一只宝可梦，开启你的训练师之旅！',
    status: 'active',
    objectives: [
      {
        id: 'talk_professor',
        description: '与橡树教授对话',
        completed: false,
        type: 'talk',
        target: 'professor_oak',
        count: 1,
        current: 0,
      },
      {
        id: 'receive_pokemon',
        description: '从橡树教授处领取第一只宝可梦',
        completed: false,
        type: 'collect',
        target: 'starter_pokemon',
        count: 1,
        current: 0,
      },
    ],
    rewards: [
      { type: 'item', id: 'pokeball', amount: 5 },
      { type: 'item', id: 'potion', amount: 3 },
      { type: 'money', amount: 500 },
    ],
  },

  // ─── Quest 2: 收集任务 ────────────────────────────────────────────────────────
  {
    id: 'quest_catch_three',
    name: '初级收藏家',
    description: '橡树教授希望你帮助完成宝可梦图鉴。去草丛里捕捉3只不同种类的宝可梦吧！',
    status: 'inactive',
    objectives: [
      {
        id: 'catch_pokemon_1',
        description: '捕捉第 1 只宝可梦',
        completed: false,
        type: 'catch',
        target: 'any',
        count: 1,
        current: 0,
      },
      {
        id: 'catch_pokemon_2',
        description: '捕捉第 2 只宝可梦（不同种类）',
        completed: false,
        type: 'catch',
        target: 'any',
        count: 1,
        current: 0,
      },
      {
        id: 'catch_pokemon_3',
        description: '捕捉第 3 只宝可梦（不同种类）',
        completed: false,
        type: 'catch',
        target: 'any',
        count: 1,
        current: 0,
      },
    ],
    rewards: [
      { type: 'item', id: 'great_ball', amount: 3 },
      { type: 'money', amount: 1000 },
    ],
  },

  // ─── Quest 3: 战斗任务 ────────────────────────────────────────────────────────
  {
    id: 'quest_battle_five',
    name: '野外训练',
    description: '想要成为强大的训练师，必须从实战中学习。击败5只野生宝可梦，磨练你的战斗技巧！',
    status: 'inactive',
    objectives: [
      {
        id: 'defeat_wild_pokemon',
        description: '击败野生宝可梦',
        completed: false,
        type: 'battle',
        target: 'wild',
        count: 5,
        current: 0,
      },
    ],
    rewards: [
      { type: 'money', amount: 800 },
      { type: 'item', id: 'potion', amount: 5 },
    ],
  },
]
