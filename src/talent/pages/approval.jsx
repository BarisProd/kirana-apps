// Approval atasan (web Public › menu Approval; aplikasi › Inbox › tab Approval).
// Acuan: desain Talent STA App Ver 2 — Inbox "Need My Approval" (jenis + badge jumlah) → daftar pengajuan tim per jenis
// (status) → Detail Request + Approve / Reject + Approval Line. Atasan hanya memutuskan langkah gilirannya; muara akhir tetap HR (web Admin).
import React, { useState } from 'react'
import { useStore, api } from '../services/store.js'
import { ME } from '../services/session.js'
import { Btn, Card, Badge, Tabs, Modal, Avatar, Empty, Icon, useToast } from '../components/ui.jsx'
import { ApprovalTrack } from '../../app/ApprovalTrack.jsx'
import { rupiah } from '../services/payroll.js'
import { fmtDate } from './shared.jsx'
import { APV_MODS, myQueue, myHistory, curStep } from '../../services/approval.js'

const APP_UI = typeof window !== 'undefined' && !!window.KIRANA_APP
const ST = { Approved: ['Disetujui', 'ok'], Waiting: ['Menunggu', 'warn'], Rejected: ['Ditolak', 'bad'] }
const rentang = (a, b) => (a && b && a !== b ? `${fmtDate(a)} – ${fmtDate(b)}` : fmtDate(a || b))
// Isi detail per jenis pengajuan (kolom sama dengan yang diisi karyawan saat mengajukan)
const FIELDS = {
  leaves: (d) => [['Jenis cuti', d.jenis], ['Tanggal', rentang(d.dari, d.sampai)], ['Jumlah', `${d.hari} hari`], ['Alasan', d.alasan || '—'], ['Lampiran', d.lampiran || 'Tidak ada']],
  overtimes: (d) => [['Tipe lembur', d.tipe], ['Tanggal', rentang(d.tanggal, d.sampai)], ['Jam', d.jam || '—'], ['Durasi', `${d.durasi} jam`], ['Keterangan', d.judul || '—'], ['Lampiran', d.lampiran || 'Tidak ada']],
  reimbursements: (d) => [['Jenis klaim', d.jenis], ['Judul', d.judul || '—'], ['Tanggal', rentang(d.tanggal, d.sampai)], ['Nominal', rupiah(d.nominal)], ['Lampiran', d.lampiran || d.file || 'Tidak ada']],
  resigns: (d) => [['Alasan', d.alasan || '—'], ['Hari terakhir', fmtDate(d.lastDay)], ['Diajukan', fmtDate(d.diajukan)], ['Pengembalian barang', d.returns?.length ? `${d.returns.length} barang` : 'Tidak ada'], ['Surat resign', d.lampiran || 'Tidak ada']],
}
const ringkas = (col, d) => (col === 'leaves' ? `${d.jenis} · ${rentang(d.dari, d.sampai)}` : col === 'overtimes' ? `${d.tipe} · ${fmtDate(d.tanggal)} · ${d.durasi} jam` : col === 'reimbursements' ? `${d.jenis} · ${rupiah(d.nominal)}` : `Hari terakhir ${fmtDate(d.lastDay)}`)

