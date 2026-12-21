import { useEffect, useRef, useState } from 'react';
import { fmtMoney, fmtNum, parseMoney } from '../lib/format';

// ราคาทุนคิดต่อหนึ่งหน่วยของแถวนั้น — เห็นเฉพาะเจ้าของและผู้พัฒนา
export default function PriceInputs({ item, price, autoPerKg, onSetCost }) {
  const cost = price?.cost ?? null;

  const commit = (raw) => {
    const n = parseMoney(raw);
    if (n === undefined) return; // ไม่ถูกต้อง — ปล่อยค่าเดิมไว้
    if (n === cost) return;
    onSetCost(item.id, n);
  };

  return (
    <div className="mt-3 space-y-2 rounded-xl bg-stone-50 p-2">
      <CostField label={`ทุน (฿/${item.unit})`} initial={cost} onCommit={commit} />
      {cost != null && price?.auto && (
        <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
          คำนวณจาก {autoPerKg != null ? `${fmtNum(autoPerKg)} ฿/กก.` : 'ราคาต่อ กก. ของชื่อเดียวกัน'}
        </span>
      )}
      {cost != null && (
        <p className="text-right text-xs text-stone-500">
          ทุนรวมแถวนี้ {fmtMoney(item.quantity * cost)}
        </p>
      )}
    </div>
  );
}

export function CostField({ label, initial, onCommit }) {
  const [value, setValue] = useState(initial == null ? '' : String(initial));
  const focused = useRef(false);

  // รีโหลดแบบ Realtime ไม่ควรทับค่าที่ผู้ใช้กำลังพิมพ์อยู่
  useEffect(() => {
    if (!focused.current) setValue(initial == null ? '' : String(initial));
  }, [initial]);

  return (
    <label className="flex flex-col gap-1 text-xs text-stone-500">
      {label}
      <input
        inputMode="decimal"
        value={value}
        onFocus={() => {
          focused.current = true;
        }}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => {
          focused.current = false;
          onCommit(value);
        }}
        placeholder="ยังไม่กรอก"
        className="h-9 rounded-lg border border-stone-300 bg-white px-2 text-right text-sm text-stone-800"
      />
    </label>
  );
}
