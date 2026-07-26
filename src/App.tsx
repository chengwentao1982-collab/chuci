import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopStatusBar } from './components/TopStatusBar';
import { MagicRadar } from './components/MagicRadar';
import { QuestBoard } from './components/QuestBoard';
import { FinancePanel } from './components/FinancePanel';
import { NavBar } from './components/NavBar';
import { SettingsPage } from './components/SettingsPage';
import { StorePanel } from './components/StorePanel';
import { MagicHeader } from './components/MagicHeader';
import { ParchmentForge } from './components/ParchmentForge';
import { BacklashOverlay } from './components/BacklashOverlay';
import { PwaRitualBar } from './components/PwaRitualBar';
import { WelcomeModal } from './components/WelcomeModal';
import { APP_VERSION, WELCOME_STORAGE_KEY } from './constants/app';
import { DEFAULT_DAILY_BUDGET } from './constants/game';
import { MOCK_GAME_SNAPSHOT } from './mocks/game';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePwaInstallPrompt } from './hooks/usePwaInstallPrompt';
import type { GameSnapshot, MagicNote, QuestAction } from './types/game';
import {
  applyScratchReward,
  bootGameSession,
  convertNoteToBounty,
  persistSnapshot,
  purchaseStoreItem,
  resolveQuestAction,
  updateContractSettings,
} from './services/gameService';

const tabs = {
  home: 'home',
  quests: 'quests',
  finance: 'finance',
  store: 'store',
  settings: 'settings',
} as const;

type TabKey = keyof typeof tabs;

type StoreItemId = 'potion' | 'shield';

function readWelcomeSeen() {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(WELCOME_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

function markWelcomeSeen() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WELCOME_STORAGE_KEY, '1');
  } catch {
    // noop
  }
}

