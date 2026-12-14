// Pop-up saat aplikasi dibuka (9 Des 2026): ulang tahun, sedang cuti, cuti disetujui, hari gajian, aplikasi error, tidak ada sinyal.
// - Muncul satu per satu (antrean), masing-masing maks. sekali per hari (cuti disetujui: sekali per pengajuan).
// - "Aplikasi error" dipicu ErrorBoundary halaman; "Tidak ada sinyal" dipicu saat HP berubah offline.
// - Profil › Pratinjau pop-up (prototipe) bisa menampilkan semuanya kapan saja.
import React, { useEffect, useRef, useState } from 'react'
import { Icon, appLayer } from '../talent/components/ui.jsx'
import { Sticker } from '../talent/components/Sticker.jsx'
import { bioOf, fmtDate } from '../talent/pages/shared.jsx'
import { useNet } from '../services/net.js'
import { haptic } from '../services/haptics.js'
import { ybActive, ybYear } from './yearbook/yearbookData.js'
import { CHAR } from './yearbook/assets.js'

const KEY = 'kirana.popup'
const pad = (n) => String(n).padStart(2, '0')
const isoToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, May: 4, Jun: 5, Jul: 6, Agu: 7, Aug: 7, Sep: 8, Okt: 9, Oct: 9, Nov: 10, Des: 11, Dec: 11 }
const seen = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) { return {} } }
const mark = (k) => { try { const x = seen(); x[k] = 1; localStorage.setItem(KEY, JSON.stringify(x)) } catch (e) { /* abaikan */ } }

// Pemicu dari luar (ErrorBoundary, pratinjau di Profil)
const bus = new Set()
export const showPopup = (type, data) => bus.forEach((fn) => fn({ type, data, preview: true }))

// Tanggal lahir → "MM-DD" (format bebas: 2026-12-09 / 9 Des 1998)
const mmdd = (x) => {
  if (!x) return ''
  let m = String(x).match(/(\d{4})-(\d{2})-(\d{2})/); if (m) return `${m[2]}-${m[3]}`
  m = String(x).match(/(\d{1,2})\s+([A-Za-z]{3})/); if (m && MON[m[2]] != null) return `${pad(MON[m[2]] + 1)}-${pad(m[1])}`
  return ''
}

// Kandidat pop-up hari ini untuk karyawan (urut prioritas)
export function popupsToday(s, me) {
  const t = isoToday(); const out = []
  const mine = s.leaves.filter((l) => l.emp === me.id && l.status === 'Approved')
  const cuti = mine.find((l) => l.dari <= t && l.sampai >= t)
  if (cuti) out.push({ type: 'cuti', key: `cuti:${t}`, data: cuti })
  const ok = mine.filter((l) => l.sampai >= t && l !== cuti).sort((a, b) => a.dari.localeCompare(b.dari))[0]
  if (ok) out.push({ type: 'cutiOk', key: `cutiOk:${ok.id}`, data: ok })
  if (mmdd(me.lahir || bioOf(me).lahir) === t.slice(5)) out.push({ type: 'ultah', key: `ultah:${t}` })
  const pay = (s.disbursements || []).find((d) => d.branch === me.branch && (d.tipe || 'Payroll') === 'Payroll' && d.jadwal === t)
  if (pay) out.push({ type: 'gajian', key: `gajian:${t}`, data: { bulan: pay.bulan } })
  if (ybActive()) out.push({ type: 'yearbook', key: `yearbook:${ybYear()}` }) // sekali per tahun
  return out
}

const CONTENT = {
  ultah: (d, me) => ({ stk: 'ultah', tone: 'party', t: `Selamat ulang tahun, ${first(me)}! 🎂`, d: 'Semoga sehat, bahagia, dan makin sukses. Seluruh tim ikut merayakan hari spesialmu hari ini!', ok: 'Terima kasih!' }),
  cuti: (d) => ({ stk: 'libur', tone: 'leave', t: 'Hari ini kamu sedang cuti 🌴', d: `${d?.jenis || 'Cuti'} · ${rentang(d)}. Kamu tidak perlu absen hari ini. Lupakan dulu urusan kantor dan nikmati harimu, ya!`, ok: 'Siap, nikmati hari!', alt: d?.id ? ['Lihat detail cuti', 'cuti/' + d.id] : null }),
  cutiOk: (d) => ({ stk: 'libur', badge: 'check', tone: 'ok', t: 'Cuti kamu disetujui ✅', d: `${d?.jenis || 'Cuti'} · ${rentang(d)}${d?.hari ? ` (${d.hari} hari)` : ''} sudah disetujui. Selama cuti kamu tidak perlu absen. Selamat merencanakan liburan!`, ok: 'Oke, makasih!', alt: d?.id ? ['Lihat detail', 'cuti/' + d.id] : null }),
  gajian: (d) => ({ stk: 'gajian', tone: 'pay', t: 'Hari ini gajian! 💸', d: `Gaji ${d?.bulan || BLN[new Date().getMonth()] + ' ' + new Date().getFullYear()} dijadwalkan ditransfer hari ini. Payslip bisa dibuka setelah transfer berhasil.`, ok: 'Buka Payslip', okGo: 'payslip', alt: ['Nanti saja'] }),
  error: () => ({ stk: 'error', tone: 'bad', t: 'Ups, aplikasi mengalami kendala', d: 'Halaman ini gagal dimuat. Data absen dan pengajuanmu tetap aman. Coba muat ulang, ya. Kalau terus terjadi, kirim masukan ke tim HR.', ok: 'Muat ulang', okFn: () => window.location.reload(), alt: ['Kembali ke Beranda', 'beranda'] }),
  yearbook: () => ({ img: CHAR.journey, tone: 'party', t: `Kirana Yearbook ${ybYear()} sudah terbit! 📒`, d: 'Rekap perjalanan kerjamu setahun ini sudah siap: hari-hari yang kamu jalani, persona kerjamu, dan catatan kecil untukmu. My Year. My Era.', ok: 'Buka Yearbook-ku', okGo: 'yearbook', alt: ['Nanti saja'] }),
  sinyal: () => ({ stk: 'sinyal', tone: 'off', t: 'Tidak ada sinyal', d: 'Kamu sedang offline. Absen tetap bisa: tersimpan di HP dan dikirim otomatis saat sinyal kembali. Pengajuan, pesan, dan payslip butuh internet.', ok: 'Mengerti' }),
}
const first = (me) => (me.name || 'Kamu').split(' ')[0]
const rentang = (d) => !d ? '' : d.dari === d.sampai ? fmtDate(d.dari) : `${fmtDate(d.dari)} – ${fmtDate(d.sampai)}`

