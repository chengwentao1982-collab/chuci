interface WelcomeModalProps {
  open: boolean;
  onClose: () => void;
}

const bulletPoints = [
  '待办、记账、习惯全部被魔法化成任务与委托。',
  'HP 归零会进入虚弱状态，金币与经验停止增长。',
  '应用支持安装为 PWA，离线也能继续记录冒险。',
];

export function WelcomeModal({ open, onClose }: WelcomeModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" />
      <section className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/25 bg-gradient-to-br from-sky-500/25 via-indigo-500/20 to-emerald-400/20 p-5 text-white shadow-[0_30px_120px_rgba(15,23,42,0.55)]">
        <div className="absolute right-4 top-4 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.35em] text-white/70">
          New Game
        </div>

        <p className="text-xs uppercase tracking-[0.45em] text-cyan-100/80">Welcome to the Academy</p>
        <h2 className="mt-2 text-2xl font-black leading-tight">开启你的魔法自律冒险</h2>
        <p className="mt-3 text-sm leading-7 text-white/80">
          这里不是普通的待办工具，而是一所把日常成长变成 RPG 冒险的魔法学院。
        </p>

        <ul className="mt-4 space-y-3 text-sm text-white/86">
          {bulletPoints.map((item) => (
            <li key={item} className="flex gap-3 rounded-2xl border border-white/15 bg-slate-950/20 px-3 py-3">
              <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-cyan-200 shadow-[0_0_12px_rgba(125,211,252,0.9)]" />
              <span className="leading-6">{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
            <p className="text-[11px] uppercase tracking-[0.35em] text-white/65">HP / EXP / Gold</p>
            <p className="mt-2 text-sm leading-6 text-white/82">完成任务升级，逾期会掉血，记账还能解锁 BIZ 奖励。</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
            <p className="text-[11px] uppercase tracking-[0.35em] text-white/65">PWA Ready</p>
            <p className="mt-2 text-sm leading-6 text-white/82">安装后可像原生应用一样打开，离线也能查看上次状态。</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full rounded-2xl border border-cyan-200/30 bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-3 text-sm font-black text-white shadow-lg transition hover:scale-[1.01]"
        >
          进入魔法学院
        </button>
      </section>
    </div>
  );
}
