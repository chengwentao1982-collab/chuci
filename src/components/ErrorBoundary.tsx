import { Component, type ErrorInfo, type ReactNode } from 'react';
import { APP_VERSION } from '../constants/app';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[Magic Academy Error]', error, info.componentStack);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="min-h-screen bg-academy-gradient px-4 py-8 text-white">
        <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center">
          <div className="rounded-[2rem] border border-rose-200/30 bg-slate-950/35 p-5 text-center shadow-2xl backdrop-blur-md">
            <div className="text-5xl drop-shadow-[0_0_18px_rgba(251,113,133,.8)]">🪄</div>
            <p className="mt-4 text-xs uppercase tracking-[0.4em] text-rose-100/75">Recovery Spell</p>
            <h1 className="mt-2 text-2xl font-black">魔法阵短暂失控</h1>
            <p className="mt-3 text-sm leading-7 text-white/75">别担心，你的冒险记录默认保存在本地。请刷新页面重新进入学院。</p>
            {this.state.message ? <p className="mt-3 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-xs text-white/60">{this.state.message}</p> : null}
            <button
              onClick={() => window.location.reload()}
              className="mt-5 w-full rounded-2xl border border-gold/35 bg-gradient-to-r from-gold to-amber-300 px-4 py-3 text-sm font-black text-slate-900 shadow-gold"
            >
              重新编织魔法阵
            </button>
            <p className="mt-4 text-[11px] uppercase tracking-[0.35em] text-white/45">{APP_VERSION}</p>
          </div>
        </section>
      </main>
    );
  }
}
