import { LogOut, ShieldOff } from 'lucide-react';

// หน้าแจ้งเตือนเต็มจอ: ยังไม่ตั้งค่า / ไม่มีโปรไฟล์ / ปิดใช้งาน / ผิดพลาด
export default function NoticePage({ title, message, detail, onSignOut, onRetry }) {
  return (
    <div className="grid min-h-screen place-items-center bg-stone-100 px-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 text-center shadow-sm">
        <ShieldOff size={36} className="mx-auto text-stone-400" />
        <h1 className="text-lg font-bold">{title}</h1>
        <p className="text-sm text-stone-600">{message}</p>
        {detail && <p className="rounded-lg bg-stone-50 p-3 text-xs break-all text-stone-500">{detail}</p>}
        <div className="flex justify-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white"
            >
              ลองอีกครั้ง
            </button>
          )}
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-4 py-2 font-semibold text-stone-700"
            >
              <LogOut size={16} /> ออกจากระบบ
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
