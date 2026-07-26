import type { GameSnapshot } from '../types/game';
import { DEFAULT_DAILY_BUDGET, EXP_TO_NEXT_LEVEL, HP_FULL, ZERO_STATS } from '../constants/game';

const now = new Date().toISOString();

export const MOCK_GAME_SNAPSHOT: GameSnapshot = {
  profile: {
    name: '见习小巫师',
    level: 0,
    exp: 0,
    expToNextLevel: EXP_TO_NEXT_LEVEL,
    hp: HP_FULL,
    maxHp: HP_FULL,
    gold: 0,
    shieldUntil: null,
  },
  stats: ZERO_STATS.map((stat) => ({ ...stat })),
  quests: [],
  rawNotes: [],
  notes: [],
  financeEntries: [],
  dailyBudget: DEFAULT_DAILY_BUDGET,
  customRewards: [],
  contract: { webhookUrl: '', token: '', lastPing: null },
  system: { lastDailyResetAt: now, lastSavedAt: now, lastKnownHp: HP_FULL },
};
