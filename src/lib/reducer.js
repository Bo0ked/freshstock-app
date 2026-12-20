import { todayBangkok } from './dates';

// State ฝั่ง UI เท่านั้น — ข้อมูลจริงอยู่ใน Supabase (ดู hooks/useData.js)
export function createUiState() {
  return {
    selectedDate: todayBangkok(),
    tab: 'check',
    view: 'list', // 'list' = เช็กผักเข้า, 'summary' = ตารางสรุป
    pending: {}, // { [itemId]: ข้อความที่พิมพ์ } — Draft ยังไม่บันทึก
    modal: null, // { next: action } สำหรับ Unsaved Changes Guard
  };
}

export function uiReducer(state, action) {
  switch (action.type) {
    case 'SELECT_DATE':
      return { ...state, selectedDate: action.date };

    case 'SET_TAB':
      return { ...state, tab: action.tab };

    case 'SET_VIEW':
      return { ...state, view: action.view };

    case 'MODAL_OPEN':
      return { ...state, modal: { next: action.next } };

    case 'MODAL_CLOSE':
      return { ...state, modal: null };

    case 'PENDING_SET':
      return { ...state, pending: { ...state.pending, [action.itemId]: action.value } };

    case 'PENDING_DISCARD': {
      if (!action.itemIds) return { ...state, pending: {} };
      const pending = { ...state.pending };
      action.itemIds.forEach((id) => delete pending[id]);
      return { ...state, pending };
    }

    default:
      return state;
  }
}
