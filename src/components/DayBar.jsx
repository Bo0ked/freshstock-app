import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, formatThaiDate, todayBangkok } from '../lib/dates';

export default function DayBar({ date, onChange }) {
  const isToday = date === todayBangkok();

  return (
    <div className="print:hidden space-y-2">
      <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-sm">
        <button
          type="button"
          aria-label="วันก่อนหน้า"
          onClick={() => onChange(addDays(date, -1))}
          className="grid h-11 w-11 place-items-center rounded-xl hover:bg-stone-100"
        >
          <ChevronLeft size={22} />
        </button>

        {/* แตะตรงกลางเพื่อเปิดปฏิทิน: input วางทับทั้งช่อง */}
        <div className="relative flex-1 text-center">
          <span className="font-semibold">{formatThaiDate(date)}</span>
          <input
            type="date"
            aria-label="เลือกวันที่"
            value={date}
            onChange={(e) => e.target.value && onChange(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        <button
          type="button"
          aria-label="วันถัดไป"
          onClick={() => onChange(addDays(date, 1))}
          className="grid h-11 w-11 place-items-center rounded-xl hover:bg-stone-100"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {!isToday && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onChange(todayBangkok())}
            className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white"
          >
            วันนี้
          </button>
        </div>
      )}
    </div>
  );
}
