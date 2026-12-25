# FreshStock

PWA สำหรับเช็กผักรายวันและวิเคราะห์ทุน (React + Vite + Tailwind + vite-plugin-pwa + Supabase)

## เริ่มใช้งาน

ต้องใช้ Node.js 20.19 ขึ้นไป (หรือ 22.12 ขึ้นไป) ตามที่ Vite 7 กำหนด

```bash
cd freshstock-app
npm install
cp .env.example .env.local   # ใส่ค่า VITE_SUPABASE_URL และ VITE_SUPABASE_ANON_KEY
npm run dev
npm run build
```

## ตั้งค่า Supabase

1. **สร้างตารางและ RLS/trigger** ตาม SQL ในสเปกข้อ 4 โดยแก้ `item_prices` ให้ไม่มีคอลัมน์ `sell`
2. **เปิด Google provider:** Authentication > Providers > Google (ใส่ Client ID/Secret จาก Google Cloud)
3. **เปิด Realtime:** ตารางที่แอปฟังการเปลี่ยนแปลงต้องอยู่ใน publication ของ Realtime (RLS ยังกรองเหตุการณ์ตามสิทธิ์)
   ```sql
   alter publication supabase_realtime add table
     public.check_lists, public.check_items, public.check_item_edits,
     public.item_prices, public.profiles;
   ```
4. **Redirect URL:** Authentication > URL Configuration ต้องมี URL ของแอป (เช่น `http://localhost:5173` และโดเมนบน Vercel) ใน Redirect URLs
4. **สร้างโปรไฟล์ผู้ดูแลคนแรก:** แอปไม่มีหน้าสร้างโปรไฟล์ (RLS อนุญาตเฉพาะ admin) จึงต้องล็อกอินด้วย Google ครั้งแรกก่อน แล้วรันใน SQL Editor:
   ```sql
   insert into public.profiles (id, display_name, role)
   select id, 'ชื่อที่ต้องการ', 'admin'
   from auth.users
   where email = 'อีเมลของคุณ';
   ```
   หลังจากนั้นผู้ดูแลจะเพิ่มผู้ใช้อื่นได้ผ่านแท็บ **ผู้ใช้** (ต้องสร้างแถว `profiles` ให้ผู้ใช้ใหม่ผ่าน SQL Editor หรือ Table Editor ก่อน เพราะแอปจัดการได้เฉพาะการเปลี่ยนบทบาทและเปิด/ปิดการใช้งาน)

บัญชีที่ล็อกอินได้แต่ยังไม่มีโปรไฟล์จะเห็นหน้า "ยังไม่ได้รับสิทธิ์ใช้งาน" พร้อมรหัสผู้ใช้ให้ส่งให้ผู้ดูแล บัญชีที่ `active = false` จะเห็นหน้าแจ้งปิดใช้งาน

## SQL สำหรับราคาทุนอัตโนมัติ (ต้องรันก่อนใช้งาน)

```sql
-- ธงบอกว่าราคาทุนถูกคำนวณอัตโนมัติ (แก้ด้วยมือแล้วจะถูกตั้งเป็น false)
alter table public.item_prices add column if not exists auto boolean not null default false;
```

## SQL สำหรับตารางสรุป (ต้องรันก่อนใช้งาน)

```sql
-- คอลัมน์ใหม่
alter table public.check_lists add column if not exists daily_note text;
alter table public.check_items add column if not exists note text;

-- เจ้าของและผู้พัฒนาแก้หมายเหตุประจำวันได้ (ตอนนี้ยังไม่มี policy แก้ check_lists)
create policy lists_update on public.check_lists for update
  using (public.auth_role() in ('owner','admin'))
  with check (public.auth_role() in ('owner','admin'));

-- พนักงานห้ามแก้หมายเหตุ: เพิ่ม note เข้าไปในการตรวจของ trigger guard_item_update
create or replace function public.guard_item_update() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if public.auth_role() = 'staff' and
     (new.list_id, new.name, new.unit, new.kg_per_unit, new.note)
     is distinct from
     (old.list_id, old.name, old.unit, old.kg_per_unit, old.note)
  then
    raise exception 'พนักงานแก้ได้เฉพาะจำนวน';
  end if;
  return new;
end $$;
```

## โครงสร้าง

- `src/lib/supabase.js` — สร้าง client จาก `.env.local` (ถ้าไม่ตั้งค่าจะแสดงหน้าแจ้งเตือน)
- `src/lib/api.js` — ทุกการอ่าน/เขียนฐานข้อมูล แปลง `numeric` ที่เป็น string ให้เป็น number
- `src/hooks/useAuth.js` — Google OAuth, โหลด `profiles` ตาม `auth.uid()`, กำหนดสถานะ (`signedOut`, `noProfile`, `inactive`, `ready`)
- `src/hooks/useData.js` — โหลดข้อมูลทั้งหมดและ reload หลังทุกการเขียน
- `src/lib/reducer.js` — state ฝั่ง UI เท่านั้น (วันที่, แท็บ, Draft ที่ยังไม่บันทึก, Modal)
- `src/lib/analytics.js`, `groups.js`, `pending.js`, `dates.js` — ตรรกะล้วน ๆ (ทุน, Group ชื่อผัก, เวลาไทย)
- `src/components/AppShell.jsx` — ประกอบข้อมูล UI และ actions ทั้งหมด

## ข้อควรรู้

- สิทธิ์ที่แสดงใน UI ใช้ `PERMS` ใน `src/lib/constants.js` แต่การบังคับใช้จริงอยู่ที่ RLS ใน Supabase
- การแก้จำนวนที่ยังไม่บันทึก (Draft) อยู่ในหน่วยความจำ จะหายเมื่อรีเฟรชหน้า
- ประวัติการแก้โหลดล่าสุด 2,000 รายการ และโหลดรายการทั้งหมดทุกครั้งที่มีการเปลี่ยนแปลง เหมาะกับร้านขนาดเล็ก หากข้อมูลโตขึ้นควรจำกัดช่วงวันที่ที่โหลด
- iOS ไม่รองรับ SVG เป็น `apple-touch-icon` ต้องเพิ่มไฟล์ `public/apple-touch-icon.png` ขนาด 180×180
- ยังไม่ได้ทดสอบ build และการเชื่อมต่อ Supabase จริงในเครื่องนี้ ต้องรัน `npm install` และ `npm run build` ก่อน
