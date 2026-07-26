import type { UserProfile } from '../types/game';
import { clamp, percent } from '../utils/number';
import { formatDateTime, isFutureDate } from '../utils/time';

interface TopStatusBarProps {
  profile: UserProfile;
}

export function TopStatusBar({ profile }: TopStatusBarProps) {
  const hpPercent = clamp((profile.hp / profile.maxHp) * 100, 0, 100);
  const expPercent = clamp((profile.exp / profile.expToNextLevel) * 100, 0, 100);
  const shieldActive = isFutureDate(profile.shieldUntil);
  const shieldClass = shieldActive ? 'border-emerald-200/30 bg-emerald-400/15 text-emerald-50' : 'border-white/20 bg-white/10';

  return (
    <header className="rounded-[2rem] border border-white/25 bg-slate-950/30 p-4 text-white shadow-2xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-cyan-100/80">Wizard Profile</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-wide">{profile.name}</h1>
          <p className="mt-1 text-sm text-white/75">Lv.{profile.level} · 学院见习魔导师</p>
        </div>
        <div className="rounded-3xl border border-gold/40 bg-gradient-to-br from-yellow-200/20 to-amber-500/10 px-4 py-3 text-right shadow-gold">
          <p className="text-[10px] uppercase tracking-[0.4em] text-gold">金币</p>
          <p className="text-2xl font-black text-gold">{profile.gold}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-ruby/30 bg-ruby/10 p-3">
          <div className="mb-2 flex items-center justify-between text-xs text-red-100/80">
            <span>HP</span>
            <span>
              {profile.hp}/{profile.maxHp}
            </span>
          </div>
          <div className="h-3 rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-ruby to-pink-400 shadow-ruby transition-all" style={{ width: percent(profile.hp, profile.maxHp) }} />
          </div>
          <p className="mt-2 text-[11px] text-red-100/80">当前血量：{hpPercent}% · HP 归零时会进入虚弱状态。</p>
        </div>

        <div className="rounded-2xl border border-gold/30 bg-gold/10 p-3">
          <div className="mb-2 flex items-center justify-between text-xs text-yellow-100/80">
            <span>EXP</span>
            <span>
              {profile.exp}/{profile.expToNextLevel}
            </span>
          </div>
          <div className="h-3 rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-gold to-amber-300 shadow-gold transition-all" style={{ width: percent(profile.exp, profile.expToNextLevel) }} />
          </div>
          <p className="mt-2 text-[11px] text-yellow-100/80">当前经验：{expPercent}% · 距离升级还差 {profile.expToNextLevel - profile.exp}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/80">
        <span className={'rounded-full border px-3 py-1 backdrop-blur ' + shieldClass}>
          🛡️ {shieldActive ? `护盾有效至 ${formatDateTime(profile.shieldUntil)}` : '护盾未激活'}
        </span>
        <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur">🌙 夜间结算会自动保存战绩</span>
      </div>
    </header>
  );
}
