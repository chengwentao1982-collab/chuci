import type { MagicStat, MagicStatKey, QuestRule, StoreItem } from '../types/game';

export const HP_FULL = 100;
export const EXP_TO_NEXT_LEVEL = 100;
export const DEFAULT_DAILY_BUDGET = 128;
export const APP_VERSION = 'V2.0 Magic Academy MVP';

export const STAT_META: Record<MagicStatKey, Omit<MagicStat, 'value' | 'max'>> = {
  INT: { key: 'INT', label: '智慧', icon: '📘', accent: '#60a5fa' },
  STR: { key: 'STR', label: '战斗', icon: '⚔️', accent: '#fb7185' },
  CHA: { key: 'CHA', label: '社交', icon: '🌟', accent: '#facc15' },
  BIZ: { key: 'BIZ', label: '炼金', icon: '💎', accent: '#34d399' },
};

export const ZERO_STATS: MagicStat[] = (Object.keys(STAT_META) as MagicStatKey[]).map((key) => ({
  ...STAT_META[key],
  value: 0,
  max: 999,
}));

export const QUEST_RULES: Record<'S' | 'A' | 'B' | 'C', QuestRule> = {
  S: { tier: 'S', durationLabel: '≥ 2h', durationMin: 120, durationMax: Number.POSITIVE_INFINITY, onComplete: { exp: 100, gold: 200 }, onOverdue: { exp: 0, gold: 0, hpPenalty: 30 } },
  A: { tier: 'A', durationLabel: '1-2h', durationMin: 60, durationMax: 120, onComplete: { exp: 60, gold: 100 }, onOverdue: { exp: 0, gold: 0, hpPenalty: 20 } },
  B: { tier: 'B', durationLabel: '30-60m', durationMin: 30, durationMax: 60, onComplete: { exp: 30, gold: 50 }, onOverdue: { exp: 0, gold: 0, hpPenalty: 15 } },
  C: { tier: 'C', durationLabel: '< 30m', durationMin: 0, durationMax: 30, onComplete: { exp: 10, gold: 15 }, onOverdue: { exp: 0, gold: 0, hpPenalty: 5 } },
};

export const APP_NAV = [
  { id: 'home', label: '冒险', emoji: '🏰' },
  { id: 'quests', label: '委托', emoji: '📜' },
  { id: 'finance', label: '炼金', emoji: '🧪' },
  { id: 'store', label: '商店', emoji: '🛒' },
  { id: 'settings', label: '契约', emoji: '⚙️' },
] as const;

export const STORE_ITEMS: StoreItem[] = [
  { id: 'potion', name: '生命恢复药剂', price: 150, effect: '回满 HP' },
  { id: 'shield', name: '魔法护盾', price: 300, effect: '24 小时免死' },
];

export const FINANCE_TAGS = ['🍎日常生存', '⚔️备考进阶(如CET-6/0860)', '🏪Shangan运营', '📦电商选品', '🎉社交娱乐'];
