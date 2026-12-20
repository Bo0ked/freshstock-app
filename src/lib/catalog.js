import { nameKey } from './groups';

// 19 ชนิดตั้งต้น [ชื่อ, หน่วย, หมายเหตุ]
const MASTER = [
  ['ผักชี', 'โล'],
  ['ขึ้นฉ่าย', 'โล'],
  ['ฮ่องเต้', 'เข่ง'],
  ['ต้นหอม', 'ถุง'],
  ['สลัด', 'เข่ง'],
  ['หม่อม', 'มัด'],
  ['จ้อน', 'มัด'],
  ['ดอกกะหล่ำ', 'เข่ง'],
  ['ดอกกะหล่ำแป้', 'เข่ง'],
  ['ข้าวโพดอ่อน', 'ถุง'],
  ['บุ้ง', 'ถุง'],
  ['พริกแดง', 'โล'],
  ['พริกเขียว', 'โล'],
  ['ดอกหอม', 'ถุง'],
  ['ผักจี้เลียด', 'ถุง'],
  ['ใบบัวบก', 'ถุง'],
  ['หม่อมจ้อน', 'มัด'],
  ['พุทราดี', 'ถุง'],
  ['พุทราลาย', 'ถุง'],
];

const unitKey = (u) => String(u ?? '').trim().toLowerCase();

// รายการสำหรับ Dropdown: ชนิดตั้งต้นก่อน แล้วตามด้วยชื่อ/หน่วยที่เคยบันทึกจริง
// kg = กก./หน่วย ล่าสุดของชื่อ+หน่วยนั้น (ใช้เติมให้อัตโนมัติ)
export function buildCatalog(items) {
  const latest = new Map(); // "name|unit" -> kg ล่าสุด
  const sorted = [...items].sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));
  for (const it of sorted) {
    const k = `${nameKey(it.name)}|${unitKey(it.unit)}`;
    if (!latest.has(k)) latest.set(k, it.kg_per_unit);
  }

  const seen = new Set();
  const out = [];
  const add = (name, unit, hint) => {
    const k = `${nameKey(name)}|${unitKey(unit)}`;
    if (seen.has(k)) return;
    seen.add(k);
    out.push({ name, unit, hint: hint ?? null, kg: latest.get(k) ?? null, key: k });
  };

  for (const [name, unit, hint] of MASTER) add(name, unit, hint);
  for (const it of sorted) add(it.name.trim(), it.unit.trim(), null);
  return out;
}

// กรองแบบ includes ไม่สนตัวพิมพ์
export function filterCatalog(catalog, query, limit = 12) {
  const q = nameKey(query);
  const list = q ? catalog.filter((c) => nameKey(c.name).includes(q)) : catalog;
  return list.slice(0, limit);
}
