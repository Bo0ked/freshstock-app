import { useState } from 'react';
import Modal from './Modal';
import { isKgUnit } from '../lib/units';

// แก้ชื่อ/หน่วย/กก.ต่อหน่วย และลบรายการ (เจ้าของและผู้พัฒนาเท่านั้น)
export default function EditItemModal({ item, actions, onClose }) {
  const [name, setName] = useState(item.name);
  const [unit, setUnit] = useState(item.unit);
  const [kg, setKg] = useState(String(item.kg_per_unit));

  const kgNum = Number(kg);
  const valid = name.trim() && unit.trim() && kgNum > 0;

  const save = () => {
    if (!valid) return;
    actions.updateItem(item.id, { name: name.trim(), unit: unit.trim(), kgPerUnit: kgNum });
    onClose();
  };

  const remove = () => {
    if (window.confirm(`ลบ "${item.name}" ออกจากใบเช็กของวันนี้?`)) {
      actions.deleteItem(item.id);
      onClose();
    }
  };

  return (
    <Modal title="แก้ไขรายการ" onClose={onClose}>
      <div className="space-y-3">
        <label className="flex flex-col gap-1 text-xs text-stone-500">
          ชื่อผัก
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-stone-500">
          หน่วย
          <input
            value={unit}
            onChange={(e) => {
              const v = e.target.value;
              // เปลี่ยนเข้าสู่หน่วยกิโลกรัม → กก./หน่วย = 1 อัตโนมัติ
              if (isKgUnit(v) && !isKgUnit(unit)) setKg('1');
              setUnit(v);
            }}
            className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-stone-500">
          กก. ต่อ 1 หน่วย
          <input
            inputMode="decimal"
            value={kg}
            onChange={(e) => setKg(e.target.value)}
            className="h-11 rounded-xl border border-stone-300 px-3 text-base text-stone-800"
          />
        </label>
        {!valid && <p className="text-sm text-red-600">ต้องกรอกชื่อ หน่วย และกก. ที่มากกว่า 0</p>}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={remove}
            className="rounded-xl border border-red-300 px-4 py-3 font-semibold text-red-600"
          >
            ลบ
          </button>
          <button
            type="button"
            disabled={!valid}
            onClick={save}
            className="flex-1 rounded-xl bg-emerald-600 py-3 font-semibold text-white disabled:opacity-40"
          >
            บันทึก
          </button>
        </div>
      </div>
    </Modal>
  );
}
