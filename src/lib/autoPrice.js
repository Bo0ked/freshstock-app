import { itemKg, nameKey } from './groups';

const round2 = (n) => Math.round(n * 100) / 100;

// ราคาทุนต่อ กก. ของแต่ละชื่อ จากแถวที่เจ้าของกรอกเอง (auto = false) ในวันเดียวกัน
// สูตร: Σ(จำนวน × ทุน) / Σ(จำนวน × กก./หน่วย)
export function manualRefPerKg(dayItems, prices) {
  const acc = new Map();
  for (const it of dayItems) {
    const p = prices[it.id];
    if (!p || p.cost == null || p.auto) continue;
    const k = nameKey(it.name);
    const a = acc.get(k) ?? { cost: 0, kg: 0 };
    a.cost += it.quantity * p.cost;
    a.kg += itemKg(it);
    acc.set(k, a);
  }
  const out = new Map();
  for (const [k, a] of acc) {
    if (a.kg > 0) out.set(k, a.cost / a.kg);
  }
  return out;
}

// แถวที่ต้องเติม/ปรับราคาทุนอัตโนมัติ: { [itemId]: ทุนต่อหน่วย }
// - แถวที่กรอกเอง (auto = false) ไม่แตะ
// - แถวว่างหรือแถวที่คำนวณไว้แล้ว แต่ค่าไม่ตรงกับสูตรปัจจุบัน จะถูกคำนวณใหม่
export function computeAutoPrices(dayItems, prices) {
  const ref = manualRefPerKg(dayItems, prices);
  const out = {};
  for (const it of dayItems) {
    const perKg = ref.get(nameKey(it.name));
    if (perKg == null) continue;
    const p = prices[it.id];
    if (p && p.cost != null && !p.auto) continue;
    const target = round2(perKg * it.kg_per_unit);
    if (p && p.cost != null && Math.abs(p.cost - target) < 0.005) continue;
    out[it.id] = target;
  }
  return out;
}
