import { itemKg, nameKey } from './groups';
import { fmtMoney, fmtNum } from './format';

// จัดกลุ่มตามชื่อผัก (ไม่สนช่องว่างและตัวพิมพ์) แล้วสรุปจำนวนแยกตามหน่วย
export function buildSummary(items, prices) {
  const groups = new Map();
  for (const it of items) {
    const key = nameKey(it.name);
    if (!groups.has(key)) {
      groups.set(key, { key, name: it.name.trim(), items: [], units: new Map(), kg: 0, cost: 0, costCount: 0 });
    }
    const g = groups.get(key);
    g.items.push(it);
    g.kg += itemKg(it);
    g.units.set(it.unit, (g.units.get(it.unit) ?? 0) + it.quantity);
    const c = prices[it.id]?.cost;
    if (c != null) {
      g.cost += it.quantity * c;
      g.costCount += 1;
    }
  }

  const rows = [...groups.values()]
    .sort((a, b) => a.name.localeCompare(b.name, 'th'))
    .map((g) => ({
      ...g,
      unitText: [...g.units].map(([u, q]) => `${fmtNum(q)} ${u}`).join(', '),
      missingCost: g.costCount < g.items.length,
    }));

  return {
    rows,
    totalKg: rows.reduce((s, r) => s + r.kg, 0),
    totalCost: rows.reduce((s, r) => s + r.cost, 0),
    anyMissingCost: rows.some((r) => r.missingCost),
  };
}

// ข้อความสำหรับ "คัดลอกสรุป" (แยกตามสิทธิ์: staff ไม่มียอดเงิน)
export function summaryText(summary, date, canSeeMoney) {
  const lines = [`สรุปผักเข้า ${date}`];
  for (const r of summary.rows) {
    const parts = [r.name, r.unitText, `${fmtNum(r.kg)} กก.`];
    if (canSeeMoney) parts.push(r.costCount ? fmtMoney(r.cost) : '—');
    lines.push(parts.join(' | '));
  }
  const totals = [`รวม`, '', `${fmtNum(summary.totalKg)} กก.`];
  if (canSeeMoney) totals.push(fmtMoney(summary.totalCost));
  lines.push(totals.join(' | '));
  return lines.join('\n');
}
