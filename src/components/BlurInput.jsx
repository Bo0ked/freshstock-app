import { useEffect, useRef, useState } from 'react';

// ช่องข้อความที่บันทึกตอนออกจากช่อง (blur) — ไม่ทับค่าที่กำลังพิมพ์เมื่อรีโหลดแบบ Realtime
export default function BlurInput({ initial, onCommit, ariaLabel, placeholder, className }) {
  const base = initial ?? '';
  const [value, setValue] = useState(base);
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setValue(base);
  }, [base]);

  return (
    <input
      aria-label={ariaLabel}
      value={value}
      placeholder={placeholder}
      className={className}
      onFocus={() => {
        focused.current = true;
      }}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => {
        focused.current = false;
        if (value !== base) onCommit(value);
      }}
    />
  );
}
