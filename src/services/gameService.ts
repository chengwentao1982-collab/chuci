import { gameApi } from './api';
import { MOCK_GAME_SNAPSHOT } from '../mocks/game';
import { QUEST_RULES, STORE_ITEMS } from '../constants/game';
import type { GameSnapshot, MagicNote, Quest, QuestAction, QuestStatus, QuestTier, StoreItem, UserProfile } from '../types/game';

const LOGIN_SNAPSHOT_KEY = 'magic-academy-last-login-snapshot-v1';
const LOGIN_HP_KEY = 'magic-academy-last-login-hp-v1';
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const todayKey = () => new Date().toISOString().slice(0, 10);

const safeLocalStorage = {
  get(key: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // noop
    }
  },
};

function isRecentLoginSnapshot(snapshot: GameSnapshot | null): snapshot is GameSnapshot {
  return Boolean(snapshot && snapshot.profile && typeof snapshot.profile.hp === 'number');
}

function readLoginSnapshot(): GameSnapshot | null {
  const raw = safeLocalStorage.get(LOGIN_SNAPSHOT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as GameSnapshot;
  } catch {
    return null;
  }
}

function rememberLoginSnapshot(snapshot: GameSnapshot) {
  safeLocalStorage.set(LOGIN_SNAPSHOT_KEY, JSON.stringify(snapshot));
  safeLocalStorage.set(LOGIN_HP_KEY, String(snapshot.profile.hp));
}

function hasActiveShield(profile: UserProfile) {
  if (!profile.shieldUntil) return false;
  const parsed = Date.parse(profile.shieldUntil);
  return !Number.isNaN(parsed) && parsed > Date.now();
}

function normalizeShieldState(snapshot: GameSnapshot): GameSnapshot {
  if (!snapshot.profile.shieldUntil || hasActiveShield(snapshot.profile)) return snapshot;
  return { ...snapshot, profile: { ...snapshot.profile, shieldUntil: null } };
}

function resetDailyQuestsIfNeeded(snapshot: GameSnapshot): GameSnapshot {
  const currentDay = todayKey();
  if (snapshot.system.lastDailyResetAt === currentDay) return snapshot;
  return {
    ...snapshot,
    system: { ...snapshot.system, lastDailyResetAt: currentDay },
    quests: snapshot.quests.map((quest) => (quest.category === 'dailies' ? { ...quest, status: 'available' as QuestStatus } : quest)),
  };
}

function parseDueDate(dueAt?: string): number | null {
  if (!dueAt) return null;
  const parsed = new Date(dueAt.replace(' ', 'T'));
  const value = parsed.getTime();
  return Number.isNaN(value) ? null : value;
}

function applyHpPenalty(snapshot: GameSnapshot, penalty: number) {
  if (penalty <= 0 || snapshot.profile.hp <= 0) return snapshot;
  const next = clone(snapshot);
  const protectedByShield = hasActiveShield(next.profile);
  next.profile.hp = protectedByShield ? Math.max(1, next.profile.hp - penalty) : Math.max(0, next.profile.hp - penalty);
  return next;
}

function normalizeOverdueQuests(snapshot: GameSnapshot): GameSnapshot {
  const now = Date.now();
  let next = clone(snapshot);
  let hpPenalty = 0;
  next.quests = next.quests.map((quest) => {
    if (quest.category !== 'bounties' || quest.status === 'completed' || quest.status === 'overdue') return quest;
    const due = parseDueDate(quest.dueAt);
    if (due === null || due > now) return quest;
    hpPenalty += quest.reward.hpPenalty ?? QUEST_RULES[quest.tier].onOverdue.hpPenalty ?? 0;
    return { ...quest, status: 'overdue' };
  });
  if (hpPenalty > 0) next = applyHpPenalty(next, hpPenalty);
  return next;
}

function recalculateLevel(profileHp: number, profileExp: number) {
  let level = MOCK_GAME_SNAPSHOT.profile.level;
  let exp = profileExp;
  const expToNextLevel = MOCK_GAME_SNAPSHOT.profile.expToNextLevel;
  while (exp >= expToNextLevel) {
    exp -= expToNextLevel;
    level += 1;
  }
  return { level, exp, expToNextLevel, hp: profileHp };
}

function applyRewardGate(snapshot: GameSnapshot, rewardExp: number, rewardGold: number) {
  if (snapshot.profile.hp <= 0) return snapshot;
  const next = clone(snapshot);
  next.profile.gold += rewardGold;
  next.profile.exp += rewardExp;
  const levelled = recalculateLevel(next.profile.hp, next.profile.exp);
  next.profile.level = levelled.level;
  next.profile.exp = levelled.exp;
  next.profile.expToNextLevel = levelled.expToNextLevel;
  return next;
}

