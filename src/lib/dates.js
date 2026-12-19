// ทุกการคำนวณวันที่ใช้เวลาไทย (Asia/Bangkok) ไม่ใช่ UTC
const TZ = 'Asia/Bangkok';

export function todayBangkok() {
  // en-CA ให้รูปแบบ YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function addDays(iso, delta) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10);
}

// คืนวันที่ n วัน ลงท้ายที่ endIso (เรียงจากเก่าไปใหม่)
export function dateRange(endIso, n) {
  return Array.from({ length: n }, (_, i) => addDays(endIso, i - (n - 1)));
}

export function formatThaiDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('th-TH', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(isoTs) {
  return new Date(isoTs).toLocaleTimeString('th-TH', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function shortDate(iso) {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}
