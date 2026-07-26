export type MagicStatKey = 'INT' | 'STR' | 'CHA' | 'BIZ';

export interface MagicStat {
  key: MagicStatKey;
  label: string;
  value: number;
  max: number;
  accent: string;
}

export type QuestCategory = 'dailies' | 'bounties';
export type QuestTier = 'S' | 'A' | 'B' | 'C';
export type QuestStatus = 'available' | 'in_progress' | 'completed' | 'overdue';
export type QuestAction = 'start' | 'complete' | 'overdue';

export interface QuestReward {
  exp: number;
  gold: number;
  hpPenalty?: number;
}

export interface QuestRule {
  tier: QuestTier;
  durationLabel: string;
  durationMin: number;
  durationMax: number;
  onComplete: QuestReward;
  onOverdue: QuestReward;
}

export interface Quest {
  id: string;
  title: string;
  category: QuestCategory;
  tier: QuestTier;
  description: string;
  status: QuestStatus;
  dueAt?: string;
  reward: QuestReward;
  icon: string;
  originNoteId?: string;
}

export interface MagicNote {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  tint: 'sun' | 'rose' | 'mint';
}

export interface FinanceEntry {
  id: string;
  label: string;
  amount: number;
  category: 'food' | 'transport' | 'subscription' | 'magic';
  createdAt: string;
}

export interface StoreItem {
  id: 'potion' | 'shield';
  name: string;
  price: number;
  effect: string;
}

export interface UserProfile {
  name: string;
  level: number;
  exp: number;
  expToNextLevel: number;
  hp: number;
  maxHp: number;
  gold: number;
  shieldUntil?: string | null;
}

export interface ContractConfig {
  webhookUrl: string;
  token: string;
}

export interface GameSystemState {
  lastDailyResetAt: string;
}

export interface GameSnapshot {
  profile: UserProfile;
  stats: MagicStat[];
  quests: Quest[];
  notes: MagicNote[];
  financeEntries: FinanceEntry[];
  dailyBudget: number;
  contract: ContractConfig;
  system: GameSystemState;
}
