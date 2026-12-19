import { useMemo, useState } from 'react';
import { costPerKg, itemsForDate, pricedNames, pricingAdvice, trendPoints } from '../lib/analytics';
import { addDays, dateRange, formatThaiDate } from '../lib/dates';
import { fmtNum, fmtPct } from '../lib/format';
import TrendChart from './TrendChart';

const perKg = (v) => (v == null ? '—' : `฿${fmtNum(Math.round(v * 100) / 100)}/กก.`);

export default function TrendTab({ data, date }) {
  const names = useMemo(() => pricedNames(data), [data]);
  const [picked, setPicked] = useState(null);
  const [margin, setMargin] = useState(20);

  const key = names.some((n) => n.key === picked) ? picked : names[0]?.key;
  const dates = useMemo(() => dateRange(date, 5), [date]);
  const points = useMemo(
    () => (key ? trendPoints(data, key, dates) : []),
    [data, key, dates],
  );

  if (!key) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-sm text-stone-500 shadow-sm">
        ยังไม่มีราคาทุน กรอกราคาทุนในหน้าเช็กผักเข้าก่อน
      </div>
    );
  }

  const todayPerKg = points[points.length - 1]?.value ?? null;
  const compareDate = addDays(date, -5);
  const prevPerKg = costPerKg(itemsForDate(data, compareDate), data.prices, key);
  const advice = pricingAdvice(todayPerKg, prevPerKg, Number(margin) || 0);
  const pctText = advice.change == null ? '—' : fmtPct(advice.change);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {names.map((n) => (
          <button
            key={n.key}
            type="button"
            onClick={() => setPicked(n.key)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${
              n.key === key ? 'bg-emerald-600 font-semibold text-white' : 'bg-white text-stone-600 shadow-sm'
            }`}
          >
            {n.name}
          </button>
        ))}
      </div>

      <section className="space-y-2 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-bold">ทุนเฉลี่ยต่อ กก. — 5 วันย้อนหลัง</h2>
        <TrendChart points={points} />
      </section>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Compare label={`วันนี้ (${formatThaiDate(date)})`} value={perKg(todayPerKg)} />
        <Compare label={`5 วันก่อน (${formatThaiDate(compareDate)})`} value={perKg(prevPerKg)} />
        <Compare label="% เปลี่ยนแปลง" value={pctText} />
      </div>

      <section className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <h2 className="font-bold text-emerald-900">คำแนะนำการตั้งราคาขาย</h2>
        <label className="flex items-center justify-between gap-3 text-sm">
          กำไรที่ต้องการ (%)
          <input
            inputMode="decimal"
            value={margin}
            onChange={(e) => setMargin(e.target.value)}
            className="h-9 w-24 rounded-lg border border-stone-300 bg-white px-2 text-right"
          />
        </label>
        <p className="text-sm">
          ราคาขายแนะนำ:{' '}
          <span className="font-bold">{advice.suggested == null ? '—' : perKg(advice.suggested)}</span>
        </p>
        <p className="text-sm text-stone-700">{advice.text}</p>
      </section>
    </div>
  );
}

function Compare({ label, value }) {
  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm">
      <p className="text-[11px] leading-tight text-stone-500">{label}</p>
      <p className="mt-1 text-sm font-bold">{value}</p>
    </div>
  );
}
