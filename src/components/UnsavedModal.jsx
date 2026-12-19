import Modal from './Modal';

// Unsaved Changes Guard: 3 ตัวเลือก
export default function UnsavedModal({ count, canSave, onResolve }) {
  return (
    <Modal title="มีรายการที่ยังไม่บันทึก" onClose={() => onResolve('cancel')}>
      <p className="mb-4 text-sm text-stone-600">
        ยังไม่บันทึก {count} รายการ ต้องการทำอย่างไรก่อนเปลี่ยน?
      </p>
      <div className="space-y-2">
        <button
          type="button"
          disabled={!canSave}
          onClick={() => onResolve('save')}
          className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white disabled:opacity-40"
        >
          บันทึกทั้งหมดแล้วดำเนินการต่อ
        </button>
        {!canSave && (
          <p className="text-xs text-red-600">
            มีรายการที่กรอกจำนวนไม่ถูกต้อง แก้ไขก่อนบันทึก หรือเลือกไม่บันทึก
          </p>
        )}
        <button
          type="button"
          onClick={() => onResolve('discard')}
          className="w-full rounded-xl border border-red-300 py-3 font-semibold text-red-600"
        >
          ไม่บันทึก (ทิ้งการแก้ไข)
        </button>
        <button
          type="button"
          onClick={() => onResolve('cancel')}
          className="w-full rounded-xl bg-stone-100 py-3 font-semibold text-stone-700"
        >
          ยกเลิก
        </button>
      </div>
    </Modal>
  );
}
