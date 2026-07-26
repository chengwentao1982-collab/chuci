import { useEffect, useRef, useState, type PointerEvent } from 'react';

interface ScratchRewardModalProps {
  total: number;
  budget: number;
  onClose: () => void;
  onClaim: (bizExp: number, gold: number) => void;
}

const CANVAS_WIDTH = 560;
const CANVAS_HEIGHT = 360;

function getCanvasPoint(canvas: HTMLCanvasElement, event: PointerEvent<HTMLCanvasElement>) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / rect.width;
  const scaleY = CANVAS_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function drawMist(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const gradient = ctx.createRadialGradient(160, 90, 30, 280, 180, 360);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  gradient.addColorStop(0.35, 'rgba(199, 230, 255, 0.96)');
  gradient.addColorStop(0.7, 'rgba(126, 87, 255, 0.96)');
  gradient.addColorStop(1, 'rgba(23, 61, 143, 0.98)');

  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = 'rgba(255, 215, 106, 0.9)';
  ctx.font = '900 34px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('刮开魔法迷雾', CANVAS_WIDTH / 2, 166);
  ctx.font = '700 18px Trebuchet MS, sans-serif';
  ctx.fillText('Scratch & Reveal', CANVAS_WIDTH / 2, 202);

  for (let index = 0; index < 64; index += 1) {
    const x = Math.random() * CANVAS_WIDTH;
    const y = Math.random() * CANVAS_HEIGHT;
    const radius = Math.random() * 2 + 1;
    ctx.beginPath();
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.65 + 0.25})`;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function calculateClearedRatio(canvas: HTMLCanvasElement): number {
  const ctx = canvas.getContext('2d');
  if (!ctx) return 0;
  const pixels = ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT).data;
  let cleared = 0;
  for (let index = 3; index < pixels.length; index += 4) {
    if (pixels[index] < 20) cleared += 1;
  }
  return cleared / (pixels.length / 4);
}

export function ScratchRewardModal({ total, budget, onClose, onClaim }: ScratchRewardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const claimedRef = useRef(false);
  const [clearedRatio, setClearedRatio] = useState(0);
  const saved = Math.max(0, budget - total);
  const bizExp = Math.max(8, Math.round(saved / 4));
  const gold = Math.max(18, Math.round(saved * 1.2));
  const canClaim = clearedRatio >= 0.48;

  useEffect(() => {
    if (canvasRef.current) drawMist(canvasRef.current);
  }, []);

  const scratchAt = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const point = getCanvasPoint(canvas, event);

    ctx.globalCompositeOperation = 'destination-out';
    const brush = ctx.createRadialGradient(point.x, point.y, 4, point.x, point.y, 36);
    brush.addColorStop(0, 'rgba(0,0,0,1)');
    brush.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = brush;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 38, 0, Math.PI * 2);
    ctx.fill();

    setClearedRatio(calculateClearedRatio(canvas));
  };

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    scratchAt(event);
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    scratchAt(event);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = false;
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const handleClaim = () => {
    if (!canClaim || claimedRef.current) return;
    claimedRef.current = true;
    onClaim(bizExp, gold);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-xl overflow-hidden rounded-[2.25rem] border border-gold/40 bg-gradient-to-br from-[#fff7d8] to-[#ffdda2] p-4 text-amber-950 shadow-gold">
        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/45 blur-3xl" />
        <div className="relative text-center">
          <p className="text-xs font-black uppercase tracking-[0.4em] text-amber-800/70">Adventure Closed</p>
          <h2 className="mt-2 text-2xl font-black">今日冒险封账成功</h2>
          <p className="mt-2 text-sm text-amber-900/75">安全线 {budget} · 今日支出 {total} · 节省 {saved}</p>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-[1.75rem] border-4 border-amber-700/25 bg-gradient-to-br from-emerald-200 via-cyan-200 to-yellow-100 shadow-inner">
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="text-6xl">💎</div>
            <h3 className="mt-2 text-3xl font-black text-amber-950">隐藏奖励</h3>
            <p className="mt-2 rounded-full bg-white/60 px-4 py-2 text-sm font-bold">BIZ EXP +{bizExp} · 金币 +{gold}</p>
            <p className="mt-3 text-xs font-semibold text-amber-900/70">刮开 48% 以上即可领取</p>
          </div>
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="relative z-10 block aspect-[14/9] w-full touch-none cursor-crosshair"
          />
        </div>

        <div className="mt-4">
          <div className="h-3 overflow-hidden rounded-full bg-amber-950/10">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-gold transition-all" style={{ width: `${Math.round(clearedRatio * 100)}%` }} />
          </div>
          <p className="mt-2 text-center text-xs font-bold text-amber-900/70">已驱散迷雾 {Math.round(clearedRatio * 100)}%</p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button onClick={onClose} className="rounded-2xl border border-amber-900/15 bg-white/35 px-4 py-3 text-sm font-black text-amber-950 transition hover:bg-white/60">
            稍后领取
          </button>
          <button
            onClick={handleClaim}
            disabled={!canClaim}
            className="rounded-2xl border border-amber-900/15 bg-gradient-to-r from-gold to-amber-300 px-4 py-3 text-sm font-black text-amber-950 shadow-gold transition enabled:hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-45"
          >
            领取奖励
          </button>
        </div>
      </div>
    </div>
  );
}
