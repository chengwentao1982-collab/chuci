import { useState, type DragEvent } from 'react';
import type { MagicNote } from '../types/game';

interface ParchmentForgeProps {
  notes: MagicNote[];
  onConvertNote: (note: MagicNote) => void;
}

const NOTE_TRANSFER_MIME = 'application/x-magic-note';

function noteTintClasses(tint: MagicNote['tint']) {
  if (tint === 'sun') return 'border-yellow-200/50 bg-[#fff1c7] text-amber-950 shadow-[0_12px_30px_rgba(91,48,8,.18)]';
  if (tint === 'mint') return 'border-emerald-200/50 bg-[#dbfff0] text-emerald-950 shadow-[0_12px_30px_rgba(6,78,59,.18)]';
  return 'border-rose-200/50 bg-[#ffe3ec] text-rose-950 shadow-[0_12px_30px_rgba(136,19,55,.18)]';
}

export function ParchmentForge({ notes, onConvertNote }: ParchmentForgeProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [isOverForge, setIsOverForge] = useState(false);
  const [lastConvertedTitle, setLastConvertedTitle] = useState<string | null>(null);

  const handleDragStart = (event: DragEvent<HTMLElement>, note: MagicNote) => {
    setDraggedId(note.id);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData(NOTE_TRANSFER_MIME, note.id);
    event.dataTransfer.setData('text/plain', note.title);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setIsOverForge(false);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setIsOverForge(true);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const noteId = event.dataTransfer.getData(NOTE_TRANSFER_MIME);
    const note = notes.find((item) => item.id === noteId);
    setIsOverForge(false);
    setDraggedId(null);

    if (!note) return;
    onConvertNote(note);
    setLastConvertedTitle(note.title);
  };

  return (
    <section className="rounded-[2rem] border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/70">Parchment Alchemy</p>
          <h2 className="mt-1 text-xl font-bold text-white">羊皮纸拖拽 / 炼金炉转委托</h2>
          <p className="mt-2 text-sm text-white/70">长按或鼠标按住羊皮纸，拖入右侧魔法阵后松手，即转化为悬赏委托。</p>
        </div>
        <div className="rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">HTML5 Drag & Drop</div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="mb-3 flex items-center justify-between text-xs text-white/75">
            <span>便签区</span>
            <span>{notes.length} 张待炼化</span>
          </div>

          {notes.length === 0 ? (
            <div className="flex min-h-[180px] items-center justify-center rounded-[1.75rem] border border-dashed border-white/25 bg-slate-950/20 p-6 text-center text-sm text-white/70">
              所有羊皮纸都已进入委托板。新的灵感会在后续 API 流转中出现。
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {notes.map((note) => {
                const isDragging = draggedId === note.id;
                return (
                  <article
                    key={note.id}
                    draggable
                    onDragStart={(event) => handleDragStart(event, note)}
                    onDragEnd={handleDragEnd}
                    className={`cursor-grab rounded-[1.7rem] border p-4 transition active:cursor-grabbing ${noteTintClasses(note.tint)} ${
                      isDragging ? 'scale-95 opacity-45 ring-4 ring-gold/50' : 'hover:-translate-y-1 hover:rotate-[-1deg]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.35em] opacity-75">{note.createdAt}</p>
                      <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-bold">拖拽</span>
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold">{note.title}</h3>
                    <p className="mt-2 text-sm leading-6 opacity-90">{note.content}</p>
                    <div className="mt-4 flex items-center justify-between text-xs font-semibold opacity-80">
                      <span>✦ 魔法羊皮纸</span>
                      <span>炼成悬赏</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div
          onDragEnter={() => setIsOverForge(true)}
          onDragLeave={() => setIsOverForge(false)}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`relative isolate flex min-h-[300px] flex-col items-center justify-center overflow-hidden rounded-[2rem] border p-5 text-center transition ${
            isOverForge
              ? 'scale-[1.02] border-gold/80 bg-gold/20 shadow-gold'
              : 'border-white/20 bg-slate-950/25 shadow-inner'
          }`}
        >
          <div className="absolute inset-6 -z-10 rounded-full border border-cyan-100/30 bg-[radial-gradient(circle,rgba(114,242,199,.28),transparent_58%)] animate-pulseGlow" />
          <div className="absolute h-52 w-52 rounded-full border-4 border-dashed border-gold/45 animate-[spin_18s_linear_infinite]" />
          <div className="absolute h-36 w-36 rounded-full border border-white/30 animate-[spin_10s_linear_infinite_reverse]" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-gold/60 bg-gradient-to-br from-cyan-200/30 via-blue-500/20 to-violet-700/30 text-5xl shadow-gold">
            🔥
          </div>
          <h3 className="mt-5 text-2xl font-black text-white">炼金炉 / 魔法阵</h3>
          <p className="mt-2 max-w-xs text-sm leading-6 text-white/75">把羊皮纸丢进来，系统会通过预留 API 结构生成 B/C/A 级悬赏委托。</p>
          {lastConvertedTitle ? (
            <div className="mt-4 rounded-2xl border border-emerald-200/25 bg-emerald-400/15 px-4 py-3 text-sm text-emerald-50">
              已炼成：<span className="font-bold">{lastConvertedTitle}</span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
