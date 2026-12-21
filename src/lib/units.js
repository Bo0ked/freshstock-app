// หน่วยที่หมายถึงกิโลกรัม: เมื่อเลือกหน่วยเหล่านี้ กก./หน่วย จะเริ่มที่ 1 อัตโนมัติ
const KG_UNITS = new Set(['โล', 'กิโล', 'กิโลกรัม', 'กก', 'กก.', 'kg', 'kgs']);

const normUnit = (u) => String(u ?? '').trim().toLowerCase().replace(/\s+/g, '');

export const isKgUnit = (u) => KG_UNITS.has(normUnit(u));
