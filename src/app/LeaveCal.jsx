// Pilih tanggal cuti di aplikasi: kalender yang langsung menandai hari libur (nasional & akhir pekan)
// dan blackout days. Ketuk tanggal mulai, lalu tanggal selesai. Hari libur di dalam rentang tidak dihitung.
import React, { useState } from 'react'
import { Icon } from '../talent/components/ui.jsx'
import { isWorkday, leaveDates } from '../services/attendance.js'

const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const p2 = (n) => String(n).padStart(2, '0')
const isoOf = (y, m, d) => `${y}-${p2(m + 1)}-${p2(d)}`
const fmt = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${BLN[m - 1].slice(0, 3)}` }

export function blackoutOn(s, iso) { return (s.blackout || []).find((b) => iso >= b.dari && iso <= (b.sampai || b.dari)) }
export function liburName(s, iso) { const h = (s.holidays || []).find((x) => x.tanggal === iso); if (h) return h.nama; const d = new Date(iso + 'T00:00:00').getDay(); return d === 0 ? 'Minggu' : d === 6 ? 'Sabtu' : 'Hari libur' }

export function LeaveCal({ s, bid, dari, sampai, onChange }) {
  const start = dari ? new Date(dari + 'T00:00:00') : new Date()
  const [ym, setYm] = useState([start.getFullYear(), start.getMonth()]); const [y, m] = ym
  const [info, setInfo] = useState('')
  const move = (k) => setYm(([yy, mm]) => { const d = new Date(yy, mm + k, 1); return [d.getFullYear(), d.getMonth()] })
  const last = new Date(y, m + 1, 0).getDate(); const lead = (new Date(y, m, 1).getDay() + 6) % 7
  const end = sampai || dari
  const pick = (iso) => {
    const bo = blackoutOn(s, iso)
    if (bo) { setInfo(`${fmt(iso)} termasuk blackout days (${bo.nama}). Cuti tidak bisa diambil di tanggal ini.`); return }
    setInfo('')
    if (!dari || (dari && sampai && sampai !== dari) || iso < dari) onChange({ dari: iso, sampai: iso })
    else onChange({ dari, sampai: iso })
  }
  const kerja = dari ? leaveDates(s, { dari, sampai: end }, bid).length : 0
  const total = dari ? Math.round((new Date(end) - new Date(dari)) / 864e5) + 1 : 0
  // Libur & blackout di bulan yang sedang dilihat
  const notes = []
  for (let d = 1; d <= last; d++) {
    const iso = isoOf(y, m, d); const bo = blackoutOn(s, iso)
    if (bo) notes.push(['bo', iso, bo.nama])
    else if (!isWorkday(s, bid, iso) && (s.holidays || []).some((h) => h.tanggal === iso)) notes.push(['lb', iso, liburName(s, iso)])
  }
  return (
    <div className="lcal">
      <div className="lcal-h">
        <button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Bulan sebelumnya"><Icon name="back" size={18} /></button>
        <b>{BLN[m]} {y}</b>
        <button type="button" className="icon-btn" onClick={() => move(1)} aria-label="Bulan berikutnya"><Icon name="arrowRight" size={18} /></button>
      </div>
      <div className="lcal-g" role="grid">
        {['S', 'S', 'R', 'K', 'J', 'S', 'M'].map((d, i) => <span key={i} className={`lcal-w ${i > 4 ? 'we' : ''}`}>{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: last }, (_, i) => {
          const iso = isoOf(y, m, i + 1); const bo = blackoutOn(s, iso); const libur = !isWorkday(s, bid, iso)
          const nasional = (s.holidays || []).some((h) => h.tanggal === iso)
          const inR = dari && iso >= dari && iso <= end; const edge = iso === dari || iso === end
          const cls = ['lcal-d', bo ? 'bo' : '', libur ? 'lb' : '', nasional ? 'nas' : '', inR ? 'in' : '', edge ? 'edge' : '', inR && libur ? 'skip' : ''].filter(Boolean).join(' ')
          const label = `${i + 1} ${BLN[m]}${bo ? ', blackout: ' + bo.nama : libur ? ', libur: ' + liburName(s, iso) : ''}${inR ? (libur ? ', tidak dihitung' : ', dipilih') : ''}`
          return <button key={iso} type="button" className={cls} aria-label={label} aria-pressed={!!inR} onClick={() => pick(iso)}><span>{i + 1}</span>{(nasional || bo) && <i aria-hidden="true" />}</button>
        })}
      </div>
      <div className="lcal-leg" aria-hidden="true"><span><i className="k-lb" />Libur</span><span><i className="k-bo" />Blackout</span><span><i className="k-in" />Dipilih</span></div>
      {info && <p className="lcal-info" role="alert">{info}</p>}
      {notes.length > 0 && <ul className="lcal-notes">{notes.map(([k, iso, n]) => <li key={iso}><span className={k}>{fmt(iso)}</span>{n}</li>)}</ul>}
      {dari && <p className="lcal-sum" role="status"><b>{fmt(dari)}{end !== dari ? ` – ${fmt(end)}` : ''}</b> · {kerja} hari kerja{total > kerja ? ` (${total - kerja} hari libur tidak dihitung)` : ''}</p>}
    </div>
  )
}
