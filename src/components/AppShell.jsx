import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useData } from '../hooks/useData';
import { useRealtime } from '../hooks/useRealtime';
import { createUiState, uiReducer } from '../lib/reducer';
import { can, visibleTabs } from '../lib/constants';
import { classifyPending } from '../lib/pending';
import { itemsForDate } from '../lib/analytics';
import { buildCatalog } from '../lib/catalog';
import { computeAutoPrices, manualRefPerKg } from '../lib/autoPrice';
import * as api from '../lib/api';
import Header from './Header';
import DayBar from './DayBar';
import BottomNav from './BottomNav';
import CheckTab from './CheckTab';
import DashboardTab from './DashboardTab';
import TrendTab from './TrendTab';
import UsersTab from './UsersTab';
import UnsavedModal from './UnsavedModal';
import EditItemModal from './EditItemModal';
import SummaryTab from './SummaryTab';

// หลังล็อกอินและมีโปรไฟล์ที่ active แล้ว: โหลดข้อมูลจาก Supabase และประกอบหน้าจอ
export default function AppShell({ profile, onSignOut, onRefreshProfile }) {
  const role = profile.role;
  const { data, loading, error: loadError, reload } = useData(role);
  useRealtime({ userId: profile.id, onDataChange: reload, onOwnProfileChange: onRefreshProfile });
  const [ui, uiDispatch] = useReducer(uiReducer, undefined, createUiState);
  const [notice, setNotice] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const tabs = visibleTabs(role);
  const tab = tabs.some((t) => t.id === ui.tab) ? ui.tab : tabs[0]?.id;
  const { selectedDate, pending, modal } = ui;

  const { dirty, invalid } = useMemo(() => classifyPending(pending, data.items), [pending, data.items]);
  const hasPending = dirty.length + invalid.length > 0;
  const dayItems = useMemo(() => itemsForDate(data, selectedDate), [data, selectedDate]);
  const catalog = useMemo(() => buildCatalog(data.items), [data.items]);
  const view = ui.view;
  const refPerKg = useMemo(() => manualRefPerKg(dayItems, data.prices), [dayItems, data.prices]);
  const autoSig = useRef('');
  const editing = editingId ? data.items.find((i) => i.id === editingId) : null;

  // ทุกการเขียนผ่านฟังก์ชันนี้: แจ้ง error ถ้าล้มเหลว แล้วโหลดข้อมูลใหม่เสมอ
  const run = async (fn) => {
    try {
      await fn();
      setNotice(null);
      await reload();
      return true;
    } catch (e) {
      setNotice(e.message);
      await reload();
      return false;
    }
  };

  const actions = {
    setDraft: (itemId, value) => uiDispatch({ type: 'PENDING_SET', itemId, value }),

    discardDrafts: (itemIds) => uiDispatch({ type: 'PENDING_DISCARD', itemIds }),

    // itemIds ไม่ระบุ = บันทึกทั้งหมด; คืน true เมื่อสำเร็จ
    saveDrafts: async (itemIds) => {
      const ids = itemIds ?? Object.keys(pending);
      const { dirty: changed, invalid: bad } = classifyPending(pending, data.items);
      const skip = new Set(bad);
      const targets = changed.filter((t) => ids.includes(t.itemId));
      const ok = await run(() =>
        api.updateQuantities(targets.map((t) => ({ id: t.itemId, quantity: t.newQty }))),
      );
      if (ok) uiDispatch({ type: 'PENDING_DISCARD', itemIds: ids.filter((id) => !skip.has(id)) });
      return ok;
    },

    addItem: (draft) => run(() => api.addItem(draft)),

    updateItem: (itemId, fields) => run(() => api.updateItem(itemId, fields)),

    deleteItem: (itemId) => run(() => api.deleteItem(itemId)),

    deleteList: (date) => {
      const list = data.lists.find((l) => l.list_date === date);
      if (!list) return;
      const ids = data.items.filter((i) => i.list_id === list.id).map((i) => i.id);
      uiDispatch({ type: 'PENDING_DISCARD', itemIds: ids });
      return run(() => api.deleteList(list.id));
    },

    setCost: (itemId, cost) => run(() => api.upsertCost(itemId, cost, profile.id)),

    setNote: (itemId, note) => run(() => api.updateNote(itemId, note)),

    saveDailyNote: (listId, note) => run(() => api.updateDailyNote(listId, note)),

    setUserRole: (userId, nextRole) => run(() => api.setUserRole(userId, nextRole)),

    setUserActive: (userId, active) => run(() => api.setUserActive(userId, active)),
  };

  // คำนวณราคาทุนอัตโนมัติของวันที่เลือก (owner / admin เท่านั้นที่เขียนราคาได้)
  const canPrice = can(role, 'viewPrices');
  useEffect(() => {
    if (!canPrice || loading) return;
    const entries = computeAutoPrices(dayItems, data.prices);
    const list = Object.entries(entries).map(([itemId, cost]) => ({ itemId, cost }));
    if (list.length === 0) {
      autoSig.current = '';
      return;
    }
    // กันยิงซ้ำระหว่างรอข้อมูลใหม่กลับมา
    const sig = JSON.stringify(list);
    if (autoSig.current === sig) return;
    autoSig.current = sig;
    run(() => api.setAutoCosts(list, profile.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canPrice, loading, dayItems, data.prices]);

  // เปลี่ยนวันขณะมีรายการค้าง → ถามก่อน
  const requestDate = (date) => {
    if (date === selectedDate) return;
    if (hasPending) uiDispatch({ type: 'MODAL_OPEN', next: { type: 'SELECT_DATE', date } });
    else uiDispatch({ type: 'SELECT_DATE', date });
  };

  const resolveModal = async (mode) => {
    const next = modal?.next;
    if (mode === 'cancel') {
      uiDispatch({ type: 'MODAL_CLOSE' });
      return;
    }
    if (mode === 'save') {
      const ok = await actions.saveDrafts();
      if (!ok) return; // ค้างกล่องไว้ให้เห็น error
    }
    if (mode === 'discard') uiDispatch({ type: 'PENDING_DISCARD' });
    uiDispatch({ type: 'MODAL_CLOSE' });
    if (next) uiDispatch(next);
  };

  return (
    <div className="min-h-screen bg-stone-100 pb-28 text-stone-800">
      <Header profile={profile} onSignOut={onSignOut} />

      <main className="mx-auto max-w-md space-y-4 px-4 pt-4">
        {notice && (
          <div role="alert" className="flex items-start justify-between gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="ปิดข้อความ">
              <X size={16} />
            </button>
          </div>
        )}
        {loadError && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            <span>โหลดข้อมูลไม่สำเร็จ: {loadError}</span>
            <button type="button" onClick={reload} className="font-semibold underline">
              ลองอีกครั้ง
            </button>
          </div>
        )}

        {loading ? (
          <p className="py-10 text-center text-stone-500">กำลังโหลดข้อมูล…</p>
        ) : (
          <>
            <DayBar date={selectedDate} onChange={requestDate} />

            {tab === 'check' && (
              <>
                <div className="print:hidden grid grid-cols-2 rounded-xl bg-stone-200 p-1 text-sm">
                  {[
                    ['list', 'เช็กผักเข้า'],
                    ['summary', 'ตารางสรุป'],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => uiDispatch({ type: 'SET_VIEW', view: id })}
                      aria-pressed={view === id}
                      className={`rounded-lg py-2 font-semibold ${
                        view === id ? 'bg-white text-emerald-700 shadow-sm' : 'text-stone-600'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {view === 'list' ? (
                  <CheckTab
                    date={selectedDate}
                    role={role}
                    data={data}
                    items={dayItems}
                    catalog={catalog}
                    refPerKg={refPerKg}
                    pending={pending}
                    dirty={dirty}
                    invalid={invalid}
                    actions={actions}
                    onEditItem={(item) => setEditingId(item.id)}
                  />
                ) : (
                  <SummaryTab date={selectedDate} role={role} data={data} items={dayItems} actions={actions} />
                )}
              </>
            )}
            {tab === 'dashboard' && <DashboardTab data={data} date={selectedDate} />}
            {tab === 'trend' && <TrendTab data={data} date={selectedDate} />}
            {tab === 'users' && can(role, 'manageUsers') && (
              <UsersTab data={data} currentUserId={profile.id} actions={actions} />
            )}
          </>
        )}
      </main>

      {tabs.length > 0 && (
        <BottomNav tabs={tabs} active={tab} onChange={(id) => uiDispatch({ type: 'SET_TAB', tab: id })} />
      )}

      {modal && (
        <UnsavedModal
          count={dirty.length + invalid.length}
          canSave={invalid.length === 0}
          onResolve={resolveModal}
        />
      )}

      {editing && can(role, 'editItemMeta') && (
        <EditItemModal key={editing.id} item={editing} actions={actions} onClose={() => setEditingId(null)} />
      )}
    </div>
  );
}
