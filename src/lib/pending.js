import { parseQty } from './format';

// แยกรายการที่แก้ค้างไว้ (pendingEdits) เป็น
// - dirty: ค่าถูกต้องและต่างจากค่าจริง (ต้องบันทึก)
// - invalid: กรอกไม่ถูกต้อง (บันทึกไม่ได้จนกว่าจะแก้)
export function classifyPending(pending, items) {
  const dirty = [];
  const invalid = [];
  for (const [itemId, raw] of Object.entries(pending)) {
    const item = items.find((i) => i.id === itemId);
    if (!item) continue;
    const value = parseQty(raw);
    if (value === null) invalid.push(itemId);
    else if (value !== item.quantity) dirty.push({ itemId, oldQty: item.quantity, newQty: value });
  }
  return { dirty, invalid };
}
