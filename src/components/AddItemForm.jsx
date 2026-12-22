import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { parseQty } from '../lib/format';
import { filterCatalog } from '../lib/catalog';
import { isKgUnit } from '../lib/units';

// ทุกแถวพิมพ์ชื่อ หน่วย และกก./หน่วย ได้เอง — Dropdown ช่วยเติมให้เร็วขึ้น
export default function AddItemForm({ date, catalog, onAdd }) {
  const [form, setForm] = useState({ name: '', quantity: '1', unit: '', kg: '' });
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => filterCatalog(catalog, form.name), [catalog, form.name]);
  const kgLocked = isKgUnit(form.unit);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // เฉพาะตอนเปลี่ยนเข้าสู่หน่วยกิโลกรัม (ไม่ทับค่าที่กรอกไว้ระหว่างพิมพ์หน่วยต่อ)
  const onUnitChange = (e) => {
    const v = e.target.value;
    setForm((f) => ({
      ...f,
      unit: v,
      kg: isKgUnit(v) ? '1' : f.kg,
    }));
  };

  // หน่วยเป็นกิโลกรัมให้ กก./หน่วย = 1 อัตโนมัติ (ผู้ใช้แก้ตัวเลขเองได้)
  const choose = (c) => {
    setForm((f) => ({
      ...f,
      name: c.name,
      unit: c.unit,
      kg: isKgUnit(c.unit) ? '1' : c.kg != null ? String(c.kg) : f.kg,
    }));
    setOpen(false);
    setError('');
  };

  const submit = (e) => {
    e.preventDefault();
    const qty = parseQty(form.quantity);
    const kg = kgLocked ? 1 : Number(form.kg);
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
        <div className="relative col-span-2">
          <label className="flex flex-col gap-1 text-xs text-stone-500">
            ชื่อผัก
            <input
              role="combobox"
              aria-expanded={open && suggestions.length > 0}
              aria-controls="name-suggest"
              autoComplete="off"
              value={form.name}
              onChange={(e) => {
                set('name')(e);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 150)}
              placeholder="พิมพ์เพื่อค้นหา เช่น ผักชี หรือ พริก"
              className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
            />
          </label>

          {open && suggestions.length > 0 && (
            <ul
              id="name-suggest"
              role="listbox"
              className="absolute inset-x-0 z-30 mt-1 max-h-64 overflow-y-auto rounded-xl border border-stone-200 bg-white shadow-lg"
            >
              {suggestions.map((c) => (
                <li key={c.key} role="option" aria-selected="false">
                  <button
                    type="button"
                    onClick={() => choose(c)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm hover:bg-emerald-50 active:bg-emerald-100"
                  >
                    <span>
                      {c.name}
                      {c.hint && <span className="text-stone-500"> ({c.hint})</span>}
                    </span>
                    <span className="text-xs text-stone-500">/{c.unit}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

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
            onChange={onUnitChange}
            placeholder="เช่น เข่ง"
            className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
          />
          <datalist id="unit-suggest">
            {[...new Set(catalog.map((c) => c.unit))].map((u) => (
              <option key={u} value={u} />
            ))}
          </datalist>
        </label>

        <label className="col-span-2 flex flex-col gap-1 text-xs text-stone-500">
          กก. ต่อ 1 หน่วย
          <input
           inputMode="decimal"
           value={kgLocked ? '1' : form.kg}
           onChange={(e) => {
             if (!kgLocked) set('kg')(e);
           }}
           readOnly={kgLocked}
           disabled={kgLocked}
           placeholder="เช่น 20"
           className={`h-11 rounded-xl border border-stone-300 px-3 text-base ${
             kgLocked
                    ? 'cursor-not-allowed bg-stone-100 text-stone-500'
              : 'text-stone-800'
            }`}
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
