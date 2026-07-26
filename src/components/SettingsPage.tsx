import { PRIVACY_STORAGE_NOTE } from '../constants/app';

interface SettingsPageProps {
  webhookUrl: string;
  token: string;
  onWebhookUrlChange: (value: string) => void;
  onTokenChange: (value: string) => void;
  onSave: () => void;
  isSaving?: boolean;
  appVersion: string;
}

export function SettingsPage({
  webhookUrl,
  token,
  onWebhookUrlChange,
  onTokenChange,
  onSave,
  isSaving,
  appVersion,
}: SettingsPageProps) {
  return (
    <section className="rounded-[2rem] border border-white/20 bg-white/10 p-4 text-white shadow-2xl backdrop-blur-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-violet-100/75">Magic Contract</p>
          <h2 className="mt-1 text-xl font-bold">魔法契约配置页</h2>
          <p className="mt-2 text-sm text-white/75">为后续接入 Coze / 飞书多维表格后端预留安全契约入口，并支持本地保存。</p>
        </div>
        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.35em] text-white/70">{appVersion}</span>
      </div>

      <div className="mt-4 space-y-3">
        <label className="block">
          <span className="mb-1 block text-xs uppercase tracking-[0.3em] text-white/70">Webhook URL</span>
          <input
            value={webhookUrl}
            onChange={(event) => onWebhookUrlChange(event.target.value)}
            placeholder="https://..."
            className="w-full rounded-2xl border border-white/15 bg-slate-950/25 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none ring-0"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs uppercase tracking-[0.3em] text-white/70">Token</span>
          <input
            value={token}
            onChange={(event) => onTokenChange(event.target.value)}
            placeholder="••••••••"
            className="w-full rounded-2xl border border-white/15 bg-slate-950/25 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none ring-0"
          />
        </label>
      </div>

      <button
        onClick={onSave}
        disabled={isSaving}
        className="mt-4 w-full rounded-2xl border border-violet-200/30 bg-gradient-to-r from-violet-500 to-cyan-400 px-4 py-3 text-sm font-black text-white shadow-lg transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? '正在封印契约...' : '保存魔法契约'}
      </button>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[1.75rem] border border-violet-200/20 bg-violet-500/10 p-4 text-sm text-violet-50">
          <p className="font-semibold">安全与隐私</p>
          <p className="mt-1 leading-relaxed">{PRIVACY_STORAGE_NOTE}</p>
          <p className="mt-2 leading-relaxed">当前版本默认离线优先；没有配置后端时，所有数据变更都会先保存在本地。</p>
        </div>
        <div className="rounded-[1.75rem] border border-white/15 bg-slate-950/25 p-4 text-sm text-white/80">
          <p className="font-semibold text-white">上线前提示</p>
          <p className="mt-1 leading-relaxed">建议发布前先在手机上点击一次安装，并确认离线、刮刮乐与封账流程都可正常使用。</p>
        </div>
      </div>
    </section>
  );
}
