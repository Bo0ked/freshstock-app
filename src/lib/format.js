const numFmt = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 3 });
const moneyFmt = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 2 });

export const round3 = (n) => Math.round(n * 1000) / 1000;

export const fmtNum = (n) => numFmt.format(Number(n) || 0);

export const fmtMoney = (n) => `฿${moneyFmt.format(Number(n) || 0)}`;

export const fmtPct = (n) => `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;

// จำนวนต้องเป็นตัวเลขที่ไม่ติดลบ คืน null ถ้าไม่ถูกต้อง (รวมช่องว่าง)
export function parseQty(raw) {
  const t = String(raw ?? '').trim();
  if (!t) return null;
  const n = Number(t);
  if (!Number.isFinite(n) || n < 0 || n > 999999999) return null;
  return round3(n);
}

// ราคา: คืน null ถ้าเว้นว่าง (ยังไม่กรอก), undefined ถ้าไม่ถูกต้อง, ไม่เช่นนั้นคืนตัวเลข
export function parseMoney(raw) {
  const t = String(raw ?? '').trim();
  if (!t) return null;
  const n = Number(t);
  if (!Number.isFinite(n) || n < 0) return undefined;
  return Math.round(n * 100) / 100;
}