export function AppPopups({ s, me, go, ready }) {
  const [q, setQ] = useState([]); const { online } = useNet(); const was = useRef(online)
  // antrean awal saat aplikasi dibuka (sekali per sesi)
  useEffect(() => {
    if (!ready || !me.id) return
    const sn = seen(); const list = popupsToday(s, me).filter((p) => !sn[p.key])
    if (!online && !sn['sinyal:' + isoToday()]) list.unshift({ type: 'sinyal', key: 'sinyal:' + isoToday() })
    if (list.length) setQ((x) => [...x, ...list])
  }, [ready, me.id])
  // offline di tengah pemakaian → pop-up tanpa sinyal
  useEffect(() => { if (was.current && !online && ready) setQ((x) => x.some((p) => p.type === 'sinyal') ? x : [{ type: 'sinyal', key: 'sinyal:' + Date.now() }, ...x]); was.current = online }, [online])
  useEffect(() => { const fn = (p) => setQ((x) => [p, ...x.filter((y) => y.type !== p.type)]); bus.add(fn); return () => bus.delete(fn) }, [])
  const cur = q[0]
  useEffect(() => { if (cur) cur.type === 'error' || cur.type === 'sinyal' ? haptic.warn() : haptic.success() }, [cur?.key, cur?.type])
  if (!cur) return null
  const c = CONTENT[cur.type](cur.data, me)
  const close = (to) => { if (cur.key) mark(cur.key); setQ((x) => x.slice(1)); if (to) go(to) }
  return appLayer(
    <div className="pop-bg" role="presentation" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className={`pop pop-${c.tone}`} role="alertdialog" aria-modal="true" aria-labelledby="pop-t" aria-describedby="pop-d">
        <div className="pop-art">
          {c.img ? <img src={c.img} alt="" className="pop-stk" style={{ height: 150 }} /> : <Sticker name={c.stk} size={150} className="pop-stk" />}
          {c.badge && <span className="pop-badge"><Icon name={c.badge} size={20} /></span>}
          {cur.type === 'ultah' && <span className="pop-confetti" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span>}
        </div>
        <h2 id="pop-t">{c.t}</h2>
        <p id="pop-d">{c.d}</p>
        <div className="pop-act">
          <button type="button" className="btn btn-primary" autoFocus onClick={() => { if (c.okFn) { mark(cur.key); c.okFn(); return } close(c.okGo) }}>{c.ok}</button>
          {c.alt && <button type="button" className="pop-alt" onClick={() => close(c.alt[1])}>{c.alt[0]}</button>}
        </div>
        {cur.preview && <small className="pop-prev">Pratinjau prototipe</small>}
      </div>
    </div>
  )
}

// Penangkap error per halaman → pop-up "aplikasi error" (aplikasi tidak blank putih)
export class PageBoundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null } }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err) { try { console.warn('[kirana] halaman error:', err?.message) } catch (e) { /* abaikan */ } showPopup('error') }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.err) this.setState({ err: null }) }
  render() {
    if (this.state.err) return <div className="pop-fallback"><Sticker name="error" size={120} /><b>Halaman ini gagal dimuat</b><p className="muted sm">Coba muat ulang aplikasi.</p><button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Muat ulang</button></div>
    return this.props.children
  }
}

export const POPUP_DEMO = [['yearbook', 'Yearbook terbit'], ['ultah', 'Ulang tahun'], ['cuti', 'Sedang cuti'], ['cutiOk', 'Cuti disetujui'], ['gajian', 'Hari gajian'], ['error', 'Aplikasi error'], ['sinyal', 'Tidak ada sinyal']]
