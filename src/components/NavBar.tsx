import { APP_NAV } from '../constants/game';

interface NavBarProps {
  active: string;
  onChange: (id: string) => void;
}

export function NavBar({ active, onChange }: NavBarProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-3xl px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]" aria-label="主导航">
      <div className="rounded-[1.75rem] border border-white/20 bg-slate-950/70 p-2 shadow-2xl backdrop-blur-xl">
        <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(' + APP_NAV.length + ', minmax(0, 1fr))' }}>
          {APP_NAV.map((item) => {
            const isActive = active === item.id;
            const itemClass = isActive ? 'bg-gradient-to-br from-gold/30 to-white/10 text-white shadow-gold ring-1 ring-gold/30' : 'text-white/70 hover:bg-white/5';
            return (
              <button
                key={item.id}
                onClick={() => onChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={`切换到${item.label}`}
                className={'flex flex-col items-center justify-center rounded-2xl px-1.5 py-3 text-[11px] font-semibold transition sm:text-xs ' + itemClass}
              >
                <span className="text-lg sm:text-xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="mt-1 whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
