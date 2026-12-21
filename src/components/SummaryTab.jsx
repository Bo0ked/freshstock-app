import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Download, Printer, Share2 } from 'lucide-react';
import { can } from '../lib/constants';
import { buildSummary, summaryText } from '../lib/summary';
import { fmtMoney, fmtNum } from '../lib/format';
import { buildCsv, downloadCsv, rangeForMonths } from '../lib/csv';
import { formatThaiDate } from '../lib/dates';
import { captureAndShare } from '../lib/shareImage';

// ตารางสรุปแบบอ่านอย่างเดียว — แก้ราคาทุนที่หน้า "เช็กผักเข้า"
// staff: รายการชื่อ | จำนวน | รวม (กก.)
// owner / admin: รายการชื่อ | จำนวน | ทุน (฿/หน่วย) | รวม (฿ / กก.)
export default function SummaryTab({ date, role, data, items, actions }) {
  const money = can(role, 'viewPrices'); // owner / admin
  const summary = useMemo(() => buildSummary(items, data.prices), [items, data.prices]);
  const list = data.lists.find((l) => l.list_date === date);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const captureRef = useRef(null); // ส่วนที่แคปเป็นรูป: หัวข้อ + ตาราง
  const scrollRef = useRef(null); // กล่องที่มีแถบเลื่อนแนวนอน

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(summary, date, money));
      setMsg('คัดลอกสรุปแล้ว');
    } catch {
      setMsg('คัดลอกไม่สำเร็จ ลองใหม่อีกครั้ง');
    }
  };

  const shareImage = async () => {
    if (!captureRef.current) return;
    const tag = money ? 'owner' : 'staff';
    setBusy(true);
    setMsg('');
    try {
      const result = await captureAndShare({
        node: captureRef.current,
        scrollEl: scrollRef.current,
        filename: `freshstock-${date}-${tag}.png`,
        title: `สรุปเช็กผักเข้า ${date}`,
      });
      if (result === 'downloaded') setMsg('ดาวน์โหลดรูปแล้ว');
      else if (result === 'shared') setMsg('แชร์รูปแล้ว');
    } catch (e) {
      setMsg(`แชร์รูปไม่สำเร็จ: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  // ชื่อไฟล์ PDF จาก "Save as PDF" มาจาก document.title ตอนสั่งพิมพ์
  const printTable = () => {
    const prev = document.title;
    const restore = () => {
      document.title = prev || 'FreshStock';
    };
    document.title = `FreshStock-สรุป-${date}`;
    window.addEventListener('afterprint', restore, { once: true });
    setTimeout(restore, 120000); // กันไว้กรณีไม่มี afterprint
    window.print();
  };

  return (
    <div className="space-y-4">
      <div className="print:hidden flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
        >
          <Copy size={16} /> คัดลอกสรุป
        </button>
        <button
          type="button"
          onClick={printTable}
          className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
        >
          <Printer size={16} /> พิมพ์ตาราง
        </button>
        <button
          type="button"
          onClick={shareImage}
          disabled={busy || items.length === 0}
          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          <Share2 size={16} /> {busy ? 'กำลังสร้างรูป…' : 'แชร์เป็นรูปภาพ'}
        </button>
        {msg && <p className="w-full text-xs text-stone-500">{msg}</p>}
      </div>

      <div
        ref={captureRef}
        className="space-y-3 rounded-2xl bg-white p-4 shadow-sm print:rounded-none print:p-0 print:shadow-none"
      >
        <h2 className="text-base font-bold">สรุปเช็กผักเข้าประจำวัน - {formatThaiDate(date)}</h2>

        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-500">ยังไม่มีรายการผักของวันนี้</p>
        ) : (
          <div ref={scrollRef} className="print-wrap overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-emerald-50 text-left text-xs text-stone-600">
                  <th className="sticky left-0 z-10 bg-emerald-50 px-3 py-2 whitespace-nowrap">รายการชื่อ</th>
                  <th className="px-3 py-2 whitespace-nowrap">จำนวน</th>
                  {money && <th className="px-3 py-2 whitespace-nowrap">ทุน (฿/หน่วย)</th>}
                  <th className="px-3 py-2 text-right whitespace-nowrap">{money ? 'รวม (฿ / กก.)' : 'รวม (กก.)'}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-stone-100">
                {summary.rows.map((r) => (
                  <tr key={r.key} className="align-top">
                    <td className="sticky left-0 z-0 bg-white px-3 py-2 font-semibold whitespace-nowrap">{r.name}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{r.unitText}</td>

                    {money && (
                      <td className="px-3 py-2 whitespace-nowrap">
                        <UnitCosts items={r.items} prices={data.prices} />
                      </td>
                    )}

                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      {money && <div className="font-semibold">{r.costCount ? fmtMoney(r.cost) : '—'}</div>}
                      <div className={money ? 'text-xs text-stone-500' : ''}>{fmtNum(r.kg)} กก.</div>
                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot className="border-t-2 border-stone-200 bg-stone-50 font-semibold">
                <tr>
                  <td className="sticky left-0 z-0 bg-stone-50 px-3 py-2 whitespace-nowrap">รวมทั้งหมด</td>
                  <td className="px-3 py-2" />
                  {money && <td className="px-3 py-2" />}
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {money && <div>{fmtMoney(summary.totalCost)}</div>}
                    <div className={money ? 'text-xs font-normal text-stone-500' : ''}>
                      {fmtNum(summary.totalKg)} กก.
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {money && summary.anyMissingCost && (
        <p className="print:hidden text-xs text-stone-500">
          * บางรายการยังไม่มีราคาทุน ยอดรวมจึงนับเฉพาะรายการที่กรอกแล้ว
        </p>
      )}

      {money && (
        <DailyNote listId={list?.id} initial={list?.daily_note ?? ''} onSave={actions.saveDailyNote} />
      )}

      {money && <CsvExport data={data} selectedDate={date} />}
    </div>
  );
}

// ราคาทุนต่อหน่วย (อ่านอย่างเดียว): รายการเดียวแสดงบรรทัดเดียว หลายรายการแยกตามหน่วย
function UnitCosts({ items, prices }) {
  if (items.length === 1) {
    const it = items[0];
    const c = prices[it.id]?.cost ?? null;
    return <span>{c == null ? '—' : `${fmtMoney(c)}/${it.unit}`}</span>;
  }
  return (
    <div className="space-y-0.5">
      {items.map((it) => {
        const c = prices[it.id]?.cost ?? null;
        return (
          <div key={it.id}>
            <span className="text-stone-500">{it.unit}: </span>
            {c == null ? '—' : fmtMoney(c)}
          </div>
        );
      })}
    </div>
  );
}

// หมายเหตุประจำวัน (check_lists.daily_note) — อยู่นอกตาราง ไม่แสดงตอนพิมพ์
function DailyNote({ listId, initial, onSave }) {
  const [text, setText] = useState(initial);
  const base = useRef(initial);

  // รีโหลดแบบ Realtime: ตามค่าจริงเฉพาะเมื่อผู้ใช้ยังไม่ได้แก้
  useEffect(() => {
    setText((t) => (t === base.current ? initial : t));
    base.current = initial;
  }, [initial]);

  const changed = text !== initial;

  return (
    <section className="print:hidden space-y-2 rounded-2xl bg-white p-4 shadow-sm">
      <h3 className="font-bold">หมายเหตุประจำวัน</h3>
      {!listId ? (
        <p className="text-sm text-stone-500">ยังไม่มีใบเช็กของวันนี้ เพิ่มรายการก่อนจึงบันทึกหมายเหตุได้</p>
      ) : (
        <>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-xl border border-stone-300 p-3 text-sm"
            placeholder="เช่น ผักชีเข้าน้อยเพราะฝนตก"
          />
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!changed}
              onClick={() => onSave(listId, text)}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
            >
              บันทึกหมายเหตุ
            </button>
          </div>
        </>
      )}
    </section>
  );
}

// Export CSV สำหรับยื่นภาษี (owner / admin) — เลือกเดือนสิ้นสุดและช่วงย้อนหลัง
function CsvExport({ data, selectedDate }) {
  const [endMonth, setEndMonth] = useState(selectedDate.slice(0, 7));
  const [months, setMonths] = useState(1);

  const exportCsv = () => {
    const { start, end } = rangeForMonths(endMonth, months);
    const text = buildCsv({ lists: data.lists, items: data.items, prices: data.prices, start, end });
    downloadCsv(`freshstock-${start}-${end}.csv`, text);
  };

  return (
    <section className="print:hidden space-y-3 rounded-2xl bg-white p-4 shadow-sm">
      <h3 className="font-bold">Export CSV (ยื่นภาษี)</h3>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs text-stone-500">
          สิ้นสุดเดือน
          <input
            type="month"
            value={endMonth}
            onChange={(e) => e.target.value && setEndMonth(e.target.value)}
            className="h-10 rounded-lg border border-stone-300 px-2 text-sm text-stone-800"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-stone-500">
          ย้อนหลัง
          <select
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="h-10 rounded-lg border border-stone-300 px-2 text-sm text-stone-800"
          >
            <option value={1}>1 เดือน</option>
            <option value={3}>3 เดือน</option>
            <option value={6}>6 เดือน</option>
            <option value={13}>13 เดือน</option>
          </select>
        </label>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-10 items-center gap-1 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white"
        >
          <Download size={16} /> ดาวน์โหลด .csv
        </button>
      </div>
    </section>
  );
}
