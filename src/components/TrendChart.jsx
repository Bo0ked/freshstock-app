import { fmtNum } from '../lib/format';
import { shortDate } from '../lib/dates';

const W = 320;
const H = 160;
const P = 24;

// กราฟเส้น SVG อย่างง่าย: จุดที่ไม่มีข้อมูลจะเว้นช่วงเส้นขาด
export default function TrendChart({ points }) {
  const vals = points.map((p) => p.value).filter((v) => v != null);
  if (vals.length === 0) {
    return (
      <div className="grid h-40 place-items-center text-sm text-stone-500">
        ยังไม่มีข้อมูลทุนในช่วง 5 วันนี้
      </div>
    );
  }

  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || Math.max(max * 0.1, 1);
  const x = (i) => P + (i * (W - 2 * P)) / Math.max(points.length - 1, 1);
  const y = (v) => H - P - ((v - (min - span * 0.1)) / (span * 1.2)) * (H - 2 * P);

  const segments = [];
  let cur = [];
  points.forEach((p, i) => {
    if (p.value == null) {
      if (cur.length) segments.push(cur);
      cur = [];
    } else {
      cur.push(`${x(i)},${y(p.value)}`);
    }
  });
  if (cur.length) segments.push(cur);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="กราฟทุนเฉลี่ยต่อกิโลกรัม 5 วันย้อนหลัง">
      {segments.map((seg, i) => (
        <polyline
          key={i}
          points={seg.join(' ')}
          fill="none"
          stroke="#059669"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ))}
      {points.map((p, i) =>
        p.value == null ? null : (
          <g key={p.date}>
            <circle cx={x(i)} cy={y(p.value)} r="4" fill="#059669" />
            <text x={x(i)} y={y(p.value) - 8} textAnchor="middle" fontSize="10" fill="#44403c">
              {fmtNum(Math.round(p.value * 10) / 10)}
            </text>
          </g>
        ),
      )}
      {points.map((p, i) => (
        <text key={`d-${p.date}`} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="#78716c">
          {shortDate(p.date)}
        </text>
      ))}
    </svg>
  );
}
