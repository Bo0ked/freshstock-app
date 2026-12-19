// คีย์สำหรับ Group: ตัดช่องว่างหัวท้าย, ยุบช่องว่างซ้ำ, ไม่สนตัวพิมพ์
export const nameKey = (name) => String(name ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

export const itemKg = (it) => it.quantity * it.kg_per_unit;

export function groupItems(items) {
  const map = new Map();
  for (const it of items) {
    const key = nameKey(it.name);
    if (!map.has(key)) {
      map.set(key, { key, name: it.name.trim(), items: [], totalKg: 0 });
    }
    const g = map.get(key);
    g.items.push(it);
    g.totalKg += itemKg(it);
  }
  return [...map.values()];
}
