import { useMemo, useState } from 'react';
import type { FinanceEntry } from '../types/game';
import { ScratchRewardModal } from './ScratchRewardModal';

interface FinancePanelProps {
  entries: FinanceEntry[];
  budget: number;
  onApplyBonus: (bizExp: number, gold: number) => void;
}

const categoryLabel: Record<FinanceEntry['category'], string> = {
  food: '餐饮',
  transport: '传送',
  subscription: '订阅',
  magic: '魔法',
};

export function FinancePanel({ entries, budget, onApplyBonus }: FinancePanelProps) {
  const [isSettlementOpen, setIsSettlementOpen] = useState(false);
  const total = useMemo(() => entries.reduce((sum, entry) => sum + entry.amount, 0), [entries]);
  const safeLine = Math.max(0, budget - total);
  const hasReward = safeLine > 0;
  const rewardPreview = {
    bizExp: Math.max(8, Math.round(safeLine / 4)),
    gold: Math.max(18, Math.round(safeLine * 1.2)),
  };

  const handleSettle = () => {
    const confirmed = window.confirm(`今日总支出为 ${total}，安全线为 ${budget}。确认结束今日冒险并封账吗？`);
    if (!confirmed) return;
    setIsSettlementOpen(true);
  };

  const handleClaim = (bizExp: number, gold: number) => {
    onApplyBonus(bizExp, gold);
    setIsSettlementOpen(false);
  };

  return (
    <>
      <section className="rounded-[2rem] border border-white/20 bg-gradient-to-br from-amber-50/20 to-white/5 p-4 text-white shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-yellow-100/75">Alchemy Ledger</p>
            <h2 className="mt-1 text-xl font-bold">炼金记账台</h2>
          </div>
          <div className="rounded-2xl border border-gold/30 bg-gold/10 px-3 py-2 text-right">
            <p className="text-[10px] uppercase tracking-[0.3em] text-gold">安全线</p>
            <p className="text-lg font-black text-gold">{budget}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/15 bg-slate-950/25 p-3">
            <p className="text-xs text-white/70">今日总支出</p>
            <p className="mt-1 text-2xl font-black text-white">{total}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-slate-950/25 p-3">
            <p className="text-xs text-white/70">剩余额度</p>
            <p className="mt-1 text-2xl font-black text-emerald-200">{safeLine}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-slate-950/25 p-3">
            <p className="text-xs text-white/70">封账按钮</p>
            <button
              onClick={handleSettle}
              aria-label="确认今日总开销并结束今日冒险"
              className="mt-2 w-full rounded-xl border border-gold/40 bg-gradient-to-r from-gold to-amber-300 px-3 py-2 text-sm font-extrabold text-slate-900 shadow-gold transition hover:scale-[1.01]"
            >
              结束今日冒险 / 封账
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/8 px-3 py-2 text-sm">
              <div>
                <p className="font-semibold text-white">{entry.label}</p>
                <p className="text-xs text-white/65">
                  {categoryLabel[entry.category]} · {entry.createdAt}
                </p>
              </div>
              <div className="text-right">
                <p className="font-black text-amber-100">-{entry.amount}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {isSettlementOpen ? (
        hasReward ? (
          <ScratchRewardModal total={total} budget={budget} onClose={() => setIsSettlementOpen(false)} onClaim={handleClaim} />
        ) : (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
            <div className="w-full max-w-md rounded-[2rem] border border-rose-200/30 bg-gradient-to-br from-[#fff1c7] to-[#ffd9e2] p-5 text-rose-950 shadow-ruby">
              <p className="text-xs font-black uppercase tracking-[0.4em] text-rose-700/70">Settlement Warning</p>
              <h3 className="mt-2 text-2xl font-black">今日开销已超出安全线</h3>
              <p className="mt-2 text-sm leading-6 text-rose-900/75">本次封账不会触发刮刮乐奖励。请调整支出后再尝试领取炼金奖励。</p>
              <div className="mt-4 rounded-2xl border border-rose-200/30 bg-white/55 p-4">
                <p className="text-sm font-bold">今日总支出：{total}</p>
                <p className="mt-1 text-sm font-bold">安全线：{budget}</p>
              </div>
              <button
                onClick={() => setIsSettlementOpen(false)}
                className="mt-4 w-full rounded-2xl border border-rose-200/25 bg-gradient-to-r from-rose-400 to-orange-300 px-4 py-3 text-sm font-black text-white shadow-ruby"
              >
                返回炼金台
              </button>
              <div className="mt-3 rounded-2xl border border-amber-300/40 bg-amber-100/70 px-4 py-3 text-xs font-semibold text-amber-900">
                当前未触发额外 BIZ 奖励。
              </div>
            </div>
          </div>
        )
      ) : null}

      {isSettlementOpen && hasReward ? (
        <div className="fixed inset-0 z-[51] pointer-events-none flex items-end justify-center px-4 pb-24">
          <div className="rounded-full border border-white/30 bg-slate-950/55 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur-md">
            奖励预览：BIZ +{rewardPreview.bizExp} · 金币 +{rewardPreview.gold}
          </div>
        </div>
      ) : null}
    </>
  );
}
