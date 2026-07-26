export function MagicHeader() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 overflow-hidden">
      <div className="absolute left-1/2 top-0 h-64 w-[140%] -translate-x-1/2 rounded-b-full bg-white/15 blur-3xl" />
      <div className="absolute left-4 top-20 h-16 w-16 rounded-full bg-gold/30 blur-2xl animate-pulseGlow" />
      <div className="absolute right-10 top-32 h-20 w-20 rounded-full bg-mint/20 blur-3xl animate-float" />
      <div className="absolute left-16 top-56 text-2xl text-white/70 animate-twinkle">✦</div>
      <div className="absolute right-20 top-40 text-3xl text-gold/80 animate-twinkle">✧</div>
    </div>
  );
}
