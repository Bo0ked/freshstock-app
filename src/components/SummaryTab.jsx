import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Download, Printer } from 'lucide-react';
import { can } from '../lib/constants';
import { buildSummary, summaryText } from '../lib/summary';
import { fmtMoney, fmtNum, parseMoney } from '../lib/format';
import { buildCsv, downloadCsv, rangeForMonths } from '../lib/csv';
import { CostField } from './PriceInputs';
import BlurInput from './BlurInput';

// ตารางสรุปของวันที่เลือก — staff เห็นแค่ รายการชื่อ / จำนวน / รวม(กก.)
export default function SummaryTab({ date, role, data, items, actions }) {
  const money = can(role, 'viewPrices'); // owner / admin
  const canExport = money;
  const summary = useMemo(() => buildSummary(items, data.prices), [items, data.prices]);
  const list = data.lists.find((l) => l.list_date === date);
  const [msg, setMsg] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(summary, date, money));
      setMsg('คัดลอกสรุปแล้ว');
    } catch {
      setMsg('คัดลอกไม่สำเร็จ ลองใหม่อีกครั้ง');
    }
  };

  const saveCost = (item) => (raw) => {
    const n = parseMoney(raw);
    if (n === undefined) return; // ไม่ถูกต้อง — ปล่อยค่าเดิม
    if (n === (data.prices[item.id]?.cost ?? null)) return;
    actions.setCost(item.id, n);
  };

  return (
    <div className="space-y-4">
      {canExport && (
        <div className="print:hidden flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          >
            <Copy size={16} /> คัดลอกสรุป
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          >
            <Printer size={16} /> พิมพ์ตาราง
          </button>
          {msg && <p className="self-center text-xs text-stone-500">{msg}</p>}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-stone-500 shadow-sm">
          ยังไม่มีรายการผักของวันนี้
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="bg-emerald-50 text-left text-xs text-stone-600">
                <th className="sticky left-0 z-10 bg-emerald-50 px-3 py-2 whitespace-nowrap">รายการชื่อ</th>
                <th className="px-3 py-2 whitespace-nowrap">จำนวน</th>
                {money && <th className="px-3 py-2 whitespace-nowrap">ราคาทุน (฿/หน่วย)</th>}
                <th className="px-3 py-2 text-right whitespace-nowrap">{money ? 'รวม (฿)' : 'รวม (กก.)'}</th>
                {money && <th className="px-3 py-2 whitespace-nowrap">หมายเหตุ</th>}
              </tr>
            </thead>

            <tbody className="divide-y divide-stone-100">
              {summary.rows.map((r) => {
                const multi = r.items.length > 1;
                return (
                  <tr key={r.key} className="align-top">
                    <td className="sticky left-0 z-0 bg-white px-3 py-2 font-semibold whitespace-nowrap">{r.name}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{r.unitText}</td>

                    {money && (
                      <td className="px-3 py-2">
                        <div className="space-y-2">
                          {r.items.map((it) => (
                            <CostField
                              key={it.id}
                              label={multi ? `${it.unit} (฿)` : `฿/${it.unit}`}
                              initial={data.prices[it.id]?.cost ?? null}
                              onCommit={saveCost(it)}
                            />
                          ))}
                        </div>
                      </td>
                    )}

                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      {money ? (
                        <>
                          <div className="font-semibold">{r.costCount ? fmtMoney(r.cost) : '—'}</div>
                          <div className="text-xs text-stone-500">{fmtNum(r.kg)} กก.</div>
                        </>
                      ) : (
                        `${fmtNum(r.kg)} กก.`
                      )}
                    </td>

                    {money && (
                      <td className="px-3 py-2">
                        <div className="space-y-2">
                          {r.items.map((it) => (
                            <div key={it.id} className="flex items-center gap-2">
                              {multi && <span className="w-12 text-xs text-stone-500">{it.unit}</span>}
                              <BlurInput
                                ariaLabel={`หมายเหตุ ${r.name}`}
                                initial={it.note}
                                placeholder="หมายเหตุ"
                                onCommit={(v) => actions.setNote(it.id, v)}
                                className="h-9 w-40 rounded-lg border border-stone-300 bg-white px-2 text-sm"
                              />
                            </div>
                          ))}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>

            <tfoot className="border-t-2 border-stone-200 bg-stone-50 font-semibold">
              <tr>
                <td className="sticky left-0 z-0 bg-stone-50 px-3 py-2 whitespace-nowrap">รวมทั้งหมด</td>
                <td className="px-3 py-2" />
                {money && <td className="px-3 py-2" />}
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  {money ? (
                    <>
                      <div>{fmtMoney(summary.totalCost)}</div>
                      <div className="text-xs font-normal text-stone-500">{fmtNum(summary.totalKg)} กก.</div>
                    </>
                  ) : (
                    `${fmtNum(summary.totalKg)} กก.`
                  )}
                </td>
                {money && <td className="px-3 py-2" />}
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {money && summary.anyMissingCost && (
        <p className="text-xs text-stone-500">* บางรายการยังไม่มีราคาทุน ยอดรวมจึงนับเฉพาะรายการที่กรอกแล้ว</p>
      )}

      {money && <DailyNote listId={list?.id} initial={list?.daily_note ?? ''} onSave={actions.saveDailyNote} />}

      {canExport && <CsvExport data={data} selectedDate={date} />}
    </div>
  );
}

// หมายเหตุประจำวัน (check_lists.daily_note)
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
