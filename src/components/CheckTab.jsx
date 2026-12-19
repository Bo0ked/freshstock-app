import { useMemo } from 'react';
import { ClipboardList, Trash2 } from 'lucide-react';
import { can } from '../lib/constants';
import { groupItems, itemKg } from '../lib/groups';
import { fmtNum } from '../lib/format';
import PendingBanner from './PendingBanner';
import AddItemForm from './AddItemForm';
import ItemGroup from './ItemGroup';

export default function CheckTab({ date, role, data, items, pending, dirty, invalid, actions, onEditItem }) {
  const list = data.lists.find((l) => l.list_date === date);
  const groups = useMemo(() => groupItems(items), [items]);
  const totalKg = items.reduce((sum, it) => sum + itemKg(it), 0);

  // ประวัติการแก้ล่าสุดของแต่ละรายการ
  const lastEdits = useMemo(() => {
    const map = new Map();
    for (const e of data.edits) {
      const cur = map.get(e.item_id);
      if (!cur || e.edited_at > cur.edited_at) map.set(e.item_id, e);
    }
    return map;
  }, [data.edits]);

  const unitSuggestions = useMemo(() => [...new Set(data.items.map((i) => i.unit))], [data.items]);

  const handleDeleteList = () => {
    if (window.confirm('ลบใบเช็กของวันนี้และรายการทั้งหมด? การลบนี้ย้อนกลับไม่ได้')) {
      actions.deleteList(date);
    }
  };

  return (
    <div className="space-y-4 pb-4">
      {dirty.length + invalid.length > 0 && (
        <PendingBanner dirty={dirty} invalid={invalid} actions={actions} />
      )}

      <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm">
        <div>
          <p className="text-xs text-stone-500">น้ำหนักรวมวันนี้</p>
          <p className="text-xl font-bold">{fmtNum(totalKg)} กก.</p>
        </div>
        <div className="space-y-1 text-right text-sm text-stone-500">
          <p>
            {groups.length} ชนิด · {items.length} รายการ
          </p>
          {can(role, 'deleteList') && list && (
            <button
              type="button"
              onClick={handleDeleteList}
              className="inline-flex items-center gap-1 text-red-600"
            >
              <Trash2 size={14} /> ลบใบเช็กวันนี้
            </button>
          )}
        </div>
      </div>

      {can(role, 'addItem') && (
        <AddItemForm date={date} unitSuggestions={unitSuggestions} onAdd={actions.addItem} />
      )}

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-white p-8 text-center text-stone-500 shadow-sm">
          <ClipboardList size={32} />
          <p>ยังไม่มีรายการผักของวันนี้</p>
        </div>
      ) : (
        groups.map((g) => (
          <ItemGroup
            key={g.key}
            group={g}
            role={role}
            pending={pending}
            lastEdits={lastEdits}
            prices={data.prices}
            actions={actions}
            onEdit={onEditItem}
          />
        ))
      )}
    </div>
  );
}
