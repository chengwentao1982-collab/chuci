interface PwaRitualBarProps {
  online: boolean;
  canInstall: boolean;
  onInstall: () => void;
  onDismissInstall: () => void;
  installBusy?: boolean;
}

export function PwaRitualBar({ online, canInstall, onInstall, onDismissInstall, installBusy }: PwaRitualBarProps) {
  return (
    <section className="grid gap-3 rounded-[2rem] border border-white/20 bg-slate-950/30 p-4 text-white shadow-2xl backdrop-blur-md sm:grid-cols-2">
      <div className="rounded-[1.5rem] border border-white/15 bg-white/10 p-4">
        <p className="text-xs uppercase tracking-[0.35em] text-white/65">Realm Status</p>
        <div className="mt-2 flex items-center gap-3">
          <span
            className={`inline-flex h-3 w-3 rounded-full ${
              online ? 'bg-emerald-300 shadow-[0_0_16px_rgba(74,222,128,.9)]' : 'bg-rose-300 shadow-[0_0_16px_rgba(251,113,133,.9)]'
            }`}
          />
          <span className="text-sm font-semibold">{online ? '魔法网络已连接' : '当前离线，仍可继续冒险'}</span>
        </div>
        <p className="mt-2 text-sm text-white/72">离线时已缓存的任务、记账与契约页面依然可浏览；重新联网后会自动同步最新状态。</p>
      </div>

      {canInstall ? (
        <div className="rounded-[1.5rem] border border-gold/35 bg-gradient-to-br from-gold/15 to-white/10 p-4">
          <p className="text-xs uppercase tracking-[0.35em] text-gold/90">Install Ritual</p>
          <p className="mt-2 text-sm font-semibold text-white">将应用安装到桌面，获得更接近原生 PWA 的入口体验。</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={onInstall}
              disabled={installBusy}
              className="flex-1 rounded-2xl border border-gold/40 bg-gradient-to-r from-gold to-amber-300 px-4 py-2.5 text-sm font-black text-slate-900 shadow-gold transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {installBusy ? '正在唤起安装面板...' : '安装到桌面'}
            </button>
            <button onClick={onDismissInstall} className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-bold text-white/80 transition hover:bg-white/15">
              稍后
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-[1.5rem] border border-cyan-200/20 bg-cyan-400/10 p-4">
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-100/80">PWA Shield</p>
          <p className="mt-2 text-sm text-white/78">安装提示已准备就绪，等浏览器满足可安装条件后会自动出现。</p>
        </div>
      )}
    </section>
  );
}
