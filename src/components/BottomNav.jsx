import { ClipboardList, LayoutDashboard, TrendingUp, Users } from 'lucide-react';

const ICONS = {
  dashboard: LayoutDashboard,
  check: ClipboardList,
  trend: TrendingUp,
  users: Users,
};

export default function BottomNav({ tabs, active, onChange }) {
  return (
    <nav className="print:hidden fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)]">
      <ul
        className="mx-auto grid max-w-md"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      >
        {tabs.map((t) => {
          const Icon = ICONS[t.id];
          const on = t.id === active;
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onChange(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`flex w-full flex-col items-center gap-0.5 py-2 text-xs ${
                  on ? 'font-semibold text-emerald-700' : 'text-stone-500'
                }`}
              >
                <Icon size={22} />
                {t.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
