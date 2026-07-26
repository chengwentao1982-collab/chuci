import type { GameSnapshot } from '../types/game';

export const MOCK_GAME_SNAPSHOT: GameSnapshot = {
  profile: {
    name: '艾琳·星辉',
    level: 7,
    exp: 64,
    expToNextLevel: 100,
    hp: 82,
    maxHp: 100,
    gold: 480,
    shieldUntil: null,
  },
  stats: [
    { key: 'INT', label: '智慧', value: 84, max: 100, accent: 'from-cyan-300 to-blue-500' },
    { key: 'STR', label: '战斗', value: 63, max: 100, accent: 'from-emerald-300 to-green-600' },
    { key: 'CHA', label: '社交', value: 71, max: 100, accent: 'from-fuchsia-300 to-violet-600' },
    { key: 'BIZ', label: '炼金', value: 58, max: 100, accent: 'from-amber-300 to-yellow-500' },
  ],
  quests: [
    {
      id: 'dq-001',
      title: '晨间咒语背诵',
      category: 'dailies',
      tier: 'C',
      description: '复习 20 分钟核心知识，点亮今日智慧星火。',
      status: 'available',
      reward: { exp: 10, gold: 15 },
      icon: '✨',
    },
    {
      id: 'bq-101',
      title: '深渊兽清剿',
      category: 'bounties',
      tier: 'A',
      description: '完成一项高强度任务，斩获金币与经验。',
      status: 'in_progress',
      dueAt: '2026-07-26 21:30',
      reward: { exp: 60, gold: 100 },
      icon: '⚔️',
    },
    {
      id: 'bq-102',
      title: '飞书账本整顿',
      category: 'bounties',
      tier: 'B',
      description: '整理近三日消费记录，保持炼金秩序。',
      status: 'overdue',
      dueAt: '2026-07-25 18:00',
      reward: { exp: 30, gold: 50, hpPenalty: 15 },
      icon: '🧾',
    },
  ],
  notes: [
    { id: 'n-1', title: '未炼化便签', content: '整理 PWA 离线缓存策略', createdAt: '10:10', tint: 'sun' },
    { id: 'n-2', title: '灵感碎片', content: '健身 45 分钟可作为 B 级委托', createdAt: '10:28', tint: 'mint' },
    { id: 'n-3', title: '社交咒语', content: '给一位朋友发送近况总结', createdAt: '昨日', tint: 'rose' },
  ],
  financeEntries: [
    { id: 'f-1', label: '魔法面包', amount: 18, category: 'food', createdAt: '08:10' },
    { id: 'f-2', label: '地铁传送', amount: 4, category: 'transport', createdAt: '09:05' },
    { id: 'f-3', label: '星辉会员', amount: 36, category: 'subscription', createdAt: '昨日 20:11' },
  ],
  dailyBudget: 128,
  contract: {
    webhookUrl: '',
    token: '',
  },
  system: {
    lastDailyResetAt: '2026-07-26',
  },
};
