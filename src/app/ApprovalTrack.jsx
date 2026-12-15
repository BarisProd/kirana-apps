// Jalur persetujuan bergaya pelacakan (aplikasi karyawan, v1.3.5): diajukan → tiap approver → selesai.
// Nama approver dibaca dari struktur organisasi (atasan langsung, atasan berikutnya, Head of Human Capital).
import React from 'react'
import { Icon } from '../talent/components/ui.jsx'
import { fmtDate } from '../talent/pages/shared.jsx'

const LBL = { Approved: ['Disetujui', 'ok'], Waiting: ['Menunggu', 'wait'], Rejected: ['Ditolak', 'bad'], Skip: ['Tidak diproses', 'skip'] }
const when = (t) => { if (!t) return ''; const [d, j] = String(t).split(/[ T]/); return `${fmtDate(d)}${j ? ' · ' + j.slice(0, 5) : ''}` }
function approverName(s, me, by) {
  const nodes = s.org?.nodes || []; const nameOf = (id) => s.employees.find((e) => e.id === id)?.name
  const mine = nodes.find((n) => n.emp === me?.id); const up = nodes.find((n) => n.id === mine?.parent); const up2 = nodes.find((n) => n.id === up?.parent)
  const b = String(by).toLowerCase()
  if (b.startsWith('atasan')) return nameOf(up?.emp) || by
  if (b === 'manager') return nameOf(up2?.emp) || nameOf(up?.emp) || by
  if (b === 'hr') return nameOf(nodes.find((n) => /human capital|hr/i.test(n.jabatan))?.emp) || 'Tim HR'
  return by
}
export function ApprovalTrack({ s, me, modul, d, line }) {
  const steps = line || d.line || [{ by: 'HR', status: d.status }]
  const ditolak = steps.findIndex((l) => l.status === 'Rejected')
  const cur = steps.findIndex((l) => l.status === 'Waiting')
  const rows = [{ key: 'req', judul: `${modul} diajukan`, oleh: me?.name, at: d.diajukanAt || d.diajukan || d.tanggal || d.dari, tone: 'req' },
    ...steps.map((l, i) => { const st = ditolak >= 0 && i > ditolak ? 'Skip' : l.status; const [lb, tone] = LBL[st] || [st, 'wait']; return { key: i, judul: `${modul} ${lb.toLowerCase()}`, oleh: approverName(s, me, l.by), peran: l.via ? l.by + ' · dilewati, disetujui HR' : l.by, at: l.at, tone, now: i === cur && ditolak < 0 } })]
  const selesai = d.status === 'Approved' || d.status === 'Rejected'
  return (
    <ol className="atrack" aria-label="Jalur persetujuan">
      {rows.map((r) => (
        <li key={r.key} className={`${r.tone} ${r.now ? 'now' : ''}`}>
          <span className="atrack-dot" aria-hidden="true">{r.tone === 'ok' || r.tone === 'req' ? <Icon name="check" size={12} /> : r.tone === 'bad' ? <Icon name="x" size={12} /> : null}</span>
          <div className="atrack-b"><p><span className="atrack-pill">{r.judul}</span> oleh <b>{r.oleh || '—'}</b></p>
            {(() => { const meta = [r.peran, r.at ? when(r.at) : r.now ? 'Sedang ditinjau' : '' ].filter(Boolean).join(' · '); return meta ? <small className="muted">{meta}</small> : null })()}</div>
        </li>))}
      <li className={`end ${selesai ? (d.status === 'Approved' ? 'ok' : 'bad') : 'off'}`}><span className="atrack-dot" aria-hidden="true">{selesai && <Icon name={d.status === 'Approved' ? 'check' : 'x'} size={12} />}</span>
        <div className="atrack-b"><p><b>{d.status === 'Approved' ? 'Selesai · pengajuan disetujui' : d.status === 'Rejected' ? 'Selesai · pengajuan ditolak' : 'Menunggu keputusan akhir'}</b></p></div></li>
    </ol>
  )
}