function App() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[TabKey]>('home');
  const [game, setGame] = useState<GameSnapshot>(MOCK_GAME_SNAPSHOT);
  const [visualGame, setVisualGame] = useState<GameSnapshot>(MOCK_GAME_SNAPSHOT);
  const [showBacklash, setShowBacklash] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [contractDraft, setContractDraft] = useState({
    webhookUrl: MOCK_GAME_SNAPSHOT.contract.webhookUrl,
    token: MOCK_GAME_SNAPSHOT.contract.token,
  });

  const online = useOnlineStatus();
  const { canInstall, installBusy, dismissInstall, promptInstall } = usePwaInstallPrompt();

  const skills = useMemo(() => visualGame.stats, [visualGame.stats]);
  const totalQuests = visualGame.quests.length;
  const convertedNotes = useMemo(() => MOCK_GAME_SNAPSHOT.notes.length - visualGame.notes.length, [visualGame.notes.length]);

  useEffect(() => {
    let cancelled = false;
    let timer: number | null = null;

    const init = async () => {
      setIsBooting(true);
      const boot = await bootGameSession();
      if (cancelled) return;

      setGame(boot.snapshot);
      setContractDraft(boot.snapshot.contract);

      if (boot.backlash && boot.previousSnapshot) {
        setVisualGame(boot.previousSnapshot);
        setShowBacklash(true);
        timer = window.setTimeout(() => {
          if (cancelled) return;
          setVisualGame(boot.snapshot);
          setShowBacklash(false);
          setIsBooting(false);
        }, 1700);
      } else {
        setVisualGame(boot.snapshot);
        setShowBacklash(false);
        setIsBooting(false);
      }
    };

    void init();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!isBooting && !showBacklash && !showWelcome && !readWelcomeSeen()) {
      setShowWelcome(true);
    }
  }, [isBooting, showBacklash, showWelcome]);

  const closeWelcome = useCallback(() => {
    markWelcomeSeen();
    setShowWelcome(false);
  }, []);

  const commitSnapshot = useCallback(
    async (next: GameSnapshot) => {
      setGame(next);
      if (!showBacklash) setVisualGame(next);
      await persistSnapshot(next);
    },
    [showBacklash],
  );

  const handleQuestAction = useCallback(
    async (questId: string, action: QuestAction) => {
      if (showBacklash || isBooting) return;
      const next = resolveQuestAction(game, questId, action);
      if (next === game) return;
      await commitSnapshot(next);
    },
    [commitSnapshot, game, isBooting, showBacklash],
  );

  const handleConvertNote = useCallback(
    async (note: MagicNote) => {
      if (showBacklash || isBooting) return;
      const next = convertNoteToBounty(game, note);
      await commitSnapshot(next);
    },
    [commitSnapshot, game, isBooting, showBacklash],
  );

  const handleApplyBonus = useCallback(
    async (bizExp: number, gold: number) => {
      if (showBacklash || isBooting) return;
      const next = applyScratchReward(game, bizExp, gold);
      await commitSnapshot(next);
    },
    [commitSnapshot, game, isBooting, showBacklash],
  );

  const handlePurchaseItem = useCallback(
    async (itemId: StoreItemId) => {
      if (showBacklash || isBooting) return;
      const next = purchaseStoreItem(game, itemId);
      if (next === game) return;
      await commitSnapshot(next);
    },
    [commitSnapshot, game, isBooting, showBacklash],
  );

  const handleSaveContract = useCallback(async () => {
    if (showBacklash || isBooting) return;
    setIsSavingSettings(true);
    try {
      const saved = await updateContractSettings(contractDraft.webhookUrl, contractDraft.token);
      const next = { ...game, contract: saved.contract };
      await commitSnapshot(next);
      setContractDraft(saved.contract);
    } finally {
      setIsSavingSettings(false);
    }
  }, [commitSnapshot, contractDraft.token, contractDraft.webhookUrl, game, isBooting, showBacklash]);

  const handleInstall = useCallback(async () => {
    await promptInstall();
  }, [promptInstall]);

  return (
    <div className="min-h-screen bg-academy-gradient text-white">
      <MagicHeader />
      <BacklashOverlay visible={showBacklash} />
      <WelcomeModal open={showWelcome && !showBacklash} onClose={closeWelcome} />
      <main className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-4 px-4 pb-28 pt-4 sm:px-6 lg:px-8">
        <TopStatusBar profile={visualGame.profile} />

        <PwaRitualBar
          online={online}
          canInstall={canInstall}
          onInstall={handleInstall}
          onDismissInstall={dismissInstall}
          installBusy={installBusy}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-white/15 bg-white/8 px-4 py-3 text-xs text-white/75 backdrop-blur-md">
          <span className="uppercase tracking-[0.35em]">Offline First · Local Save</span>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] tracking-[0.3em]">{APP_VERSION}</span>
        </div>

        {activeTab === 'home' && (
          <>
            <section className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
              <MagicRadar stats={skills} />
              <div className="space-y-4">
                <div className="rounded-[2rem] border border-white/20 bg-slate-950/25 p-4 shadow-2xl backdrop-blur-md">
                  <p className="text-xs uppercase tracking-[0.4em] text-white/70">Academy Notes</p>
                  <h2 className="mt-2 text-xl font-bold">洛克王国魔法学院风 · 自律冒险 MVP</h2>
                  <p className="mt-3 text-sm leading-7 text-white/78">
                    这个版本已经把待办、记账、习惯、商店与 PWA 安装打通；后续只需要接入真实后端，就能平滑升级成可扩展的 API-First 应用。
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[1.75rem] border border-white/15 bg-white/10 p-4 backdrop-blur">
                    <p className="text-xs uppercase tracking-[0.3em] text-cyan-100/70">Daily Mode</p>
                    <p className="mt-2 text-3xl font-black text-cyan-50">{DEFAULT_DAILY_BUDGET}</p>
                    <p className="mt-1 text-sm text-cyan-50/80">今日支出安全线</p>
                  </div>
                  <div className="rounded-[1.75rem] border border-white/15 bg-white/10 p-4 backdrop-blur">
                    <p className="text-xs uppercase tracking-[0.3em] text-amber-100/70">Contract Gate</p>
                    <p className="mt-2 text-3xl font-black text-amber-50">API</p>
                    <p className="mt-1 text-sm text-amber-50/80">Webhook / Token 预留</p>
                  </div>
                </div>
              </div>
            </section>

            <ParchmentForge notes={visualGame.notes} onConvertNote={handleConvertNote} />

            <QuestBoard quests={visualGame.quests} onAction={handleQuestAction} />

            <FinancePanel entries={visualGame.financeEntries} budget={visualGame.dailyBudget} onApplyBonus={handleApplyBonus} />

            <section className="rounded-[2rem] border border-white/20 bg-white/10 p-4 text-white shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-white/70">System Totals</p>
                  <h2 className="mt-1 text-xl font-bold">当前战斗态势</h2>
                </div>
                <div className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white/75">便签已炼化 {convertedNotes} 张</div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/15 bg-slate-950/25 p-3">
                  <p className="text-xs text-white/70">当前任务总数</p>
                  <p className="mt-1 text-3xl font-black text-white">{totalQuests}</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-slate-950/25 p-3">
                  <p className="text-xs text-white/70">待炼化便签</p>
                  <p className="mt-1 text-3xl font-black text-white">{visualGame.notes.length}</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-slate-950/25 p-3">
                  <p className="text-xs text-white/70">今日金币</p>
                  <p className="mt-1 text-3xl font-black text-gold">{visualGame.profile.gold}</p>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'quests' && <QuestBoard quests={visualGame.quests} onAction={handleQuestAction} />}
        {activeTab === 'finance' && <FinancePanel entries={visualGame.financeEntries} budget={visualGame.dailyBudget} onApplyBonus={handleApplyBonus} />}
        {activeTab === 'store' && (
          <StorePanel
            gold={visualGame.profile.gold}
            hp={visualGame.profile.hp}
            maxHp={visualGame.profile.maxHp}
            shieldUntil={visualGame.profile.shieldUntil}
            onPurchase={handlePurchaseItem}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsPage
            webhookUrl={contractDraft.webhookUrl}
            token={contractDraft.token}
            onWebhookUrlChange={(value) => setContractDraft((current) => ({ ...current, webhookUrl: value }))}
            onTokenChange={(value) => setContractDraft((current) => ({ ...current, token: value }))}
            onSave={handleSaveContract}
            isSaving={isSavingSettings}
            appVersion={APP_VERSION}
          />
        )}

        <footer className="rounded-[1.5rem] border border-white/10 bg-slate-950/20 px-4 py-3 text-center text-[11px] leading-6 text-white/55 backdrop-blur-sm">
          离线优先 · 本地存储 · {APP_VERSION} · 数据默认不出本机，除非你主动填写后端契约。
        </footer>
      </main>
      <NavBar active={activeTab} onChange={(id) => setActiveTab(id as keyof typeof tabs)} />
    </div>
  );
}

export default App;
