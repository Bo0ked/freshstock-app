import { supabase } from './supabase';

// จำนวนประวัติการแก้ที่โหลดมาแสดง (ล่าสุดก่อน)
const EDIT_LIMIT = 2000;

// PostgREST คืน numeric เป็น string — แปลงเป็น number ทุกครั้ง
const num = (v) => (v == null ? null : Number(v));

function must({ data, error }) {
  if (error) throw error;
  return data ?? [];
}

export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, role, active')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data; // null ถ้ายังไม่มีโปรไฟล์
}

// การเขียนที่ RLS กรองทิ้งจะไม่คืน error แค่คืนแถวว่าง จึงต้องตรวจเอง
function written(res) {
  const rows = must(res);
  if (rows.length === 0) throw new Error('บันทึกไม่สำเร็จ: ไม่มีสิทธิ์ หรือไม่พบข้อมูล');
  return rows;
}

// โหลดข้อมูลทั้งหมดที่หน้าจอต้องใช้ RLS เป็นตัวกรองสิทธิ์ให้เองที่ฐานข้อมูล
export async function fetchAll(role) {
  const [lists, items, prices, edits, users] = await Promise.all([
    supabase.from('check_lists').select('id, list_date, daily_note'),
    supabase
      .from('check_items')
      .select('id, list_id, name, quantity, unit, kg_per_unit, note, created_at'),
    supabase.from('item_prices').select('item_id, cost, auto'),
    supabase
      .from('check_item_edits')
      .select('id, item_id, old_quantity, new_quantity, edited_at, editor_name')
      .order('edited_at', { ascending: false })
      .limit(EDIT_LIMIT),
    role === 'admin'
      ? supabase.from('profiles').select('id, display_name, role, active').order('display_name')
      : Promise.resolve({ data: [], error: null }),
  ]);

  return {
    lists: must(lists).map((r) => ({ id: r.id, list_date: r.list_date, daily_note: r.daily_note ?? '' })),
    items: must(items).map((r) => ({
      id: r.id,
      list_id: r.list_id,
      name: r.name,
      quantity: num(r.quantity),
      unit: r.unit,
      kg_per_unit: num(r.kg_per_unit),
      note: r.note ?? '',
      created_at: r.created_at,
    })),
    prices: Object.fromEntries(
      must(prices).map((r) => [r.item_id, { cost: num(r.cost), auto: Boolean(r.auto) }]),
    ),
    edits: must(edits).map((r) => ({
      id: r.id,
      item_id: r.item_id,
      old_quantity: num(r.old_quantity),
      new_quantity: num(r.new_quantity),
      edited_at: r.edited_at,
      editor_name: r.editor_name,
    })),
    users: must(users),
  };
}

// หาหรือสร้างใบเช็กของของวัน (list_date ไม่ซ้ำ)
async function ensureList(date) {
  const find = () =>
    supabase.from('check_lists').select('id').eq('list_date', date).maybeSingle();

  const found = await find();
  if (found.error) throw found.error;
  if (found.data) return found.data.id;

  const inserted = await supabase
    .from('check_lists')
    .insert({ list_date: date })
    .select('id')
    .single();
  if (inserted.error?.code === '23505') {
    // มีคนสร้างใบของวันนั้นพร้อมกัน — ใช้ใบที่มีอยู่
    const again = await find();
    if (again.error) throw again.error;
    return again.data.id;
  }
  if (inserted.error) throw inserted.error;
  return inserted.data.id;
}

export async function addItem({ date, name, quantity, unit, kgPerUnit }) {
  const listId = await ensureList(date);
  // created_by ใช้ค่าเริ่มต้น auth.uid() ในตาราง
  must(
    await supabase.from('check_items').insert({
      list_id: listId,
      name,
      quantity,
      unit,
      kg_per_unit: kgPerUnit,
    }),
  );
}

// trigger ใน DB บันทึกประวัติการแก้ให้เอง
export async function updateQuantities(changes) {
  await Promise.all(
    changes.map(async ({ id, quantity }) =>
      written(await supabase.from('check_items').update({ quantity }).eq('id', id).select('id')),
    ),
  );
}

export async function updateItem(itemId, { name, unit, kgPerUnit }) {
  written(
    await supabase
      .from('check_items')
      .update({ name, unit, kg_per_unit: kgPerUnit })
      .eq('id', itemId)
      .select('id'),
  );
}

export async function deleteItem(itemId) {
  written(await supabase.from('check_items').delete().eq('id', itemId).select('id'));
}

export async function deleteList(listId) {
  written(await supabase.from('check_lists').delete().eq('id', listId).select('id'));
}

export async function upsertCost(itemId, cost, userId) {
  written(
    await supabase
      .from('item_prices')
      .upsert(
        { item_id: itemId, cost, auto: false, entered_by: userId, updated_at: new Date().toISOString() },
        { onConflict: 'item_id' },
      )
      .select('item_id'),
  );
}

// เติมราคาทุนอัตโนมัติหลายแถวในครั้งเดียว (auto = true)
export async function setAutoCosts(entries, userId) {
  if (entries.length === 0) return;
  const now = new Date().toISOString();
  must(
    await supabase
      .from('item_prices')
      .upsert(
        entries.map((e) => ({ item_id: e.itemId, cost: e.cost, auto: true, entered_by: userId, updated_at: now })),
        { onConflict: 'item_id' },
      )
      .select('item_id'),
  );
}

export async function updateNote(itemId, note) {
  written(
    await supabase
      .from('check_items')
      .update({ note: note.trim() || null })
      .eq('id', itemId)
      .select('id'),
  );
}

export async function updateDailyNote(listId, note) {
  written(
    await supabase
      .from('check_lists')
      .update({ daily_note: note.trim() || null })
      .eq('id', listId)
      .select('id'),
  );
}

export async function setUserRole(userId, role) {
  written(await supabase.from('profiles').update({ role }).eq('id', userId).select('id'));
}

export async function setUserActive(userId, active) {
  written(await supabase.from('profiles').update({ active }).eq('id', userId).select('id'));
}
