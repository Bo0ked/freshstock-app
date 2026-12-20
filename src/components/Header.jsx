import { Leaf, LogOut } from 'lucide-react';
import { ROLE_LABEL } from '../lib/constants';

export default function Header({ profile, onSignOut }) {
  return (
    <header className="print:hidden border-b border-stone-200 bg-white pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white">
            <Leaf size={20} />
          </div>
          <div>
            <h1 className="text-base leading-tight font-bold">FreshStock</h1>
            <p className="text-xs text-stone-500">
              {profile.display_name} · {ROLE_LABEL[profile.role]}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-700"
        >
          <LogOut size={16} /> ออกจากระบบ
        </button>
      </div>
    </header>
  );
}
