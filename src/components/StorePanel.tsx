import { STORE_ITEMS } from '../constants/game';
import { formatDateTime, isFutureDate } from '../utils/time';

interface StorePanelProps {
  gold: number;
  hp: number;
  maxHp: number;
  shieldUntil?: string | null;
  onPurchase: (itemId: 'potion' | 'shield') => void;
}

const iconMap: Record<'potion' | 'shield', string> = {
  potion: '🧪',
  shield: '🛡️',
};

export function StorePanel({ gold, hp, maxHp, shieldUntil, onPurchase }: StorePanelProps) {
  const shieldActive = isFutureDate(shieldUntil);

  return (
    <section className="rounded-[2rem] border border-white/20 bg-gradient-to-br from-emerald-50/15 to-white/5 p-4 text-white shadow-2xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-emerald-100/75">Magic Store</p>
          <h2 className="mt-1 text-xl font-bold">魔法道具店</h2>
          <p className="mt-2 text-sm text-white/75">补血、护盾、续命，一键购买即可回到冒险状态。</p>
        </div>
        <div className="rounded-2xl border border-white/15 bg-slate-950/25 px-3 py-2 text-right">
          <p className="text-[10px] uppercase tracking-[0.35em] text-white/60">当前金币</p>
          <p className="text-xl font-black text-gold">{gold}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[1.6rem] border border-white/15 bg-slate-950/25 p-4">
          <p className="text-xs uppercase tracking-[0.35em] text-white/65">Adventurer Vitality</p>
          <div className="mt-2 flex items-end justify-between gap-3">
            <div>
              <p className="text-sm text-white/70">当前 HP</p>
              <p className="text-3xl font-black text-white">
                {hp}/{maxHp}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-right text-xs text-white/70">
              <p>护盾状态</p>
              <p className={shieldActive ? 'mt-1 font-bold text-emerald-200' : 'mt-1 font-bold text-white/80'}>
                {shieldActive ? `生效至 ${formatDateTime(shieldUntil)}` : '未激活'}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm text-white/70">生命恢复药剂可回满血量；魔法护盾可在 24 小时内避免 HP 直接归零。</p>
        </div>

        <div className="rounded-[1.6rem] border border-gold/25 bg-gold/10 p-4">
          <p className="text-xs uppercase tracking-[0.35em] text-gold/90">MVP Ready</p>
          <p className="mt-2 text-sm text-white/78">当前商店已接入本地状态，后续可直接替换为真实后端下单与库存系统。</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/80">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">HP = 0 可用药恢复</span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">护盾免死保护</span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        {STORE_ITEMS.map((item) => {
          const affordable = gold >= item.price;
          const potionSpent = item.id === 'potion' && hp >= maxHp;
          const disabled = !affordable || potionSpent;
          const actionLabel = item.id === 'potion' ? (potionSpent ? '已满血' : '购买并回满') : shieldActive ? '刷新护盾' : '购买护盾';
          const badgeClass = affordable ? 'border-emerald-200/30 bg-emerald-400/15 text-emerald-50' : 'border-rose-200/30 bg-rose-500/15 text-rose-50';

          return (
            <article key={item.id} className="rounded-[1.6rem] border border-white/15 bg-white/8 p-4 shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-slate-950/30 text-2xl shadow-inner">{iconMap[item.id]}</div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold">{item.name}</h3>
                      <span className={'rounded-full border px-2 py-0.5 text-[11px] font-semibold ' + badgeClass}>{item.effect}</span>
                    </div>
                    <p className="mt-1 text-sm text-white/70">
                      {item.id === 'potion' ? '适合 HP 紧急回血，作战后立刻恢复状态。' : '适合高压期保命，避免任务惩罚直接清空血条。'}
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl border border-gold/25 bg-gold/10 px-3 py-2 text-right">
                  <p className="text-[10px] uppercase tracking-[0.35em] text-gold/75">价格</p>
                  <p className="text-xl font-black text-gold">{item.price}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 text-xs text-white/70">
                <span>{affordable ? '金币充足' : '金币不足'}</span>
                <span>{item.id === 'potion' ? `HP ${hp}/${maxHp}` : shieldActive ? '护盾已激活' : '等待激活'}</span>
              </div>
              <button
                onClick={() => onPurchase(item.id)}
                disabled={disabled}
                className="mt-3 w-full rounded-2xl border border-gold/35 bg-gradient-to-r from-gold to-amber-300 px-4 py-3 text-sm font-black text-slate-900 shadow-gold transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-white/45 disabled:shadow-none"
              >
                {disabled ? (item.id === 'potion' && potionSpent ? '已满血，暂不需要购买' : '金币不足，无法购买') : actionLabel}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
