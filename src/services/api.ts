import type { GameSnapshot } from '../types/game';
import { MOCK_GAME_SNAPSHOT } from '../mocks/game';

const STORAGE_KEY = 'magic-academy-snapshot-v1';
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function mergeSnapshot(partial: Partial<GameSnapshot>): GameSnapshot {
  return {
    ...MOCK_GAME_SNAPSHOT,
    ...partial,
    profile: { ...MOCK_GAME_SNAPSHOT.profile, ...partial.profile },
    contract: { ...MOCK_GAME_SNAPSHOT.contract, ...partial.contract },
  };
}

function readLocalSnapshot(): GameSnapshot {
  if (typeof window === 'undefined') return MOCK_GAME_SNAPSHOT;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? mergeSnapshot(JSON.parse(raw) as Partial<GameSnapshot>) : MOCK_GAME_SNAPSHOT;
  } catch {
    return MOCK_GAME_SNAPSHOT;
  }
}

function writeLocalSnapshot(snapshot: GameSnapshot) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export const gameApi = {
  async getSnapshot(): Promise<GameSnapshot> {
    // Sprint 1: LocalStorage mock. Sprint 3 can replace this branch with fetch(webhookUrl).
    await delay(160);
    return readLocalSnapshot();
  },

  async saveSnapshot(snapshot: GameSnapshot): Promise<GameSnapshot> {
    await delay(160);
    writeLocalSnapshot(snapshot);
    return snapshot;
  },

  async updateContract(webhookUrl: string, token: string): Promise<GameSnapshot> {
    const current = readLocalSnapshot();
    const next = { ...current, contract: { webhookUrl, token } };
    writeLocalSnapshot(next);
    await delay(160);
    return next;
  },
};
