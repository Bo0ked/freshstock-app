import { useState } from 'react';
import { Plus } from 'lucide-react';
import { parseQty } from '../lib/format';

// ทุกแถวพิมพ์ชื่อ หน่วย และกก./หน่วย เอง
export default function AddItemForm({ date, unitSuggestions, onAdd }) {
  const [form, setForm] = useState({ name: '', quantity: '1', unit: '', kg: '' });
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const qty = parseQty(form.quantity);
    const kg = Number(form.kg);
    if (!form.name.trim()) return setError('กรอกชื่อผัก');
    if (qty === null) return setError('จำนวนต้องเป็นตัวเลขที่ไม่ติดลบ');
    if (!form.unit.trim()) return setError('กรอกหน่วย เช่น เข่ง กก. ถุง');
    if (!(kg > 0)) return setError('กรอกน้ำหนักต่อหน่วย (กก.) ให้มากกว่า 0');

    onAdd({ date, name: form.name.trim(), quantity: qty, unit: form.unit.trim(), kgPerUnit: kg });
    // เก็บหน่วยและกก./หน่วยไว้ เพื่อกรอกรายการถัดไปได้เร็วขึ้น
    setForm((f) => ({ ...f, name: '', quantity: '1' }));
    setError('');
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
      <h2 className="font-bold">เพิ่มรายการผัก</h2>

      <div className="grid grid-cols-2 gap-2">
        <label className="col-span-2 flex flex-col gap-1 text-xs text-stone-500">
          ชื่อผัก
          <input
            value={form.name}
            onChange={set('name')}
            placeholder="เช่น ผักชี"
            className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-stone-500">
          จำนวน
          <input
            inputMode="decimal"
            value={form.quantity}
            onChange={set('quantity')}
            className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-stone-500">
          หน่วย
          <input
            list="unit-suggest"
            value={form.unit}
            onChange={set('unit')}
            placeholder="เช่น เข่ง"
            className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
          />
          <datalist id="unit-suggest">
            {unitSuggestions.map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
        </label>

        <label className="col-span-2 flex flex-col gap-1 text-xs text-stone-500">
          กก. ต่อ 1 หน่วย
          <input
            inputMode="decimal"
            value={form.kg}
            onChange={set('kg')}
            placeholder="เช่น 20"
            className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
          />
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        className="flex h-11 w-full items-center justify-center gap-1 rounded-xl bg-emerald-600 font-semibold text-white"
      >
        <Plus size={18} /> เพิ่ม
      </button>
    </form>
  );
}
