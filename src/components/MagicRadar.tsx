import type { MagicStat } from '../types/game';

interface MagicRadarProps {
  stats: MagicStat[];
}

export function MagicRadar({ stats }: MagicRadarProps) {
  const size = 280;
  const center = size / 2;
  const radius = 92;
  const angleStep = (Math.PI * 2) / stats.length;

  const points = stats
    .map((stat, index) => {
      const ratio = stat.value / stat.max;
      const angle = -Math.PI / 2 + index * angleStep;
      const x = center + Math.cos(angle) * radius * ratio;
      const y = center + Math.sin(angle) * radius * ratio;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="relative flex flex-col items-center gap-4 rounded-[2rem] border border-white/30 bg-white/10 p-4 shadow-2xl backdrop-blur-md">
      <div className="text-sm font-semibold tracking-[0.25em] text-white/80">魔法属性罗盘</div>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-[280px] w-full max-w-[280px] drop-shadow-[0_0_20px_rgba(114,242,199,.25)]">
        {[1, 2, 3, 4].map((level) => (
          <polygon
            key={level}
            points={stats
              .map((_, index) => {
                const angle = -Math.PI / 2 + index * angleStep;
                const x = center + Math.cos(angle) * ((radius / 4) * level);
                const y = center + Math.sin(angle) * ((radius / 4) * level);
                return `${x},${y}`;
              })
              .join(' ')}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
          />
        ))}

        {stats.map((stat, index) => {
          const angle = -Math.PI / 2 + index * angleStep;
          const x = center + Math.cos(angle) * radius;
          const y = center + Math.sin(angle) * radius;
          return (
            <line key={stat.key} x1={center} y1={center} x2={x} y2={y} stroke="rgba(255,255,255,0.24)" strokeWidth="1.5" />
          );
        })}

        <polygon points={points} fill="rgba(114, 242, 199, 0.22)" stroke="rgba(255, 215, 106, 0.95)" strokeWidth="3" />
        <polygon points={points} fill="rgba(45, 183, 255, 0.18)" />

        {stats.map((stat, index) => {
          const angle = -Math.PI / 2 + index * angleStep;
          const x = center + Math.cos(angle) * (radius + 26);
          const y = center + Math.sin(angle) * (radius + 26);
          return (
            <g key={stat.key}>
              <circle cx={x} cy={y} r="10" fill="rgba(255,255,255,0.88)" />
              <text x={x} y={y + 4} fontSize="9" textAnchor="middle" fill="#173d8f" fontWeight="700">
                {stat.key}
              </text>
              <text x={x} y={y + 18} fontSize="10" textAnchor="middle" fill="rgba(255,255,255,0.9)">
                {stat.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="grid w-full grid-cols-2 gap-3">
        {stats.map((stat) => (
          <div key={stat.key} className="rounded-2xl border border-white/20 bg-slate-950/25 px-3 py-2 text-white shadow-inner">
            <div className="flex items-center justify-between text-xs text-white/70">
              <span>{stat.label}</span>
              <span>{stat.value}/{stat.max}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full bg-gradient-to-r ${stat.accent}`} style={{ width: `${(stat.value / stat.max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
