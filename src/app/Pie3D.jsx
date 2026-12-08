// Pie chart 3D (SVG) untuk rincian payslip: persentase Take home pay vs Potongan dari total pendapatan.
import React from 'react'

const RX = 120, RY = 62, D = 22, CX = 150, CY = 80
const pt = (a, dy = 0) => [CX + RX * Math.cos(a), CY + dy + RY * Math.sin(a)]
const arc = (a0, a1, dy = 0) => {
  if (a1 - a0 >= Math.PI * 2 - 1e-6) return `M${CX - RX},${CY + dy} a${RX},${RY} 0 1,0 ${RX * 2},0 a${RX},${RY} 0 1,0 ${-RX * 2},0 Z`
  const [x0, y0] = pt(a0, dy), [x1, y1] = pt(a1, dy)
  return `M${CX},${CY + dy} L${x0},${y0} A${RX},${RY} 0 ${a1 - a0 > Math.PI ? 1 : 0},1 ${x1},${y1} Z`
}
// Dinding samping: hanya bagian depan (sudut 0..π) yang terlihat
const side = (a0, a1) => {
  const s = Math.max(a0, 0), e = Math.min(a1, Math.PI); const out = []
  const seg = (p, q) => { if (q - p < 1e-4) return; const [x0, y0] = pt(p), [x1, y1] = pt(q); const [x2, y2] = pt(q, D), [x3, y3] = pt(p, D)
    out.push(`M${x0},${y0} A${RX},${RY} 0 0,1 ${x1},${y1} L${x2},${y2} A${RX},${RY} 0 0,0 ${x3},${y3} Z`) }
  seg(s, e); if (a1 > Math.PI * 2) seg(Math.max(a0, Math.PI * 2), Math.min(a1, Math.PI * 3))
  return out
}

export function Pie3D({ items, title }) {
  const total = items.reduce((a, b) => a + b.value, 0) || 1
  let a = -Math.PI / 2 + 0.0001
  const sl = items.map((it) => { const a0 = a; a += (it.value / total) * Math.PI * 2; return { ...it, a0, a1: a, pct: (it.value / total) * 100 } })
  const pctTxt = (p) => (Number.isInteger(Math.round(p * 10) / 10) ? String(Math.round(p)) : p.toFixed(1).replace('.', ',')) + '%'
  const norm = (x) => ((x % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  return (
    <figure className="pie3d" aria-label={title + ': ' + sl.map((s) => `${s.label} ${pctTxt(s.pct)}`).join(', ')}>
      <svg viewBox="-20 -14 340 204" role="img" aria-hidden="true">
        <ellipse cx={CX} cy={CY + D + 10} rx={RX + 6} ry={RY * 0.55} fill="rgba(0,0,0,.08)" />
        {sl.map((s) => { const a0 = norm(s.a0), a1 = a0 + (s.a1 - s.a0); return side(a0, a1).map((d, i) => <path key={s.label + i} d={d} fill={s.dark} />) })}
        {sl.map((s) => s.value > 0 && <path key={s.label} d={arc(s.a0, s.a1)} fill={s.color} stroke="#fff" strokeWidth="1.5" />)}
        {sl.map((s) => { if (s.pct <= 0) return null; const m = (s.a0 + s.a1) / 2; const out = s.pct < 12; const f = s.pct > 88 ? 0.15 : out ? 1.18 : 0.58
          // irisan kecil: label di luar pie (dengan garis), irisan besar: label di tengah irisan
          const [x, y] = [CX + RX * f * Math.cos(m), CY + RY * f * Math.sin(m)]; const [ex, ey] = [CX + RX * 0.92 * Math.cos(m), CY + RY * 0.92 * Math.sin(m)]
          return <g key={s.label}>{out && <line x1={ex} y1={ey} x2={x} y2={y + 2} stroke={s.dark} strokeWidth="1.5" />}<text x={x + (out ? (Math.cos(m) >= 0 ? 4 : -4) : 0)} y={y + (out ? 0 : 5)} textAnchor={out ? (Math.cos(m) >= 0 ? 'start' : 'end') : 'middle'} className={out ? 'pie3d-t out' : 'pie3d-t'}>{pctTxt(s.pct)}</text></g> })}
      </svg>
      <figcaption className="pie3d-l">{sl.map((s) => <span key={s.label}><i style={{ background: s.color }} /><b>{s.label}</b><em>{pctTxt(s.pct)}</em><small>{s.sub}</small></span>)}</figcaption>
    </figure>
  )
}
