export type MagicStatKey = 'INT' | 'STR' | 'CHA' | 'BIZ';
export type QuestCategory = 'daily' | 'bounty' | 'dailies' | 'bounties';
export type QuestTier = 'S' | 'A' | 'B' | 'C';
export type QuestStatus = 'available' | 'in_progress' | 'completed' | 'overdue';
export type QuestAction = 'start' | 'complete' | 'overdue';
export type FinanceType = 'expense' | 'income';

export interface MagicStat {
  key: MagicStatKey;
  label: string;
  value: number;
  max: number;
  icon?: string;
  accent: string;
}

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
  stat?: MagicStatKey;
  description?: string;
  status: QuestStatus;
  dueAt?: string;
  reward: QuestReward;
  icon?: string;
  originNoteId?: string;
  streak?: number;
  lastCompletedAt?: string;
  createdAt?: string;
}

export interface RawNote {
  id: string;
  text: string;
  status: 'raw';
  createdAt?: string;
}

export interface MagicNote {
  id: string;
  title: string;
  content: string;
  createdAt?: string;
  tint: 'sun' | 'rose' | 'mint';
}

export interface FinanceEntry {
  id: string;
  label: string;
  amount: number;
  type?: FinanceType;
  memo?: string;
  tags?: string[];
  createdAt?: string;
  category: 'food' | 'transport' | 'subscription' | 'magic';
}

export interface StoreItem {
  id: 'potion' | 'shield';
  name: string;
  price: number;
  effect: string;
}

export interface CustomReward {
  id: string;
  name: string;
  cost: number;
  emoji: string;
  createdAt?: string;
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

export interface PingStatus {
  ok: boolean;
  message: string;
  at: string;
}

export interface ContractConfig {
  webhookUrl: string;
  token: string;
  lastPing?: PingStatus | null;
}

export interface GameSystemState {
  lastDailyResetAt: string;
  lastSavedAt?: string;
  lastKnownHp?: number;
}

export interface GameSnapshot {
  profile: UserProfile;
  stats: MagicStat[];
  quests: Quest[];
  rawNotes: RawNote[];
  notes: MagicNote[];
  financeEntries: FinanceEntry[];
  dailyBudget: number;
  customRewards: CustomReward[];
  contract: ContractConfig;
  system: GameSystemState;
}

export interface WebhookPayload {
  timestamp: string;
  total_exp_gained: number;
  total_gold_balance: number;
  total_expense_today: number;
  completed_tasks_count: number;
}



