import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// ถ้ายังไม่ตั้งค่า .env.local แอปจะแสดงหน้าแจ้งเตือนแทนที่จะพัง
export const configError =
  !url || !anonKey
    ? 'ยังไม่ได้ตั้งค่า VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY ในไฟล์ .env.local'
    : null;

export const supabase = configError ? null : createClient(url, anonKey);
