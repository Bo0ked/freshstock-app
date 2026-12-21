import { Minus, Pencil, Plus } from 'lucide-react';
import { can } from '../lib/constants';
import { fmtNum, parseQty, round3 } from '../lib/format';
import { formatTime } from '../lib/dates';
import PriceInputs from './PriceInputs';

export default function ItemRow({ item, role, raw, lastEdit, price, autoPerKg, actions, onEdit }) {
  const hasDraft = raw !== undefined;
  const parsed = hasDraft ? parseQty(raw) : item.quantity;
  const invalid = hasDraft && parsed === null;
  const dirty = !invalid && parsed !== item.quantity;
  const base = parsed ?? item.quantity;

  const setDraft = (value) => actions.setDraft(item.id, value);
  const bump = (delta) => setDraft(String(Math.max(0, round3(base + delta))));

  return (
    <li
      className={`px-4 py-3 ${
        dirty || invalid ? 'border-l-4 border-amber-400 bg-amber-50' : 'border-l-4 border-transparent'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-stone-600">
            {fmtNum(item.quantity)} {item.unit} × {fmtNum(item.kg_per_unit)} กก./{item.unit}
          </p>
          <p className="text-xs text-stone-500">= {fmtNum(item.quantity * item.kg_per_unit)} กก.</p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="ลดจำนวน"
            onClick={() => bump(-1)}
            className="grid h-11 w-11 place-items-center rounded-xl border border-stone-300 bg-white active:bg-stone-100"
          >
            <Minus size={18} />
          </button>
          <input
            inputMode="decimal"
            aria-label="จำนวน"
            value={hasDraft ? raw : String(item.quantity)}
            onChange={(e) => setDraft(e.target.value)}
            className="h-11 w-20 rounded-xl border border-stone-300 text-center text-lg font-semibold"
          />
          <button
            type="button"
            aria-label="เพิ่มจำนวน"
            onClick={() => bump(1)}
            className="grid h-11 w-11 place-items-center rounded-xl border border-stone-300 bg-white active:bg-stone-100"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      {(dirty || invalid) && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className={`text-sm ${invalid ? 'text-red-600' : 'text-amber-900'}`}>
            {invalid
              ? 'กรอกจำนวนเป็นตัวเลขที่ไม่ติดลบ'
              : `ยังไม่บันทึก: จาก ${fmtNum(item.quantity)} → ${fmtNum(parsed)}`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={invalid}
              onClick={() => actions.saveDrafts([item.id])}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              บันทึก
            </button>
            <button
              type="button"
              onClick={() => actions.discardDrafts([item.id])}
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      {lastEdit && (
        <p className="mt-2 text-xs text-stone-400">
          แก้ล่าสุด {formatTime(lastEdit.edited_at)} · {fmtNum(lastEdit.old_quantity)} → {fmtNum(lastEdit.new_quantity)}{' '}
          โดย {lastEdit.editor_name}
        </p>
      )}

      {can(role, 'editItemMeta') && (
        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex items-center gap-1 text-sm text-stone-600 underline-offset-2 hover:underline"
          >
            <Pencil size={14} /> แก้ชื่อ/หน่วย/กก.
          </button>
        </div>
      )}

      {can(role, 'viewPrices') && (
        <PriceInputs item={item} price={price} autoPerKg={autoPerKg} onSetCost={actions.setCost} />
      )}
    </li>
  );
}
