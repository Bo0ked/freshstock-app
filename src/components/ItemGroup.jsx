import ItemRow from './ItemRow';
import { fmtNum } from '../lib/format';
import { nameKey } from '../lib/groups';

export default function ItemGroup({ group, role, pending, lastEdits, prices, refPerKg, actions, onEdit }) {
  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <header className="flex items-center justify-between bg-emerald-50 px-4 py-3">
        <h3 className="font-bold text-emerald-900">{group.name}</h3>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-emerald-800">
          {fmtNum(group.totalKg)} กก.
        </span>
      </header>
      <ul className="divide-y divide-stone-100">
        {group.items.map((it) => (
          <ItemRow
            key={it.id}
            item={it}
            role={role}
            raw={pending[it.id]}
            lastEdit={lastEdits.get(it.id)}
            price={prices[it.id]}
            autoPerKg={refPerKg.get(nameKey(it.name)) ?? null}
            actions={actions}
            onEdit={onEdit}
          />
        ))}
      </ul>
    </section>
  );
}
