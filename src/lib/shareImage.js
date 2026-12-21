import { toBlob } from 'html-to-image';

// แคปภาพส่วนที่กำหนด (PNG, พื้นหลังขาว) แล้วแชร์ หรือดาวน์โหลดถ้าเบราว์เซอร์ไม่รองรับ
// scrollEl: กล่องที่มีแถบเลื่อนแนวนอน จะถูกขยายชั่วคราวเพื่อไม่ให้ตารางถูกตัด
export async function captureAndShare({ node, scrollEl, filename, title }) {
  const prevOverflow = scrollEl?.style.overflow ?? '';
  if (scrollEl) scrollEl.style.overflow = 'visible';
  let blob;
  try {
    blob = await toBlob(node, { pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: true });
  } finally {
    if (scrollEl) scrollEl.style.overflow = prevOverflow;
  }
  if (!blob) throw new Error('สร้างรูปภาพไม่สำเร็จ');

  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (e) {
      if (e.name === 'AbortError') return 'cancelled';
      throw e;
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return 'downloaded';
}
