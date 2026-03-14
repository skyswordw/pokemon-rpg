import type { DialogueNode } from '../../types/game'

// Dialogue script registry: dialogueId -> DialogueNode[]
export const dialogueScripts: Record<string, DialogueNode[]> = {

  // ─── 1. Professor Oak ────────────────────────────────────────────────────────
  // Gives player their first Pokémon and triggers the beginner quest
  professor_oak: [
    {
      id: 'oak_start',
      speaker: '老橡树教授',
      text: '欢迎来到宝可梦的世界！我是橡树教授，专门研究宝可梦。',
      next: 'oak_question',
    },
    {
      id: 'oak_question',
      speaker: '老橡树教授',
      text: '你就是新来的训练师吧？我准备了三只宝可梦，你可以选择一只作为你的伙伴。',
      choices: [
        { text: '我准备好了！', next: 'oak_choose' },
        { text: '等一下，再想想…', next: 'oak_wait' },
      ],
    },
    {
      id: 'oak_wait',
      speaker: '老橡树教授',
      text: '不用着急，慢慢来。三只宝可梦都在这里等你。',
      next: 'oak_question',
    },
    {
      id: 'oak_choose',
      speaker: '老橡树教授',
      text: '好！妙蛙种子、小火龙、杰尼龟……你想选哪一只？',
      choices: [
        { text: '妙蛙种子（草系）', next: 'oak_give_bulbasaur' },
        { text: '小火龙（火系）', next: 'oak_give_charmander' },
        { text: '杰尼龟（水系）', next: 'oak_give_squirtle' },
      ],
    },
    {
      id: 'oak_give_bulbasaur',
      speaker: '老橡树教授',
      text: '妙蛙种子！稳健的选择。它的草系技能对水、地面系非常有效。好好对待它！',
      action: { type: 'give_pokemon', payload: { speciesId: 1, level: 5 } },
      next: 'oak_quest_start',
    },
    {
      id: 'oak_give_charmander',
      speaker: '老橡树教授',
      text: '小火龙！充满斗志的选择。它的火焰会随着你们的羁绊越燃越旺！',
      action: { type: 'give_pokemon', payload: { speciesId: 4, level: 5 } },
      next: 'oak_quest_start',
    },
    {
      id: 'oak_give_squirtle',
      speaker: '老橡树教授',
      text: '杰尼龟！坚韧的选择。它的水炮能冲破一切障碍！',
      action: { type: 'give_pokemon', payload: { speciesId: 7, level: 5 } },
      next: 'oak_quest_start',
    },
    {
      id: 'oak_quest_start',
      speaker: '老橡树教授',
      text: '现在你有了自己的伙伴。作为交换，能帮我完成图鉴吗？先从附近的草丛开始探索吧！',
      action: { type: 'complete_quest', payload: { questId: 'quest_starter', objectiveId: 'talk_professor' } },
      next: 'oak_end',
    },
    {
      id: 'oak_end',
      speaker: '老橡树教授',
      text: '随时回来找我，我会给你建议的。祝旅途顺利！',
    },
  ],

  // ─── 2. 镇上居民 A（Martha）─────────────────────────────────────────────────
  // 普通对话，给玩家道具提示
  resident_martha: [
    {
      id: 'martha_start',
      speaker: '玛莎奶奶',
      text: '哦，是新来的训练师吗？欢迎来到青橡镇！',
      next: 'martha_tip',
    },
    {
      id: 'martha_tip',
      speaker: '玛莎奶奶',
      text: '小建议：如果你的宝可梦受伤了，记得去宝可梦中心治疗，那里是免费的哟！',
      next: 'martha_item_hint',
    },
    {
      id: 'martha_item_hint',
      speaker: '玛莎奶奶',
      text: '对了，草丛里有时候会藏着宝贝。多走走，说不定能找到树果或药水！',
      choices: [
        { text: '谢谢您！', next: 'martha_bye' },
        { text: '哪里有道具商店？', next: 'martha_shop_hint' },
      ],
    },
    {
      id: 'martha_shop_hint',
      speaker: '玛莎奶奶',
      text: '往东走就是商店，老板人很好。新训练师有九折优惠呢！',
      next: 'martha_bye',
    },
    {
      id: 'martha_bye',
      speaker: '玛莎奶奶',
      text: '好好照顾你的宝可梦，它们会成为你最好的朋友的！',
    },
  ],

  // ─── 3. 镇上居民 B（Tom）─────────────────────────────────────────────────────
  // 有条件对话：获得徽章后说不同的话
  resident_tom: [
    {
      id: 'tom_no_badge',
      speaker: '汤姆',
      text: '你好，旅行者。青橡镇道馆馆主可厉害了，据说没几个训练师能赢她。',
      next: 'tom_challenge',
      condition: 'no_badge_0',
    },
    {
      id: 'tom_has_badge',
      speaker: '汤姆',
      text: '哇，你真的赢了道馆馆主？！你太厉害了！听说下个城市的道馆更难…',
      next: 'tom_next_hint',
      condition: 'has_badge_0',
    },
    {
      id: 'tom_challenge',
      speaker: '汤姆',
      text: '你打算挑战道馆吗？最好先多练练，道馆在镇子北边。',
      choices: [
        { text: '谢谢提示！', next: 'tom_bye' },
        { text: '有什么弱点吗？', next: 'tom_weakness' },
      ],
    },
    {
      id: 'tom_weakness',
      speaker: '汤姆',
      text: '她用的是岩石系宝可梦。草系和水系技能很克制！',
      next: 'tom_bye',
    },
    {
      id: 'tom_next_hint',
      speaker: '汤姆',
      text: '银杏城在往东的路上，那里的道馆馆主专用水系宝可梦。电系克制水系，加油！',
      next: 'tom_bye',
    },
    {
      id: 'tom_bye',
      speaker: '汤姆',
      text: '加油吧，训练师！期待你的好消息。',
    },
  ],

  // ─── 4. 路上训练师（Rival）────────────────────────────────────────────────────
  // 触发战斗
  trainer_rival: [
    {
      id: 'rival_approach',
      speaker: '竞争对手小明',
      text: '嘿，你也是橡树教授的学生？我早就拿到宝可梦了，比你快多了！',
      next: 'rival_taunt',
    },
    {
      id: 'rival_taunt',
      speaker: '竞争对手小明',
      text: '来战一场吧！我要证明我的宝可梦比你的强！',
      choices: [
        { text: '好，我接受挑战！', next: 'rival_battle_start' },
        { text: '我现在不想打。', next: 'rival_refuse' },
      ],
    },
    {
      id: 'rival_refuse',
      speaker: '竞争对手小明',
      text: '哼，怂了？那就等你准备好了再来找我！',
    },
    {
      id: 'rival_battle_start',
      speaker: '竞争对手小明',
      text: '好！别后悔哦！',
      action: { type: 'start_battle', payload: { trainerId: 'rival_01', trainerName: '竞争对手小明' } },
    },
    {
      id: 'rival_after_loss',
      speaker: '竞争对手小明',
      text: '……这次你赢了。但我会更强回来的！',
    },
    {
      id: 'rival_after_win',
      speaker: '竞争对手小明',
      text: '哈哈，我赢了！要多练练再来挑战我！',
    },
  ],

  // ─── Trainer Jake（Route 1 trainer）──────────────────────────────────────────
  trainer_jake_challenge: [
    {
      id: 'jake_greet',
      speaker: 'Trainer Jake',
      text: 'Hey there! You look like a rookie trainer. Let\'s test your skills!',
      choices: [
        { text: 'I accept!', next: 'jake_battle' },
        { text: 'Not now.', next: 'jake_refuse' },
      ],
    },
    {
      id: 'jake_battle',
      speaker: 'Trainer Jake',
      text: 'That\'s the spirit! Here we go!',
      action: { type: 'start_battle', payload: { trainerId: 'jake_01', trainerName: 'Trainer Jake' } },
    },
    {
      id: 'jake_refuse',
      speaker: 'Trainer Jake',
      text: 'Come back when you\'re ready to battle!',
    },
  ],

  // ─── 5. 商店老板（Shopkeeper）────────────────────────────────────────────────
  // 可以购买物品
  shopkeeper: [
    {
      id: 'shop_greeting',
      speaker: '商店老板阿福',
      text: '欢迎光临！今天想买点什么？我们有药水、精灵球、解毒药…应有尽有！',
      choices: [
        { text: '买药水（x1, ¥300）', next: 'shop_buy_potion' },
        { text: '买精灵球（x1, ¥200）', next: 'shop_buy_pokeball' },
        { text: '买解毒药（x1, ¥100）', next: 'shop_buy_antidote' },
        { text: '随便看看', next: 'shop_browse' },
        { text: '不了，再见', next: 'shop_bye' },
      ],
    },
    {
      id: 'shop_buy_potion',
      speaker: '商店老板阿福',
      text: '药水一瓶 ¥300，可以恢复宝可梦 20 点 HP。要来一瓶吗？',
      choices: [
        { text: '确认购买', next: 'shop_confirm_potion' },
        { text: '再想想', next: 'shop_greeting' },
      ],
    },
    {
      id: 'shop_confirm_potion',
      speaker: '商店老板阿福',
      text: '谢谢惠顾！这是您的药水。',
      action: { type: 'give_item', payload: { itemId: 'potion', quantity: 1, cost: 300 } },
      next: 'shop_more',
    },
    {
      id: 'shop_buy_pokeball',
      speaker: '商店老板阿福',
      text: '精灵球一颗 ¥200，用来捕捉野生宝可梦。要吗？',
      choices: [
        { text: '确认购买', next: 'shop_confirm_pokeball' },
        { text: '再想想', next: 'shop_greeting' },
      ],
    },
    {
      id: 'shop_confirm_pokeball',
      speaker: '商店老板阿福',
      text: '谢谢！接好啦！',
      action: { type: 'give_item', payload: { itemId: 'pokeball', quantity: 1, cost: 200 } },
      next: 'shop_more',
    },
    {
      id: 'shop_buy_antidote',
      speaker: '商店老板阿福',
      text: '解毒药 ¥100，可以解除宝可梦的中毒状态。要吗？',
      choices: [
        { text: '确认购买', next: 'shop_confirm_antidote' },
        { text: '再想想', next: 'shop_greeting' },
      ],
    },
    {
      id: 'shop_confirm_antidote',
      speaker: '商店老板阿福',
      text: '好的！给您解毒药。',
      action: { type: 'give_item', payload: { itemId: 'antidote', quantity: 1, cost: 100 } },
      next: 'shop_more',
    },
    {
      id: 'shop_browse',
      speaker: '商店老板阿福',
      text: '随便看看！有需要就叫我。对了，我们最近刚进了一批新鲜树果，很抢手的！',
      next: 'shop_greeting',
    },
    {
      id: 'shop_more',
      speaker: '商店老板阿福',
      text: '还需要别的吗？',
      choices: [
        { text: '继续购物', next: 'shop_greeting' },
        { text: '不用了，谢谢', next: 'shop_bye' },
      ],
    },
    {
      id: 'shop_bye',
      speaker: '商店老板阿福',
      text: '欢迎下次再来！祝旅途愉快！',
    },
  ],
}
