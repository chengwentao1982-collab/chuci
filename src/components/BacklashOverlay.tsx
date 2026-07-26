interface BacklashOverlayProps {
  visible: boolean;
}

export function BacklashOverlay({ visible }: BacklashOverlayProps) {
  if (!visible) return null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 overflow-hidden">
      <div className="absolute inset-0 animate-[pulse_0.6s_ease-in-out_infinite] bg-[radial-gradient(circle_at_center,rgba(255,66,102,0.95),rgba(112,0,12,0.75)_38%,rgba(4,0,10,0.96)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.24),transparent_30%,transparent_70%,rgba(255,255,255,0.18))] mix-blend-screen" />
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-white">
        <div className="text-6xl drop-shadow-[0_0_24px_rgba(255,255,255,.8)]">☄</div>
        <h2 className="mt-3 text-4xl font-black tracking-[0.3em] drop-shadow-[0_0_14px_rgba(255,91,125,.9)]">魔法反噬</h2>
        <p className="mt-3 text-sm font-semibold tracking-[0.4em] text-white/85">HP 扣除 · 正在重新编织护甲</p>
      </div>
      <div className="absolute inset-x-0 bottom-20 text-center text-[11px] font-semibold tracking-[0.45em] text-white/70">
        血条回溯中...
      </div>
    </div>
  );
}
