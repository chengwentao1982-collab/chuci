import { QUEST_RULES } from '../constants/game';
import type { MagicNote, Quest, QuestTier } from '../types/game';

const TIER_ORDER: QuestTier[] = ['C', 'B', 'A', 'S'];

export function inferQuestTierFromNote(note: MagicNote): QuestTier {
  const lengthScore = note.content.length + note.title.length;
  if (lengthScore >= 110) return 'A';
  if (lengthScore >= 75) return 'B';
  return 'C';
}

export function buildBountyFromNote(note: MagicNote): Quest {
  const tier = inferQuestTierFromNote(note);
  const rule = QUEST_RULES[tier];
  const due = new Date();
  due.setHours(due.getHours() + (tier === 'A' ? 18 : tier === 'B' ? 12 : 8));

  return {
    id: `bounty-${note.id}`,
    title: note.title,
    category: 'bounties',
    tier,
    description: note.content,
    status: 'available',
    dueAt: due.toLocaleString('zh-CN', { hour12: false }),
    reward: rule.onComplete,
    icon: tier === 'A' ? '⚔️' : tier === 'B' ? '🪄' : '📜',
    originNoteId: note.id,
  };
}

export function sortQuestTiers(a: QuestTier, b: QuestTier): number {
  return TIER_ORDER.indexOf(a) - TIER_ORDER.indexOf(b);
}
