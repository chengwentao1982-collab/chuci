import type { Quest } from '../types/game';

interface QuestBoardProps {
  quests: Quest[];
  onAction: (questId: string, action: 'start' | 'complete' | 'overdue') => void;
}

const badgeClasses: Record<Quest['status'], string> = {
  available: 'bg-cyan-400/20 text-cyan-50 border-cyan-200/30',
  in_progress: 'bg-amber-400/20 text-amber-50 border-amber-200/30',
  completed: 'bg-emerald-400/20 text-emerald-50 border-emerald-200/30',
  overdue: 'bg-rose-500/20 text-rose-50 border-rose-200/30',
};

export function QuestBoard({ quests, onAction }: QuestBoardProps) {
  return (
    <section className="rounded-[2rem] border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/70">Quest Board</p>
          <h2 className="mt-1 text-xl font-bold text-white">日常修行 / 悬赏委托</h2>
        </div>
        <div className="rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">双轨制</div>
      </div>

      <div className="mt-4 grid gap-3">
        {quests.map((quest) => {
          return (
            <article key={quest.id} className="rounded-[1.75rem] border border-white/15 bg-slate-950/25 p-4 text-white shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl shadow-inner">{quest.icon}</div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold">{quest.title}</h3>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeClasses[quest.status]}`}>{quest.status}</span>
                    </div>
                    <p className="mt-1 text-sm text-white/75">{quest.description}</p>
                  </div>
                </div>
                <div className="text-right text-xs text-white/70">
                  <div className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-semibold text-white">{quest.category === 'dailies' ? '日常修行' : '悬赏委托'}</div>
                  {quest.dueAt ? <p className="mt-2">截止：{quest.dueAt}</p> : <p className="mt-2">每日零点重置</p>}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-2xl border border-gold/25 bg-gold/10 p-3">
                  <p className="text-xs uppercase tracking-[0.3em] text-gold">奖励 / 惩罚</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full bg-white/10 px-3 py-1">EXP {quest.reward.exp}</span>
                    <span className="rounded-full bg-white/10 px-3 py-1">金币 {quest.reward.gold}</span>
                    {quest.reward.hpPenalty ? <span className="rounded-full bg-rose-500/15 px-3 py-1 text-rose-100">逾期 HP -{quest.reward.hpPenalty}</span> : null}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/5 p-3 text-xs text-white/80">
                  <p className="font-semibold text-white">任务操作</p>
                  <p className="mt-2">当前分类：{quest.category === 'dailies' ? '日常修行' : '悬赏委托'}</p>
                  <p className="mt-1">当前阶段：{quest.status}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {quest.status === 'available' ? (
                  <button
                    onClick={() => onAction(quest.id, 'start')}
                    className="rounded-xl border border-cyan-200/30 bg-cyan-400/15 px-3 py-2 text-sm font-bold text-cyan-50 transition hover:bg-cyan-400/25"
                  >
                    开始修行
                  </button>
                ) : null}

                {quest.status === 'in_progress' ? (
                  <>
                    <button
                      onClick={() => onAction(quest.id, 'complete')}
                      className="rounded-xl border border-emerald-200/30 bg-emerald-400/15 px-3 py-2 text-sm font-bold text-emerald-50 transition hover:bg-emerald-400/25"
                    >
                      完成任务
                    </button>
                    {quest.category === 'bounties' ? (
                      <button
                        onClick={() => onAction(quest.id, 'overdue')}
                        className="rounded-xl border border-rose-200/30 bg-rose-500/15 px-3 py-2 text-sm font-bold text-rose-50 transition hover:bg-rose-500/25"
                      >
                        标记逾期
                      </button>
                    ) : (
                      <button className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm font-bold text-white/60" disabled>
                        日常无惩罚
                      </button>
                    )}
                  </>
                ) : null}

                {quest.status === 'completed' ? (
                  <button className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm font-bold text-emerald-100" disabled>
                    已完成归档
                  </button>
                ) : null}

                {quest.status === 'overdue' ? (
                  <button className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm font-bold text-rose-100" disabled>
                    逾期惩罚已结算
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
