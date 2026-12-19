import { Leaf } from 'lucide-react';

export default function LoginPage({ onSignIn }) {
  return (
    <div className="grid min-h-screen place-items-center bg-stone-100 px-4">
      <div className="w-full max-w-sm space-y-6 rounded-2xl bg-white p-8 text-center shadow-sm">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-600 text-white">
          <Leaf size={28} />
        </div>
        <div>
          <h1 className="text-xl font-bold">FreshStock</h1>
          <p className="mt-1 text-sm text-stone-500">เช็กผักรายวันและวิเคราะห์ทุน</p>
        </div>
        <button
          type="button"
          onClick={onSignIn}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white py-3 font-semibold text-stone-800 hover:bg-stone-50"
        >
          <GoogleIcon />
          เข้าสู่ระบบด้วย Google
        </button>
        <p className="text-xs text-stone-400">ต้องให้ผู้ดูแลเพิ่มบัญชีของคุณก่อนจึงจะใช้งานได้</p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.2 5.2C41 35.4 44 30.2 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
