import type { CustomReward, FinanceEntry, FinanceType, GameSnapshot, MagicStatKey, Quest, QuestStatus, QuestTier, RawNote, WebhookPayload } from '../types/game';
import { FINANCE_TAGS, HP_FULL, QUEST_RULES, STAT_META } from '../constants/game';

export const makeId = (prefix: string) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function levelProfile(profile: GameSnapshot['profile']) {
  let exp = profile.exp;
  let level = profile.level;
  while (exp >= profile.expToNextLevel) {
    exp -= profile.expToNextLevel;
    level += 1;
  }
  return { ...profile, exp, level };
}

export function normalizeDailyReset(snapshot: GameSnapshot): GameSnapshot {
  const today = localDateKey();
  const last = localDateKey(new Date(snapshot.system.lastDailyResetAt));
  if (today === last) return snapshot;

  return {
    ...snapshot,
    quests: snapshot.quests.map((quest) => {
      if (quest.category !== 'daily' && quest.category !== 'dailies') return quest;
      const completedYesterday = quest.status === 'completed' && quest.lastCompletedAt && localDateKey(new Date(quest.lastCompletedAt)) === last;
      return {
        ...quest,
        category: 'daily',
        status: 'available' as QuestStatus,
        streak: completedYesterday ? (quest.streak ?? 0) + 1 : 0,
      };
    }),
    system: { ...snapshot.system, lastDailyResetAt: new Date().toISOString() },
  };
}

export function updateWizardName(snapshot: GameSnapshot, name: string): GameSnapshot {
  return { ...snapshot, profile: { ...snapshot.profile, name: name.trim() || '见习小巫师' } };
}

export function createRawNote(snapshot: GameSnapshot, text: string): GameSnapshot {
  const note: RawNote = { id: makeId('raw'), text: text.trim(), status: 'raw', createdAt: new Date().toISOString() };
  if (!note.text) return snapshot;
  return { ...snapshot, rawNotes: [note, ...snapshot.rawNotes] };
}

export function convertRawNote(snapshot: GameSnapshot, noteId: string, tier: QuestTier, stat: MagicStatKey, dueAt?: string): GameSnapshot {
  const note = snapshot.rawNotes.find((item) => item.id === noteId);
  if (!note) return snapshot;
  const rule = QUEST_RULES[tier];
  const quest: Quest = {
    id: makeId('quest'),
    title: note.text,
    category: 'bounty',
    tier,
    stat,
    description: '由魔法羽毛笔灵感便签炼化而来。',
    status: 'available',
    dueAt,
    reward: { ...rule.onComplete, hpPenalty: rule.onOverdue.hpPenalty },
    icon: STAT_META[stat].icon,
    originNoteId: note.id,
    createdAt: new Date().toISOString(),
  };
  return { ...snapshot, rawNotes: snapshot.rawNotes.filter((item) => item.id !== noteId), quests: [quest, ...snapshot.quests] };
}

export function addDailyQuest(snapshot: GameSnapshot, title: string, stat: MagicStatKey, tier: QuestTier = 'C'): GameSnapshot {
  const rule = QUEST_RULES[tier];
  const quest: Quest = {
    id: makeId('daily'),
    title: title.trim(),
    category: 'daily',
    tier,
    stat,
    description: '每日零点自动重置的修行。',
    status: 'available',
    reward: { ...rule.onComplete },
    icon: STAT_META[stat].icon,
    streak: 0,
    createdAt: new Date().toISOString(),
  };
  if (!quest.title) return snapshot;
  return { ...snapshot, quests: [quest, ...snapshot.quests] };
}

export function completeQuest(snapshot: GameSnapshot, questId: string) {
  let reward = { exp: 0, gold: 0 };
  const profileWeak = snapshot.profile.hp <= 0;
  const quests = snapshot.quests.map((quest) => {
    if (quest.id !== questId || quest.status === 'completed') return quest;
    if (!profileWeak) reward = { exp: quest.reward.exp, gold: quest.reward.gold };
    return { ...quest, status: 'completed' as QuestStatus, lastCompletedAt: new Date().toISOString() };
  });
  const target = snapshot.quests.find((quest) => quest.id === questId);
  const stats = target && !profileWeak
    ? snapshot.stats.map((stat) => (stat.key === (target.stat ?? 'INT') ? { ...stat, value: stat.value + reward.exp } : stat))
    : snapshot.stats;
  return {
    snapshot: { ...snapshot, quests, stats, profile: levelProfile({ ...snapshot.profile, exp: snapshot.profile.exp + reward.exp, gold: snapshot.profile.gold + reward.gold }) },
    reward,
  };
}