function setQuestStatus(snapshot: GameSnapshot, questId: string, status: QuestStatus): GameSnapshot {
  const next = clone(snapshot);
  next.quests = next.quests.map((quest) => (quest.id === questId ? { ...quest, status } : quest));
  return next;
}

function findStoreItem(itemId: StoreItem['id']) {
  return STORE_ITEMS.find((item) => item.id === itemId) ?? null;
}

export async function bootGameSession(): Promise<{ snapshot: GameSnapshot; backlash: boolean; previousSnapshot: GameSnapshot | null }> {
  const loaded = normalizeShieldState(normalizeOverdueQuests(resetDailyQuestsIfNeeded(await gameApi.getSnapshot())));
  const previousSnapshot = readLoginSnapshot();
  const previousHp = previousSnapshot?.profile.hp ?? null;
  const backlash = previousHp !== null && loaded.profile.hp < previousHp;
  rememberLoginSnapshot(loaded);
  if (loaded !== MOCK_GAME_SNAPSHOT) await gameApi.saveSnapshot(loaded);
  return { snapshot: loaded, backlash, previousSnapshot: isRecentLoginSnapshot(previousSnapshot) ? previousSnapshot : null };
}

export async function persistSnapshot(snapshot: GameSnapshot): Promise<GameSnapshot> {
  return gameApi.saveSnapshot(snapshot);
}

export async function updateContractSettings(webhookUrl: string, token: string): Promise<GameSnapshot> {
  return gameApi.updateContract(webhookUrl, token);
}

export function resolveQuestAction(snapshot: GameSnapshot, questId: string, action: QuestAction): GameSnapshot {
  const quest = snapshot.quests.find((item) => item.id === questId);
  if (!quest) return snapshot;
  let next = clone(snapshot);
  const activeQuest = next.quests.find((item) => item.id === questId);
  if (!activeQuest) return next;

  if (action === 'start' && activeQuest.status === 'available') return setQuestStatus(next, questId, 'in_progress');

  if (action === 'complete' && (activeQuest.status === 'in_progress' || activeQuest.status === 'available')) {
    next = setQuestStatus(next, questId, 'completed');
    return applyRewardGate(next, activeQuest.reward.exp, activeQuest.reward.gold);
  }

  if (action === 'overdue' && activeQuest.category === 'bounties' && activeQuest.status !== 'completed') {
    next = setQuestStatus(next, questId, 'overdue');
    const penalty = activeQuest.reward.hpPenalty ?? QUEST_RULES[activeQuest.tier].onOverdue.hpPenalty ?? 0;
    return applyHpPenalty(next, penalty);
  }

  return snapshot;
}

export function convertNoteToBounty(snapshot: GameSnapshot, note: MagicNote): GameSnapshot {
  const tier: QuestTier = note.content.length + note.title.length >= 110 ? 'A' : note.content.length + note.title.length >= 75 ? 'B' : 'C';
  const rule = QUEST_RULES[tier];
  const due = new Date();
  due.setHours(due.getHours() + (tier === 'A' ? 18 : tier === 'B' ? 12 : 8));
  const bounty: Quest = {
    id: `bounty-${note.id}`,
    title: note.title,
    category: 'bounties',
    tier,
    description: note.content,
    status: 'available',
    dueAt: due.toLocaleString('zh-CN', { hour12: false }),
    reward: rule.onComplete,
    icon: tier === 'A' ? '⚔️' : tier === 'B' ? '🧾' : '📜',
    originNoteId: note.id,
  };
  return { ...snapshot, notes: snapshot.notes.filter((item) => item.id !== note.id), quests: [bounty, ...snapshot.quests] };
}

export function applyScratchReward(snapshot: GameSnapshot, bizExp: number, gold: number): GameSnapshot {
  if (snapshot.profile.hp <= 0) return snapshot;
  const next = clone(snapshot);
  next.profile.gold += gold;
  next.stats = next.stats.map((stat) => (stat.key === 'BIZ' ? { ...stat, value: Math.min(stat.max, stat.value + bizExp) } : stat));
  return next;
}

export function purchaseStoreItem(snapshot: GameSnapshot, itemId: StoreItem['id']): GameSnapshot {
  const item = findStoreItem(itemId);
  if (!item || snapshot.profile.gold < item.price) return snapshot;
  const next = clone(snapshot);
  next.profile.gold -= item.price;
  if (itemId === 'potion') next.profile.hp = next.profile.maxHp;
  if (itemId === 'shield') next.profile.shieldUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  return next;
}
