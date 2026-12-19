// Sticky Banner: แสดงเมื่อมีรายการยังไม่บันทึก
export default function PendingBanner({ dirty, invalid, actions }) {
  const count = dirty.length + invalid.length;
  const canSave = invalid.length === 0 && dirty.length > 0;

  return (
    <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-2 border-b border-amber-300 bg-amber-100 px-4 py-3 shadow-sm">
      <p className="text-sm font-semibold text-amber-900">ยังไม่บันทึก {count} รายการ</p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!canSave}
          onClick={() => actions.saveDrafts()}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          บันทึกทั้งหมด ({dirty.length})
        </button>
        <button
          type="button"
          onClick={() => actions.discardDrafts()}
          className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-sm text-amber-900"
        >
          ยกเลิกทั้งหมด
        </button>
      </div>
    </div>
  );
}
