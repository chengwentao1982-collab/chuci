import type { GameSnapshot, PingStatus, WebhookPayload } from '../types/game';
import { DEFAULT_DAILY_BUDGET, EXP_TO_NEXT_LEVEL, HP_FULL, ZERO_STATS } from '../constants/game';

export const STORAGE_KEY = 'magic-academy-snapshot-v2';
export const STORAGE_EVENT = 'magic-academy-storage-updated';
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function nowIso() {
  return new Date().toISOString();
}

export function createZeroSnapshot(): GameSnapshot {
  const now = nowIso();
  return {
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
}

function withDefaults(partial: Partial<GameSnapshot>): GameSnapshot {
  const zero = createZeroSnapshot();
  return {
    ...zero,
    ...partial,
    profile: { ...zero.profile, ...partial.profile },
    stats: Array.isArray(partial.stats) && partial.stats.length ? partial.stats.map((stat, index) => ({ ...zero.stats[index], ...stat })) : zero.stats,
    quests: Array.isArray(partial.quests) ? partial.quests : [],
    rawNotes: Array.isArray(partial.rawNotes) ? partial.rawNotes : [],
    notes: Array.isArray(partial.notes) ? partial.notes : [],
    financeEntries: Array.isArray(partial.financeEntries) ? partial.financeEntries : [],
    customRewards: Array.isArray(partial.customRewards) ? partial.customRewards : [],
    contract: { ...zero.contract, ...partial.contract },
    system: { ...zero.system, ...partial.system },
  };
}

function readLocalSnapshot(): GameSnapshot {
  if (typeof window === 'undefined') return createZeroSnapshot();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? withDefaults(JSON.parse(raw) as Partial<GameSnapshot>) : createZeroSnapshot();
  } catch {
    return createZeroSnapshot();
  }
}

function writeLocalSnapshot(snapshot: GameSnapshot) {
  if (typeof window === 'undefined') return;
  const stamped: GameSnapshot = {
    ...snapshot,
    system: { ...snapshot.system, lastSavedAt: nowIso() },
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: stamped }));
}

async function requestWebhook(config: GameSnapshot['contract'], payload: unknown) {
  if (!config.webhookUrl.trim()) return { ok: false, message: '尚未填写 Webhook URL' };
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (config.token.trim()) headers.Authorization = `Bearer ${config.token.trim()}`;
  const response = await fetch(config.webhookUrl.trim(), { method: 'POST', mode: 'cors', headers, body: JSON.stringify(payload) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return { ok: true, message: '魔法契约回声正常' };
}

export const gameApi = {
  async loadSnapshot(): Promise<GameSnapshot> {
    await delay(60);
    return readLocalSnapshot();
  },

  async saveSnapshot(snapshot: GameSnapshot): Promise<GameSnapshot> {
    await delay(40);
    writeLocalSnapshot(snapshot);
    return readLocalSnapshot();
  },

  subscribe(listener: (snapshot: GameSnapshot) => void) {
    if (typeof window === 'undefined') return () => undefined;
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) listener(readLocalSnapshot());
    };
    const onCustom = () => listener(readLocalSnapshot());
    window.addEventListener('storage', onStorage);
    window.addEventListener(STORAGE_EVENT, onCustom as EventListener);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(STORAGE_EVENT, onCustom as EventListener);
    };
  },

  async pingWebhook(config: GameSnapshot['contract']): Promise<PingStatus> {
    try {
      const result = await requestWebhook(config, { type: 'ping', timestamp: nowIso(), source: 'magic-academy-pwa' });
      return { ok: result.ok, message: result.message, at: nowIso() };
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : '连接失败', at: nowIso() };
    }
  },

  async sendSettlementWebhook(config: GameSnapshot['contract'], payload: WebhookPayload): Promise<void> {
    if (!config.webhookUrl.trim()) return;
    await requestWebhook(config, payload);
  },

  exportBackup(): Blob {
    const all: Record<string, string> = {};
    if (typeof window !== 'undefined') {
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = window.localStorage.key(index);
        if (key) all[key] = window.localStorage.getItem(key) ?? '';
      }
    }
    return new Blob([JSON.stringify({ exportedAt: nowIso(), localStorage: all }, null, 2)], { type: 'application/json' });
  },

  async importBackup(file: File): Promise<GameSnapshot> {
    const text = await file.text();
    const data = JSON.parse(text) as { localStorage?: Record<string, string> } | Partial<GameSnapshot>;
    if (typeof window !== 'undefined') {
      if ('localStorage' in data && data.localStorage) {
        Object.entries(data.localStorage).forEach(([key, value]) => window.localStorage.setItem(key, value));
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(withDefaults(data as Partial<GameSnapshot>)));
      }
      window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
    }
    return readLocalSnapshot();
  },

  async clearAll(): Promise<GameSnapshot> {
    if (typeof window !== 'undefined') {
      window.localStorage.clear();
      window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
    }
    return createZeroSnapshot();
  },
};

