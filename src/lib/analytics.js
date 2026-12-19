import { itemKg, nameKey } from './groups';
import { fmtPct } from './format';

export function itemsForDate(data, date) {
  const list = data.lists.find((l) => l.list_date === date);
  return list ? data.items.filter((i) => i.list_id === list.id) : [];
}

// สรุปของวันหนึ่ง — ทุนนับเฉพาะรายการที่กรอกราคาทุนแล้ว (เหมือน view price_trend)
export function dayStats(items, prices) {
  let totalKg = 0;
  let totalCost = 0;
  const byName = new Map();
  for (const it of items) {
    totalKg += itemKg(it);
    const p = prices[it.id];
    if (p && p.cost != null) {
      const cost = it.quantity * p.cost;
      totalCost += cost;
      const key = nameKey(it.name);
      const prev = byName.get(key);
      byName.set(key, { key, name: prev?.name ?? it.name.trim(), cost: (prev?.cost ?? 0) + cost });
    }
  }
  const shares = [...byName.values()]
    .sort((a, b) => b.cost - a.cost)
    .map((s) => ({ ...s, pct: totalCost > 0 ? (s.cost / totalCost) * 100 : 0 }));
  return {
    totalKg,
    totalCost,
    shares,
    itemCount: items.length,
    nameCount: new Set(items.map((i) => nameKey(i.name))).size,
  };
}

// ทุนเฉลี่ยต่อ กก. ของชื่อผักหนึ่งชนิดในวันนั้น: Σ(จำนวน × ทุน) / Σ(จำนวน × กก./หน่วย)
export function costPerKg(items, prices, key) {
  let cost = 0;
  let kg = 0;
  for (const it of items) {
    if (nameKey(it.name) !== key) continue;
    const p = prices[it.id];
    if (!p || p.cost == null) continue;
    cost += it.quantity * p.cost;
    kg += itemKg(it);
  }
  return kg > 0 ? cost / kg : null;
}

export function trendPoints(data, key, dates) {
  return dates.map((date) => ({
    date,
    value: costPerKg(itemsForDate(data, date), data.prices, key),
  }));
}

// ชื่อผักทั้งหมดที่เคยมีราคาทุน
export function pricedNames(data) {
  const map = new Map();
  for (const it of data.items) {
    if (data.prices[it.id]?.cost != null) {
      const key = nameKey(it.name);
      if (!map.has(key)) map.set(key, it.name.trim());
    }
  }
  return [...map].map(([key, name]) => ({ key, name }));
}

export function recentEdits(data, items, limit = 10) {
  const byId = new Map(items.map((i) => [i.id, i]));
  return data.edits
    .filter((e) => byId.has(e.item_id))
    .sort((a, b) => b.edited_at.localeCompare(a.edited_at))
    .slice(0, limit)
    .map((e) => ({ ...e, itemName: byId.get(e.item_id).name, unit: byId.get(e.item_id).unit }));
}

// คำแนะนำการตั้งราคาขาย (ขั้นพื้นฐาน): ราคาแนะนำ = ทุนวันนี้ × (1 + กำไร%)
export function pricingAdvice(todayPerKg, prevPerKg, marginPct) {
  if (todayPerKg == null) {
    return { suggested: null, change: null, text: 'ยังไม่มีราคาทุนของวันนี้ กรอกราคาทุนในใบเช็กของก่อน' };
  }
  const suggested = todayPerKg * (1 + marginPct / 100);
  if (prevPerKg == null || prevPerKg === 0) {
    return { suggested, change: null, text: 'ยังไม่มีข้อมูลเปรียบเทียบ ใช้ราคาที่คำนวณได้เป็นตั้งต้น' };
  }
  const change = ((todayPerKg - prevPerKg) / prevPerKg) * 100;
  let text;
  if (change >= 5) text = `ทุนเพิ่มขึ้น ${fmtPct(change)} ควรพิจารณาปรับราคาขายขึ้น`;
  else if (change <= -5) text = `ทุนลดลง ${fmtPct(change)} อาจคงราคาเดิมเพื่อรักษากำไร`;
  else text = `ทุนค่อนข้างคงที่ (${fmtPct(change)}) คงราคาขายเดิมได้`;
  return { suggested, change, text };
}
