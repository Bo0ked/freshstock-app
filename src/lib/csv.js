// ช่วงเดือนสิ้นสุด endMonth ('YYYY-MM') ย้อนไป months เดือน (รวมเดือนนั้น)
export function rangeForMonths(endMonth, months) {
  const [y, m] = endMonth.split('-').map(Number);
  const startIdx = y * 12 + (m - 1) - (months - 1);
  const sy = Math.floor(startIdx / 12);
  const sm = (startIdx % 12) + 1;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    start: `${sy}-${String(sm).padStart(2, '0')}-01`,
    end: `${endMonth}-${String(lastDay).padStart(2, '0')}`,
  };
}

// ป้องกัน CSV injection: ค่าที่ขึ้นต้นด้วย = + - @ ให้นำหน้าด้วย '
function cell(v) {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// UTF-8 BOM ทำให้ Excel / Google Sheets อ่านภาษาไทยได้ถูกต้อง
export function buildCsv({ lists, items, prices, start, end }) {
  const listById = new Map(
    lists.filter((l) => l.list_date >= start && l.list_date <= end).map((l) => [l.id, l]),
  );
  const header = ['วันที่', 'ชื่อผัก', 'จำนวน', 'หน่วย', 'นน.รวม(กก.)', 'ราคาทุน/หน่วย', 'ทุนรวม(บาท)', 'หมายเหตุ'];

  const rows = items
    .filter((it) => listById.has(it.list_id))
    .sort((a, b) => {
      const da = listById.get(a.list_id).list_date;
      const db = listById.get(b.list_id).list_date;
      return da.localeCompare(db) || a.name.localeCompare(b.name, 'th');
    })
    .map((it) => {
      const date = listById.get(it.list_id).list_date;
      const cost = prices[it.id]?.cost ?? null;
      const kg = Math.round(it.quantity * it.kg_per_unit * 1000) / 1000;
      const total = cost == null ? '' : Math.round(it.quantity * cost * 100) / 100;
      return [date, it.name, it.quantity, it.unit, kg, cost ?? '', total, it.note ?? ''];
    });

  const body = [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  return `﻿${body}`;
}

export function downloadCsv(filename, text) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
