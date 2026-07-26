import { APP_NAV } from '../constants/game';

interface NavBarProps {
  active: string;
  onChange: (id: string) => void;
}

export function NavBar({ active, onChange }: NavBarProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-3xl px-4 pb-[calc(0.85rem+env(safe-area-inset-bottom))]" aria-label="主导航">
      <div className="rounded-[1.75rem] border border-white/20 bg-slate-950/72 p-2 shadow-2xl backdrop-blur-xl">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${APP_NAV.length}, minmax(0, 1fr))` }}>
          {APP_NAV.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={`切换到${item.label}`}
                className={`flex min-h-14 flex-col items-center justify-center rounded-2xl px-1 py-2 text-[11px] font-black transition active:scale-95 ${
                  isActive ? 'bg-gradient-to-br from-gold/35 to-magic-mint/15 text-white shadow-gold ring-1 ring-gold/35' : 'text-white/68 hover:bg-white/8'
                }`}
              >
                <span className="text-lg" aria-hidden="true">{item.emoji}</span>
                <span className="mt-0.5 whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