export function applyOverduePenalty(snapshot: GameSnapshot, questId: string): GameSnapshot {
  const quest = snapshot.quests.find((item) => item.id === questId);
  if (!quest || quest.category === 'daily' || quest.category === 'dailies') return snapshot;
  const shieldActive = snapshot.profile.shieldUntil ? new Date(snapshot.profile.shieldUntil).getTime() > Date.now() : false;
  const penalty = shieldActive ? 0 : quest.reward.hpPenalty ?? QUEST_RULES[quest.tier].onOverdue.hpPenalty ?? 0;
  return {
    ...snapshot,
    quests: snapshot.quests.map((item) => (item.id === questId ? { ...item, status: 'overdue' } : item)),
    profile: { ...snapshot.profile, hp: Math.max(0, snapshot.profile.hp - penalty) },
  };
}

export function addFinanceEntry(snapshot: GameSnapshot, input: { label: string; amount: number; type: FinanceType; memo?: string; tags: string[] }): GameSnapshot {
  const entry: FinanceEntry = {
    id: makeId('ledger'),
    label: input.label.trim() || '未命名魔法账单',
    amount: Math.max(0, Number(input.amount) || 0),
    type: input.type,
    memo: input.memo?.trim(),
    tags: input.tags.length ? input.tags : [FINANCE_TAGS[0]],
    createdAt: new Date().toISOString(),
    category: 'magic',
  };
  return { ...snapshot, financeEntries: [entry, ...snapshot.financeEntries] };
}

export function getTodayExpense(entries: FinanceEntry[]) {
  const today = localDateKey();
  return entries
    .filter((entry) => entry.type === 'expense' && localDateKey(new Date(entry.createdAt ?? Date.now())) === today)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

export function getCompletedToday(snapshot: GameSnapshot) {
  const today = localDateKey();
  return snapshot.quests.filter((quest) => quest.status === 'completed' && quest.lastCompletedAt && localDateKey(new Date(quest.lastCompletedAt)) === today).length;
}

export function applyScratchReward(snapshot: GameSnapshot, bizExp: number, gold: number): GameSnapshot {
  return {
    ...snapshot,
    profile: levelProfile({ ...snapshot.profile, exp: snapshot.profile.exp + bizExp, gold: snapshot.profile.gold + gold }),
    stats: snapshot.stats.map((stat) => (stat.key === 'BIZ' ? { ...stat, value: stat.value + bizExp } : stat)),
  };
}

export function createSettlementPayload(snapshot: GameSnapshot, bonusExp = 0): WebhookPayload {
  return {
    timestamp: new Date().toISOString(),
    total_exp_gained: bonusExp,
    total_gold_balance: snapshot.profile.gold,
    total_expense_today: getTodayExpense(snapshot.financeEntries),
    completed_tasks_count: getCompletedToday(snapshot),
  };
}

export function purchaseSystemItem(snapshot: GameSnapshot, id: 'potion' | 'shield'): GameSnapshot {
  const price = id === 'potion' ? 150 : 300;
  if (snapshot.profile.gold < price) return snapshot;
  if (id === 'potion') return { ...snapshot, profile: { ...snapshot.profile, gold: snapshot.profile.gold - price, hp: HP_FULL } };
  return { ...snapshot, profile: { ...snapshot.profile, gold: snapshot.profile.gold - price, shieldUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() } };
}

export function addCustomReward(snapshot: GameSnapshot, input: { name: string; cost: number; emoji: string }): GameSnapshot {
  const reward: CustomReward = { id: makeId('wish'), name: input.name.trim() || '神秘心愿', cost: Math.max(1, Number(input.cost) || 1), emoji: input.emoji.trim() || '🎁', createdAt: new Date().toISOString() };
  return { ...snapshot, customRewards: [reward, ...snapshot.customRewards] };
}

export function deleteCustomReward(snapshot: GameSnapshot, rewardId: string): GameSnapshot {
  return { ...snapshot, customRewards: snapshot.customRewards.filter((reward) => reward.id !== rewardId) };
}

export function purchaseCustomReward(snapshot: GameSnapshot, rewardId: string): GameSnapshot {
  const reward = snapshot.customRewards.find((item) => item.id === rewardId);
  if (!reward || snapshot.profile.gold < reward.cost) return snapshot;
  return { ...snapshot, profile: { ...snapshot.profile, gold: snapshot.profile.gold - reward.cost } };
}



