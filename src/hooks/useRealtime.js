import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

const TABLES = ['check_lists', 'check_items', 'check_item_edits', 'item_prices', 'profiles'];
const DEBOUNCE_MS = 300;

// ฟังการเปลี่ยนแปลงแบบ Realtime แล้วรีโหลดข้อมูลแบบเงียบ
// Draft (pending) อยู่ใน uiReducer แยกจากข้อมูลจริง จึงไม่ถูกทับโดยการรีโหลด
export function useRealtime({ userId, onDataChange, onOwnProfileChange }) {
  // เก็บ callback ล่าสุดไว้ใน ref เพื่อไม่ต้อง subscribe ใหม่ทุกครั้งที่ render
  const dataRef = useRef(onDataChange);
  const profileRef = useRef(onOwnProfileChange);
  useEffect(() => {
    dataRef.current = onDataChange;
    profileRef.current = onOwnProfileChange;
  });

  useEffect(() => {
    if (!supabase || !userId) return undefined;

    let timer = null;
    const scheduleReload = () => {
      clearTimeout(timer);
      timer = setTimeout(() => dataRef.current?.(), DEBOUNCE_MS);
    };

    const channel = supabase.channel('freshstock-realtime');
    for (const table of TABLES) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
        // role หรือ active ของตัวเองเปลี่ยน → โหลดโปรไฟล์ใหม่ (อาจถูกปิดการใช้งานทันที)
        if (table === 'profiles' && payload.new?.id === userId) {
          profileRef.current?.();
        }
        scheduleReload();
      });
    }
    channel.subscribe();

    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [userId]);
}
