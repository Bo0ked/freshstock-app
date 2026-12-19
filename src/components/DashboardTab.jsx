import { useMemo } from 'react';
import { dayStats, itemsForDate, recentEdits } from '../lib/analytics';
import { fmtMoney, fmtNum } from '../lib/format';
import { formatTime } from '../lib/dates';

export default function DashboardTab({ data, date }) {
  const items = useMemo(() => itemsForDate(data, date), [data, date]);
  const stats = useMemo(() => dayStats(items, data.prices), [items, data.prices]);
  const edits = useMemo(() => recentEdits(data, items), [data, items]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Stat label="ชนิดผัก" value={fmtNum(stats.nameCount)} />
        <Stat label="รายการ" value={fmtNum(stats.itemCount)} />
        <Stat label="น้ำหนักรวม (กก.)" value={fmtNum(stats.totalKg)} />
        <Stat label="ทุนรวมวันนี้" value={fmtMoney(stats.totalCost)} />
      </div>

      <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-bold">สัดส่วนทุนตามผัก</h2>
        {stats.shares.length === 0 ? (
          <p className="text-sm text-stone-500">ยังไม่มีราคาทุนของวันนี้</p>
        ) : (
          stats.shares.map((s) => (
            <div key={s.key} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{s.name}</span>
                <span className="text-stone-500">
                  {fmtMoney(s.cost)} · {s.pct.toFixed(1)}%
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${s.pct}%` }} />
              </div>
            </div>
          ))
        )}
      </section>

      <section className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-bold">รายการแก้จำนวนล่าสุด</h2>
        {edits.length === 0 ? (
          <p className="text-sm text-stone-500">ยังไม่มีการแก้จำนวนในวันนี้</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {edits.map((e) => (
              <li key={e.id} className="py-2 text-sm">
                <p>
                  {e.itemName}: {fmtNum(e.old_quantity)} → {fmtNum(e.new_quantity)} {e.unit}
                </p>
                <p className="text-xs text-stone-400">
                  {formatTime(e.edited_at)} · {e.editor_name}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-xs text-stone-500">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}