// sub: '' (daftar jenis) | '<col>' (daftar pengajuan) | '<col>.<id>' (detail). goSub(x) pindah ke sub tersebut.
export function ApprovalPanel({ sub = '', goSub }) {
  const s = useStore(); const [t, toast] = useToast(); const [tab, setTab] = useState('Waiting'); const [ask, setAsk] = useState(null)
  const [col, id] = String(sub || '').split('.'); const mod = APV_MODS.find((m) => m.col === col)
  const queue = myQueue(s, ME); const hist = myHistory(s, ME)
  const nameOf = (e) => s.employees.find((x) => x.id === e)?.name || '—'
  const roleOf = (e) => s.employees.find((x) => x.id === e)?.role || ''

  if (mod && id) {
    const d = (s[col] || []).find((x) => x.id === id); if (!d) return <Empty text="Pengajuan tidak ditemukan." />
    const c = curStep(s, d); const giliranku = c && !c.hr && c.emp === ME; const [lb, tn] = ST[d.status] || [d.status, 'neutral']
    const req = s.employees.find((e) => e.id === d.emp)
    return (
      <div className={APP_UI ? 'app-det' : 'apv-det'}>
        <nav className="crumb" aria-label="Breadcrumb"><button onClick={() => goSub('')}>Approval</button><span>›</span><button onClick={() => goSub(col)}>{mod.label}</button><span>›</span><b>Detail</b></nav>
        <Card><div className="who"><Avatar name={nameOf(d.emp)} size={44} /><div className="grow"><strong>{nameOf(d.emp)}</strong><div className="muted sm">{roleOf(d.emp)}</div></div><Badge t={tn}>{lb}</Badge></div></Card>
        <Card title={`Detail pengajuan ${mod.label.toLowerCase()}`}><dl className={APP_UI ? 'dl-app' : 'dl'}>{FIELDS[col](d).map(([k, v]) => APP_UI ? <div key={k}><dt>{k}</dt><dd>{v}</dd></div> : <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl></Card>
        <Card title="Jalur persetujuan"><ApprovalTrack s={s} me={req} modul={mod.modul} d={d} /></Card>
        {giliranku ? <div className="apv-act"><Btn kind="ghost" icon="x" onClick={() => setAsk(false)}>Tolak</Btn><Btn icon="check" onClick={() => setAsk(true)}>Setujui</Btn></div>
          : d.status === 'Waiting' && <p className="muted sm">{c?.hr ? 'Sudah kamu putuskan. Sekarang menunggu keputusan akhir HR.' : `Sekarang menunggu persetujuan ${nameOf(c?.emp)}.`}</p>}
        <Modal open={ask !== null} title={ask ? 'Setujui pengajuan?' : 'Tolak pengajuan?'} onClose={() => setAsk(null)} footer={<><Btn kind="ghost" onClick={() => setAsk(null)}>Batal</Btn><Btn onClick={() => { api.decide(col, d.id, ask, c.by, ME); setAsk(null); toast(ask ? 'Pengajuan disetujui' : 'Pengajuan ditolak') }}>{ask ? 'Setujui' : 'Tolak'}</Btn></>}>
          <p>{ask ? `Pengajuan ${mod.label.toLowerCase()} ${nameOf(d.emp)} akan diteruskan ke tahap berikutnya.` : `Pengajuan ${mod.label.toLowerCase()} ${nameOf(d.emp)} akan ditolak dan tidak diteruskan ke HR.`}</p>
        </Modal>{t}
      </div>
    )
  }

  if (mod) {
    const rows = tab === 'Waiting' ? queue.filter((x) => x.col === col).map((x) => ({ ...x, st: 'Waiting' }))
      : hist.filter((x) => x.col === col && (tab === 'All' || x.kep === tab)).map((x) => ({ ...x, st: x.kep }))
    if (tab === 'All') rows.unshift(...queue.filter((x) => x.col === col).map((x) => ({ ...x, st: 'Waiting' })))
    return (
      <>
        <nav className="crumb" aria-label="Breadcrumb"><button onClick={() => goSub('')}>Approval</button><span>›</span><b>{mod.label}</b></nav>
        <Tabs tabs={[{ v: 'All', l: 'Semua' }, { v: 'Waiting', l: 'Menunggu' }, { v: 'Approved', l: 'Disetujui' }, { v: 'Rejected', l: 'Ditolak' }]} value={tab} onChange={setTab} />
        {rows.length ? <ul className="apv-list">{rows.map(({ it, st }) => { const [lb, tn] = ST[st] || [st, 'neutral']; return (
          <li key={it.id}><button className="apv-row" onClick={() => goSub(col + '.' + it.id)}><Avatar name={nameOf(it.emp)} size={40} /><span className="grow"><strong>{nameOf(it.emp)}</strong><span className="muted sm">{ringkas(col, it)}</span></span><Badge t={tn}>{lb}</Badge><Icon name="chevron" size={18} /></button></li>) })}</ul>
          : <Card><Empty text={tab === 'Waiting' ? `Tidak ada pengajuan ${mod.label.toLowerCase()} tim yang menunggu persetujuanmu.` : 'Belum ada pengajuan di sini.'} /></Card>}
      </>
    )
  }

  return (
    <>
      <div className="apv-grid">{APV_MODS.map((m) => { const n = queue.filter((x) => x.col === m.col).length; return (
        <button key={m.col} className="apv-tile" onClick={() => goSub(m.col)} aria-label={`${m.label}${n ? `, ${n} menunggu persetujuan` : ''}`}>
          <Icon name={{ leaves: 'calendar', overtimes: 'star', reimbursements: 'receipt', resigns: 'door' }[m.col]} size={24} /><strong>{m.label}</strong>
          {n > 0 ? <span className="apv-badge">{n}</span> : <small className="muted">Tidak ada</small>}</button>) })}</div>
    </>
  )
}
