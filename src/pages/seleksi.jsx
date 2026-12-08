// Seleksi Kandidat — Branch (v1.3.5). Alur 9 tahap sesuai brief Noona 7 Des 2026 + referensi Talent Selection.
import React, { useMemo, useState } from 'react'
import { useStore, getState } from '../services/store.js'
import { Btn, Card, Badge, Tabs, Modal, Field, useToast, Avatar, PageHead, Note, Icon, Toggle } from '../components/ui.jsx'
import { Sticker } from '../components/Sticker.jsx'
import { fmtDate, Pager } from './shared.jsx'
import { TAHAP, TAHAP_TONE, MODUL, ASPEK_GRUP, NILAI_OPS, PEND, sel as act, modulScore, preScore, dinilai, tpaScore, aktifAspek, gradeOf, wawancaraOf, resetSeleksi } from './seleksiData.js'
import { NonSelection } from './nonSeleksi.jsx'
import './seleksi.css'

const MY = () => getState().myBranch || 'b1'
const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID')
const tglJam = (t) => { const [d, j] = String(t).split(' '); return `${fmtDate(d)}${j ? ' · ' + j : ''}` }
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const hariOf = (iso) => HARI[new Date(iso + 'T00:00').getDay()]

export function Seleksi({ sub, go }) {
  const [tab, setTab] = useState('Selection')
  const jobId = sub ? sub.split('/')[0] : ''
  if (jobId) return <SeleksiJob jobId={jobId} step={Number(sub.split('/')[1]) || 0} go={go} />
  return (
    <div className="sx">
      <PageHead title="Seleksi Kandidat" sub="Selection: 9 tahap dari pre-test sampai kontrak. Non-Selection: unggah data karyawan lewat template." />
      <Tabs tabs={['Selection', 'Non-Selection']} value={tab} onChange={setTab} />
      {tab === 'Selection' ? <DaftarLowongan go={go} /> : <NonSelection />}
    </div>
  )
}

// ---------- Daftar lowongan + status tahap ----------
function DaftarLowongan({ go }) {
  const s = useStore(); const [q, setQ] = useState(''); const [page, setPage] = useState(1); const [size, setSize] = useState(10)
  const st = (j) => (s.seleksi[j.id].closed ? 9 : s.seleksi[j.id].stage)
  const rows = s.jobs.filter((j) => j.branch === MY() && s.seleksi?.[j.id] && j.posisi.toLowerCase().includes(q.toLowerCase())).sort((a, b) => st(a) - st(b))
  const view = rows.slice((page - 1) * size, page * size)
  return (
    <Card pad={false} className="sx-list">
      <div className="sx-search"><Icon name="search" size={18} /><input placeholder="Cari lowongan" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} aria-label="Cari lowongan" /></div>
      <table className="tbl sx-tbl"><thead><tr><th>No</th><th>Lowongan</th><th>Pelamar</th><th>Dibuat</th><th>Status seleksi</th></tr></thead>
        <tbody>{view.map((j, i) => { const x = s.seleksi[j.id]; const st = x.closed ? 9 : x.stage; return (
          <tr key={j.id} className="click" onClick={() => go('seleksi/' + j.id)}>
            <td>{(page - 1) * size + i + 1}.</td><td><b>{j.posisi}</b>{j.contoh && <Badge t="neutral">Contoh</Badge>}<div className="muted sm">{j.jenis} · kuota {j.kuota} orang</div></td>
            <td>{x.kandidat.length} orang</td><td>{fmtDate(j.posted)}</td>
            <td><span className="sx-pill" style={{ '--t': TAHAP_TONE[st - 1] }}>{st}. {TAHAP[st - 1][0]}</span></td>
          </tr>) })}
          {!view.length && <tr><td colSpan={5} className="muted center">Belum ada lowongan aktif.</td></tr>}
        </tbody></table>
      {rows.length > 10 && <Pager total={rows.length} page={page} size={size} onPage={setPage} onSize={setSize} label="lowongan" />}
      <p className="muted sm sx-foot">Ada contoh lowongan untuk setiap tahap 1–9. Progres seleksi tersimpan di browser ini. <button className="lnk sm" onClick={() => { if (window.confirm('Kembalikan semua data seleksi ke contoh awal?')) resetSeleksi() }}>Kembalikan data contoh</button></p>
    </Card>
  )
}

// ---------- Halaman seleksi satu lowongan ----------
function SeleksiJob({ jobId, step, go }) {
  const s = useStore(); const job = s.jobs.find((j) => j.id === jobId); const x = s.seleksi?.[jobId]
  if (!job || !x) return <><PageHead title="Seleksi Kandidat" /><Card><p>Lowongan tidak ditemukan. <button className="lnk" onClick={() => go('seleksi')}>Kembali</button></p></Card></>
  const can = (k) => x.closed || k <= x.stage
  const cur = step && can(step) ? step : x.closed ? 9 : x.stage
  const to = (n) => go(`seleksi/${jobId}/${n}`)
  const ro = x.closed && cur < 9 // lowongan ditutup: tahap 1–8 hanya bisa dilihat
  const P = { s, job, x, to, go, ro }
  return (
    <div className="sx">
      <nav className="crumb"><button className="lnk" onClick={() => go('seleksi')}>Seleksi Kandidat</button><span>›</span>{job.posisi}</nav>
      <PageHead title={`Tahap ${cur} · ${TAHAP[cur - 1][0]}`} sub={`${job.posisi} · ${job.jenis} · kuota ${job.kuota} orang. ${TAHAP[cur - 1][1]}`} />
      <ol className="sx-steps" aria-label="Tahapan seleksi">{TAHAP.map(([n, , ic], i) => { const k = i + 1; return (
        <li key={n} className={`${k === cur ? 'on' : ''} ${k < (x.closed ? 10 : x.stage) && k !== cur ? 'done' : ''}`}>
          <button type="button" disabled={!can(k)} onClick={() => to(k)} aria-current={k === cur ? 'step' : undefined}><span className="n">{k < (x.closed ? 10 : x.stage) && k !== cur ? <Icon name="check" size={13} /> : k}</span><span className="l">{n}</span></button>
        </li>) })}</ol>
      {ro && <div className="sx-done warn"><Icon name="eye" size={18} />Mode lihat saja · lowongan sudah ditutup {tglJam(x.closedAt)}. Tombol di tahap ini tidak aktif. <button className="lnk" onClick={() => to(9)}>Ke ringkasan Tahap 9</button></div>}
      <fieldset className="sx-fs" disabled={ro}>
      {cur === 1 && <T1 {...P} />}{cur === 2 && <T2 {...P} />}{cur === 3 && <T3 {...P} />}{cur === 4 && <T4 {...P} />}{cur === 5 && <T5 {...P} />}
      {cur === 6 && <T6 {...P} />}{cur === 7 && <T7 {...P} />}{cur === 8 && <T8 {...P} />}{cur === 9 && <T9 {...P} />}
      </fieldset>
    </div>
  )
}

const Counter = ({ items }) => <div className="sx-count">{items.map(([l, v, t]) => <span key={l} className={t || ''}>{l}: <b>{v}</b> orang</span>)}</div>
const Aksi = ({ children }) => <div className="sx-aksi">{children}</div>

// ===== Tahap 1 · Nilai Pre-test & Administrasi =====
const profilHref = (job, k) => `#/kandidat/${job.id}/${k.id}`
const NamaLink = ({ job, k, className = 'lnk nm' }) => <a className={className} href={profilHref(job, k)} target="_blank" rel="noopener" title="Buka data diri di tab baru">{k.name}<Icon name="arrowRight" size={13} /></a>
function T1({ x, job, to, ro }) {
  const [t, toast] = useToast(); const [pick, setPick] = useState([]); const [rev, setRev] = useState(null); const [prof, setProf] = useState(null); const [page, setPage] = useState(1); const [size, setSize] = useState(10)
  const siap = x.kandidat.filter((k) => k.pretest && k.lengkap); const belum = x.kandidat.length - siap.length
  const list = ro ? siap : siap.filter((k) => !k.lolos1); const view = list.slice((page - 1) * size, page * size)
  const perlu = list.filter((k) => !dinilai(k)).length
  const flip = (id) => setPick(pick.includes(id) ? pick.filter((q) => q !== id) : [...pick, id])
  const lanjut = () => { act.lolos1(job.id, pick); toast(`${pick.length} kandidat lanjut ke tahap berikutnya`); setPick([]); to(2) }
  return (
    <>
      <Counter items={ro ? [['Lengkap & sudah pre-test', siap.length], ['Lolos ke tahap berikutnya', siap.filter((k) => k.lolos1).length, 'ok']] : [['Siap dinilai', list.length], ['Perlu ditinjau', perlu, 'warn'], ['Dipilih', pick.length, 'ok'], ['Sudah lolos', siap.length - list.length]]} />
      <Note>Klik nama kandidat untuk membuka data dirinya di tab baru, jadi daftar ini tetap di tempatnya.</Note>
      {belum > 0 && <Note>{belum} pelamar belum menyelesaikan pre-test atau melengkapi berkas, jadi belum ditampilkan di sini.</Note>}
      <div className="sx-rows">{view.map((k) => { const sc = preScore(k); return (
        <div key={k.id} className={`sx-row ${(ro ? k.lolos1 : pick.includes(k.id)) ? 'on' : ''}`}>
          <input type="checkbox" className="chk" checked={ro ? k.lolos1 : pick.includes(k.id)} onChange={() => flip(k.id)} aria-label={`Pilih ${k.name}`} />
          <Avatar name={k.name} size={40} />
          <div className="grow"><NamaLink job={job} k={k} />{ro && k.lolos1 && <Badge t="ok">Lolos</Badge>}<div className="muted sm">Melamar {tglJam(k.dilamar)} · {k.pendidikan} · {k.pengalaman} th pengalaman</div></div>
          <div className="sx-score">{sc != null ? <><b>{sc}</b><small>rata-rata</small></> : <Badge t="warn">Belum dinilai</Badge>}</div>
          <Btn kind="ghost" onClick={() => setRev(k.id)}>Nilai pre-test</Btn>
        </div>) })}
        {!view.length && <Card><div className="center"><Sticker name="jempol" size={90} /><p>Semua kandidat yang siap sudah diproses.</p>{x.stage >= 2 && <Btn onClick={() => to(2)}>Ke Tahap 2</Btn>}</div></Card>}
      </div>
      {list.length > 10 && <Pager total={list.length} page={page} size={size} onPage={setPage} onSize={setSize} label="kandidat" />}
      <Aksi><Btn kind="ghost" disabled={!pick.length} onClick={() => setPick([])}>Batalkan pilihan</Btn><Btn disabled={!pick.length} onClick={lanjut}>Lanjut ke Tahap 2 ({pick.length})</Btn></Aksi>
      {rev && <Review jid={job.id} k={x.kandidat.find((q) => q.id === rev)} onClose={() => setRev(null)} toast={toast} />}
      {prof && <Profil k={prof} job={job} onClose={() => setProf(null)} />}
      {t}
    </>
  )
}

function Review({ jid, k, onClose, toast }) {
  const [mod, setMod] = useState(null)
  const sc = preScore(k)
  return (
    <Modal open title={`Nilai pre-test · ${k.name}`} wide onClose={onClose} footer={<Btn onClick={onClose}>Selesai</Btn>}>
      <table className="tbl sx-mod"><thead><tr><th>Modul</th><th>Durasi</th><th>Detail</th><th className="r">Nilai</th></tr></thead>
        <tbody>{MODUL.map((m) => { const v = modulScore(k, m); return <tr key={m.id}><td><b>{m.nama}</b><div className="muted sm">{m.tipe === 'pg' ? 'Pilihan ganda · otomatis' : m.tipe === 'video' ? 'Video jawaban' : m.tipe === 'file' ? 'Unggah file' : 'Essay'}</div></td><td>{k.durasi[m.id]}</td><td><Btn kind="ghost" onClick={() => setMod(m)}>Detail</Btn></td><td className="r">{v != null ? <b>{v}</b> : <span className="muted">Belum dinilai</span>}</td></tr> })}</tbody>
        <tfoot><tr><td colSpan={3}><b>Rata-rata</b></td><td className="r"><b className="big">{sc ?? '—'}</b></td></tr></tfoot></table>
      {mod && <ModulDetail jid={jid} k={k} m={mod} onClose={() => setMod(null)} toast={toast} />}
    </Modal>
  )
}

function ModulDetail({ jid, k, m, onClose, toast }) {
  const [v, setV] = useState(() => (k.nilai[m.id] || (m.soal || []).map(() => '')).map(String))
  const ok = v.every((x) => x !== '' && Number(x) >= 1 && Number(x) <= 100)
  const save = () => { act.setNilai(jid, k.id, m.id, v.map(Number)); toast(`Nilai ${m.nama} ${k.name} disimpan`); onClose() }
  return (
    <Modal open title={`${m.nama} · ${k.name}`} wide onClose={onClose} footer={m.tipe === 'pg' ? <Btn onClick={onClose}>Tutup</Btn> : <><Btn kind="ghost" onClick={onClose}>Batal</Btn><Btn disabled={!ok} onClick={save}>Simpan nilai</Btn></>}>
      {m.tipe === 'pg' ? <div className="sx-pg">
        <div className="sx-pg-l">{Array.from({ length: k.jawab.tpa.total }, (_, i) => { const benar = i < k.jawab.tpa.benar ? (i * 7 + 3) % k.jawab.tpa.total < k.jawab.tpa.benar : false; const kunci = 'ABCD'[(i * 3) % 4]; const jw = benar ? kunci : 'ABCD'[(i * 3 + 1) % 4]; return <div key={i} className={benar ? 'b' : 's'}><span>{i + 1}.</span>Jawaban: <b>{jw}</b> · Kunci: <b>{kunci}</b>{benar ? <Icon name="check" size={14} /> : <Icon name="x" size={14} />}</div> })}</div>
        <aside><p>Jawaban benar<b>{k.jawab.tpa.benar}/{k.jawab.tpa.total}</b></p><p>Jawaban salah<b>{k.jawab.tpa.total - k.jawab.tpa.benar}/{k.jawab.tpa.total}</b></p><p>Nilai akhir<b className="big">{tpaScore(k)}</b></p><small className="muted">Dihitung otomatis dari kunci jawaban.</small></aside>
      </div> : <div className="sx-q">{m.soal.map((q, i) => (
        <div key={i} className="sx-qi"><p className="q">{i + 1}. {q}</p>
          {m.tipe === 'essay' ? <div className="ans">{k.jawab.es[i]}</div> : <div className="file"><Icon name={m.tipe === 'video' ? 'camera' : 'doc'} size={18} /><b>{(m.tipe === 'video' ? k.jawab.wm : k.jawab.xl)[i]}</b><span className="muted sm">{fmtDate(k.dilamar.split(' ')[0])}</span><button className="icon-btn" aria-label="Lihat" onClick={() => toast('Pratinjau file contoh (prototipe)')}><Icon name="eye" size={18} /></button><button className="icon-btn" aria-label="Unduh" onClick={() => toast('File contoh tidak tersedia di prototipe')}><Icon name="download" size={18} /></button></div>}
          <label className="sx-nilai"><span>Nilai</span><input type="number" min="1" max="100" placeholder="1–100" value={v[i]} onChange={(e) => { const n = [...v]; n[i] = e.target.value; setV(n) }} aria-label={`Nilai soal ${i + 1}`} /></label>
        </div>))}{!ok && <p className="muted sm">Isi semua nilai 1–100 untuk menyimpan.</p>}</div>}
    </Modal>
  )
}

function Profil({ k, job, onClose }) {
  return <Modal open title={`Data diri · ${k.name}`} wide onClose={onClose} footer={<Btn onClick={onClose}>Tutup</Btn>}><ProfilBody k={k} job={job} /></Modal>
}
function ProfilBody({ k, job }) {
  const [cv, setCv] = useState(false)
  const R = ({ l, v }) => <div className="pf-r"><dt>{l}</dt><dd>{v || '—'}</dd></div>
  const berkas = [['cv', 'CV', true], ['foto', 'Pas foto 4×6', true], ['ktp', 'KTP', true], ['kk', 'Kartu Keluarga', false], ['npwp', 'NPWP', false], ['bpjs', 'BPJS Kes & TK', false]]
  return (
    <>
      <div className="sx-prof">
        <div className="sx-prof-h"><Avatar name={k.name} size={72} /><div><h3>{k.name}</h3><p className="muted">Melamar {job.posisi} · {tglJam(k.dilamar)}</p><a className="lnk" href={k.linkedin} target="_blank" rel="noreferrer">Profil LinkedIn</a></div></div>
        <h4>Data pribadi</h4><dl className="pf-g">
          <R l="Tempat, tanggal lahir" v={`${k.tempat}, ${fmtDate(k.lahir)}`} /><R l="E-mail" v={k.email} /><R l="No. HP" v={k.hp} /><R l="Kontak darurat" v={`${k.darurat.nama} (${k.darurat.hub}) · ${k.darurat.hp}`} />
          <R l="Jenis kelamin" v={k.kelamin} /><R l="Status pernikahan" v={k.nikah} /><R l="Alamat domisili" v={k.domisili} /><R l="Alamat KTP" v={k.ktpAlamat} /><R l="Ekspektasi gaji" v={rp(k.ekspektasi)} /></dl>
        <h4>Hasil tes</h4><dl className="pf-g"><R l="Tes psikotes" v={k.psikotes} /><R l="Rata-rata pre-test" v={preScore(k) ?? 'Belum dinilai'} /><R l="Tes Potensi Akademik" v={`${tpaScore(k)}/100`} /></dl>
        <h4>Pengalaman</h4><dl className="pf-g"><R l="Posisi terakhir" v={k.posisiLalu} /><R l="Perusahaan" v={k.perusahaan} /><R l="Lama" v={`${k.pengalaman} tahun`} /></dl>
        <h4>Pendidikan & sertifikat</h4><dl className="pf-g"><R l="Institusi" v={k.kampus} /><R l="Jenjang · jurusan" v={`${k.pendidikan} · ${k.jurusan}`} /><R l="IPK" v={k.ipk} /><R l="Sertifikat" v={k.sertifikat} /></dl>
        <h4>Berkas lampiran</h4>
        <div className="sx-berkas">{berkas.map(([key, l, wajib]) => <button key={key} type="button" className={k.dokumen[key] ? 'ada' : ''} disabled={!k.dokumen[key]} onClick={() => key === 'cv' && setCv(true)}><Icon name="doc" size={26} /><span>{l}</span><small>{k.dokumen[key] ? (key === 'cv' ? 'Lihat' : 'Terunggah') : wajib ? 'Belum ada' : 'Opsional'}</small></button>)}</div>
      </div>
      {cv && <Modal open title={`CV · ${k.name}`} onClose={() => setCv(false)}><div className="sx-cv"><h3>{k.name}</h3><p className="muted">{k.posisiLalu}</p><h4>Kontak</h4><p>{k.email} · {k.hp}<br />{k.domisili}</p><h4>Pengalaman</h4><p><b>{k.posisiLalu}</b> · {k.perusahaan} · {k.pengalaman} tahun</p><h4>Pendidikan</h4><p>{k.pendidikan} {k.jurusan} · {k.kampus} · IPK {k.ipk}</p><p className="muted sm">CV contoh yang dibuat otomatis untuk prototipe.</p></div></Modal>}
    </>
  )
}

// Halaman data diri kandidat di tab baru: #/kandidat/<jobId>/<kandidatId>
export function KandidatPage({ jobId, kid }) {
  const s = useStore(); const x = s.seleksi?.[jobId]; const job = s.jobs.find((j) => j.id === jobId); const k = x?.kandidat.find((q) => q.id === kid)
  React.useEffect(() => { if (k) document.title = `${k.name} · Data diri kandidat` }, [k?.name])
  return (
    <div className="sx-public"><div className="sx-public-c wide">
      <p className="muted sm">Kirana · Seleksi {job?.posisi || ''}{x?.closed ? ' · lowongan ditutup' : ''}</p>
      {!k ? <p>Data kandidat tidak ditemukan.</p> : <ProfilBody k={k} job={job} />}
      <p className="muted sm">Tab ini bisa ditutup kapan saja, progres seleksi di tab utama tidak berubah. Data kandidat fiktif.</p>
    </div></div>
  )
}

// ===== Tahap 2 · Atur Penilaian =====
function T2({ x, job, to }) {
  const [a, setA] = useState(() => structuredClone(x.aspek)); const [t, toast] = useToast()
  const set = (g, i, patch) => { const n = structuredClone(a); Object.assign(n[g][i], patch); setA(n) }
  const err = ASPEK_GRUP.some(([g]) => a[g].some((r) => r.on && !r.n.trim()))
  const n = ASPEK_GRUP.reduce((t, [g]) => t + a[g].filter((r) => r.on).length, 0)
  const save = () => { act.aspek(job.id, a); toast('Aspek penilaian disimpan'); to(3) }
  return (
    <>
      <Note>Aspek yang aktif muncul di form penilaian pewawancara (nilai 1–5, lalu dihitung jadi 0–100). Nama tiap aspek bisa diubah. Masing-masing kelompok maksimal 10 aspek.</Note>
      <div className="sx-aspek">{ASPEK_GRUP.map(([g, l]) => (
        <Card key={g} title={l} action={<span className="muted sm">{a[g].filter((r) => r.on).length} aktif</span>}>
          {a[g].map((r, i) => <div key={i} className={`sx-asp ${r.on ? '' : 'off'}`}><Toggle on={r.on} onChange={(v) => set(g, i, { on: v })} label="" /><input value={r.n} placeholder="Tulis nama aspek…" onChange={(e) => set(g, i, { n: e.target.value })} aria-label={`${l} aspek ${i + 1}`} /></div>)}
        </Card>))}</div>
      <Aksi><span className="muted sm">{n} aspek aktif{err ? ' · aspek aktif wajib punya nama' : ''}</span><Btn kind="ghost" onClick={() => setA(structuredClone(x.aspek))}>Batalkan perubahan</Btn><Btn disabled={err || !n} onClick={save}>Simpan & lanjut ke Tahap 3</Btn></Aksi>{t}
    </>
  )
}

// ===== Tahap 3 · Atur Jadwal =====
const pad = (n) => String(n).padStart(2, '0')
function T3({ s, x, job, to }) {
  const [t, toast] = useToast(); const j = x.jadwal
  const [ym, setYm] = useState(() => { const d = j.slots[0]?.tgl || '2026-12-08'; return { y: +d.slice(0, 4), m: +d.slice(5, 7) - 1 } })
  const [pick, setPick] = useState([]); const [jams, setJams] = useState(['09:00']); const [mail, setMail] = useState('')
  const setJam = (i, v) => setJams(jams.map((q, n) => (n === i ? v : q))); const uniqJ = [...new Set(jams)].sort()
  const nextJam = () => { const l = jams[jams.length - 1] || '09:00'; const h = Math.min(23, +l.slice(0, 2) + 1); return `${pad(h)}:${l.slice(3)}` }
  const lolos = x.kandidat.filter((k) => k.lolos1)
  const last = new Date(ym.y, ym.m + 1, 0).getDate(); const lead = (new Date(ym.y, ym.m, 1).getDay() + 6) % 7
  const iso = (d) => `${ym.y}-${pad(ym.m + 1)}-${pad(d)}`
  const libur = (d) => (s.holidays || []).find((h) => h.tanggal === d)
  const move = (k) => { const n = new Date(ym.y, ym.m + k, 1); setYm({ y: n.getFullYear(), m: n.getMonth() }) }
  const reqs = j.slots.flatMap((z) => z.req.map((kid) => ({ z, k: x.kandidat.find((q) => q.id === kid) })))
  const addMail = () => { const e = mail.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return toast('Format e-mail belum benar'); if (j.pewawancara.includes(e)) return toast('E-mail sudah ada'); act.jadwal(job.id, { pewawancara: [...j.pewawancara, e] }); setMail('') }
  const siap = j.slots.length && j.link.trim() && j.mulai && j.akhir && j.pewawancara.length
  const holi = [...new Map((s.holidays || []).filter((h) => h.tanggal.startsWith(`${ym.y}-${pad(ym.m + 1)}`)).map((h) => [h.tanggal + h.nama, h])).values()].sort((a, b) => a.tanggal.localeCompare(b.tanggal))
  return (
    <>
      <Counter items={[['Kandidat lolos', lolos.length], ['Sudah dapat jadwal', lolos.filter((k) => k.slot).length, 'ok'], ['Menunggu persetujuan', reqs.length, 'warn']]} />
      <div className="sx-jd">
        <Card title="1. Pilih tanggal" action={<span className="muted sm">Klik tanggal (bisa lebih dari satu)</span>}>
          <div className="sx-cal-h"><button className="icon-btn" onClick={() => move(-1)} aria-label="Bulan sebelumnya"><Icon name="back" size={18} /></button><b>{['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][ym.m]} {ym.y}</b><button className="icon-btn" onClick={() => move(1)} aria-label="Bulan berikutnya"><Icon name="arrowRight" size={18} /></button></div>
          <div className="sx-cal">{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d, i) => <span key={d} className={`w ${i > 4 ? 'we' : ''}`}>{d}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={'e' + i} />)}
            {Array.from({ length: last }, (_, i) => { const d = iso(i + 1); const n = j.slots.filter((z) => z.tgl === d).length; const we = [0, 6].includes(new Date(d + 'T00:00').getDay()); const h = libur(d); return (
              <button key={d} type="button" className={`d ${pick.includes(d) ? 'on' : ''} ${we || h ? 'lb' : ''} ${n ? 'has' : ''}`} title={h?.nama} onClick={() => setPick(pick.includes(d) ? pick.filter((q) => q !== d) : [...pick, d].sort())}>
                <span>{i + 1}</span>{n > 0 && <small>{n} slot</small>}</button>) })}</div>
          {holi.length > 0 && <p className="muted sm sx-holi">Libur bulan ini: {holi.map((h) => `${fmtDate(h.tanggal)} (${h.nama})`).join(' · ')}</p>}
          <div className="sx-addslot"><span className="sx-jam-t">2. Jam (24 jam) <small className="muted">· bisa lebih dari satu jam per hari</small></span>
            <div className="sx-jams">{jams.map((jm, i) => <div key={i} className="sx-jam">
              <select value={jm.slice(0, 2)} onChange={(e) => setJam(i, e.target.value + jm.slice(2))} aria-label={`Jam ke-${i + 1}`}>{Array.from({ length: 24 }, (_, n) => <option key={n}>{pad(n)}</option>)}</select><b>:</b>
              <select value={jm.slice(3)} onChange={(e) => setJam(i, jm.slice(0, 3) + e.target.value)} aria-label={`Menit jam ke-${i + 1}`}>{Array.from({ length: 60 }, (_, n) => <option key={n}>{pad(n)}</option>)}</select>
              {jams.length > 1 && <button type="button" className="icon-btn" aria-label={`Hapus jam ${jm}`} onClick={() => setJams(jams.filter((_, n) => n !== i))}><Icon name="x" size={15} /></button>}</div>)}
              <Btn kind="ghost" icon="plus" onClick={() => setJams([...jams, nextJam()])}>Tambah jam</Btn></div>
            <Btn icon="plus" className="sx-slot-btn" disabled={!pick.length} onClick={() => { uniqJ.forEach((jm) => act.addSlots(job.id, pick, jm)); toast(`${pick.length * uniqJ.length} slot ditambahkan (${pick.length} tanggal × ${uniqJ.length} jam)`) }}>Tambah slot{pick.length ? ` · ${pick.length} tanggal × ${uniqJ.length} jam` : ''}</Btn></div>
        </Card>
        <Card title="Slot wawancara" action={<span className="muted sm">{j.slots.length} slot · {j.slots.filter((z) => z.cand).length} terisi</span>}>
          {j.slots.length ? <div className="sx-slots">{j.slots.map((z) => { const k = x.kandidat.find((q) => q.id === z.cand); return (
            <div key={z.id} className={`sx-slot ${k ? 'isi' : z.req.length ? 'req' : ''}`}>
              <div className="w"><b>{hariOf(z.tgl)}, {fmtDate(z.tgl)}</b><span>{z.jam} WIB</span></div>
              <div className="grow">{k ? <><b>{k.name}</b><small className="muted">Undangan terkirim ke {j.pewawancara.length} pewawancara</small></> : z.req.length ? z.req.map((kid) => { const r = x.kandidat.find((q) => q.id === kid); return <div key={kid} className="sx-req"><span>{r?.name} <small className="muted">mengajukan</small></span><Btn onClick={() => { act.approve(job.id, z.id, kid); toast(`Jadwal ${r?.name} disetujui. Link meeting dikirim ke kandidat & pewawancara`) }}>Setujui</Btn><Btn kind="ghost" onClick={() => act.tolakReq(job.id, z.id, kid)}>Tolak</Btn></div> }) : <span className="muted">Kosong</span>}</div>
              {!k && <button className="icon-btn" aria-label="Hapus slot" onClick={() => act.delSlot(job.id, z.id)}><Icon name="trash" size={17} /></button>}
            </div>) })}</div> : <p className="muted">Belum ada slot. Pilih tanggal di kalender lalu tambahkan jam.</p>}
          <p className="muted sm">Siapa cepat dia dapat: begitu satu kandidat disetujui, slot itu tertutup dan kandidat lain hanya bisa memilih slot kosong.</p>
          {j.buka && <button className="lnk sm" onClick={() => { act.simulasiPilih(job.id); toast('Simulasi: kandidat yang belum punya jadwal mengajukan slot') }}>Simulasikan kandidat memilih jadwal (demo)</button>}
        </Card>
      </div>
      <Card title="Link meeting, batas waktu & pewawancara"><div className="sx-lk">
        <div className="sx-lk-row">
          <Field label="Link Zoom / Google Meet"><input value={j.link} placeholder="https://meet.google.com/…" onChange={(e) => act.jadwal(job.id, { link: e.target.value })} /></Field>
          <div className="field"><span className="field-l">Batas waktu kandidat memilih jadwal</span>
            <div className="sx-bw"><span className="sx-range"><input type="date" value={j.mulai} onChange={(e) => act.jadwal(job.id, { mulai: e.target.value })} aria-label="Batas waktu mulai" /><span>s/d</span><input type="date" value={j.akhir} min={j.mulai} onChange={(e) => act.jadwal(job.id, { akhir: e.target.value })} aria-label="Batas waktu sampai" /></span>
              <label className="chk-l"><input type="checkbox" className="chk" checked={j.buka} onChange={(e) => act.jadwal(job.id, { buka: e.target.checked })} />Kandidat boleh memilih jadwal sekarang {j.buka ? '(dibuka)' : '(ditutup)'}</label></div></div>
        </div>
        <Field label={`E-mail pewawancara (user) · ${j.pewawancara.length}/10`} hint="Jadwal, link meeting, dan form penilaian dikirim otomatis saat kamu menyetujui jadwal kandidat.">
          <div className="sx-mails">{j.pewawancara.map((e) => <span key={e} className="chip">{e}<button aria-label={`Hapus ${e}`} onClick={() => act.jadwal(job.id, { pewawancara: j.pewawancara.filter((q) => q !== e) })}><Icon name="x" size={13} /></button></span>)}
            {j.pewawancara.length < 10 && <span className="sx-mail-add"><input type="email" value={mail} placeholder="nama@perusahaan.id" onChange={(e) => setMail(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMail())} aria-label="E-mail pewawancara" /><Btn kind="ghost" icon="plus" onClick={addMail}>Tambah</Btn></span>}</div>
        </Field>
      </div></Card>
      <Aksi>{!siap && <span className="muted sm">Lengkapi slot, link meeting, batas waktu, dan minimal 1 pewawancara.</span>}<Btn disabled={!siap} onClick={() => { act.maju(job.id, 4); to(4) }}>Lanjut ke Tahap 4</Btn></Aksi>{t}
    </>
  )
}

// ===== Tahap 4 · Blast Email =====
function T4({ x, job, to }) {
  const [t, toast] = useToast(); const j = x.jadwal
  const [b, setB] = useState(() => x.blast ? { judul: x.blast.judul, pembuka: x.blast.pembuka, penutup: x.blast.penutup } : { judul: `Undangan wawancara ${job.posisi}`, pembuka: '', penutup: '' })
  const target = x.kandidat.filter((k) => k.lolos1 && !k.slot)
  const kosong = j.slots.filter((z) => !z.cand)
  const ok = b.judul.trim() && b.pembuka.trim() && b.penutup.trim()
  const contoh = target[0] || x.kandidat.find((k) => k.lolos1)
  return (
    <>
      {x.blast && <div className="sx-done"><Icon name="checkCircle" size={18} />Terakhir dikirim {tglJam(x.blast.sentAt)} ke {x.blast.to} kandidat. Kamu bisa kirim ulang untuk kandidat yang belum memilih jadwal.</div>}
      <div className="sx-blast">
        <Card title="Tulis pesan">
          <Field label="Judul pesan"><input value={b.judul} onChange={(e) => setB({ ...b, judul: e.target.value })} /></Field>
          <Field label="Kalimat pembuka"><textarea rows={4} value={b.pembuka} placeholder="Contoh: Halo, selamat! Kamu lolos ke tahap wawancara…" onChange={(e) => setB({ ...b, pembuka: e.target.value })} /></Field>
          <div className="sx-ph"><Icon name="calendar" size={16} />{'{Jadwal & link otomatis dari Tahap 3}'}</div>
          <Field label="Kalimat penutup"><textarea rows={3} value={b.penutup} placeholder="Contoh: Pastikan koneksi stabil dan kamera menyala…" onChange={(e) => setB({ ...b, penutup: e.target.value })} /></Field>
        </Card>
        <Card title={`Pratinjau e-mail${contoh ? ' · ' + contoh.name : ''}`}>
          <div className="sx-mail">
            <p className="muted sm">Kepada: {target.length ? `${target.length} kandidat yang belum punya jadwal` : 'semua kandidat lolos'}</p>
            <h4>{b.judul || 'Judul pesan'}</h4>
            <p>{b.pembuka || <span className="muted">Kalimat pembuka…</span>}</p>
            <div className="sx-mail-j"><b>Pilih salah satu jadwal ({fmtDate(j.mulai)} – {fmtDate(j.akhir)} batas memilih):</b>
              <ul>{kosong.slice(0, 8).map((z) => <li key={z.id}>{hariOf(z.tgl)}, {fmtDate(z.tgl)} · {z.jam} WIB</li>)}{kosong.length > 8 && <li>+{kosong.length - 8} jadwal lain</li>}{!kosong.length && <li>Belum ada slot kosong</li>}</ul>
              <span className="btn-fake">Pilih jadwal</span><p className="muted sm">Link meeting: {j.link || '—'}</p></div>
            <p>{b.penutup || <span className="muted">Kalimat penutup…</span>}</p>
            <p className="muted sm">Pewawancara tidak menerima e-mail ini. Mereka menerima undangan + link meeting otomatis saat jadwal kandidat disetujui.</p>
          </div>
        </Card>
      </div>
      <Aksi><Btn kind="ghost" disabled={!x.blast} onClick={() => to(5)}>Lewati, ke Tahap 5</Btn><Btn icon="send" disabled={!ok || !x.kandidat.some((k) => k.lolos1)} onClick={() => { act.blast(job.id, b); toast('Blast email terkirim'); to(5) }}>Kirim & lanjut ke Tahap 5</Btn></Aksi>{t}
    </>
  )
}

// ===== Tahap 5 · Nilai Wawancara =====
function T5({ x, job, to, go }) {
  const [t, toast] = useToast(); const [lihat, setLihat] = useState(null); const [form, setForm] = useState(null)
  const list = x.kandidat.filter((k) => k.lolos1)
  const slotOf = (k) => x.jadwal.slots.find((z) => z.id === k.slot)
  const sudah = list.filter((k) => k.grades.length).length
  const link = (k) => `${location.origin}${location.pathname}#/nilai/${job.id}/${k.id}`
  return (
    <>
      <Counter items={[['Diwawancara', list.filter((k) => k.slot).length], ['Sudah dinilai', sudah, 'ok'], ['Abstain', list.filter((k) => k.abstain).length, 'warn']]} />
      <Note>Form penilaian terbuka di tab baru dan bisa diisi siapa pun dengan nama & e-mailnya (link juga dikirim otomatis ke e-mail pewawancara). Nilai yang dikirim langsung muncul di sini. Aspek mengikuti Tahap 2. Kandidat abstain bisa memilih jadwal lagi kalau Atur Jadwal dibuka.</Note>
      <div className="sx-rows">{list.map((k) => { const w = wawancaraOf(x, k); const z = slotOf(k); return (
        <div key={k.id} className={`sx-row ${k.abstain ? 'abs' : ''}`}>
          <Avatar name={k.name} size={40} />
          <div className="grow"><NamaLink job={job} k={k} /><div className="muted sm">{k.abstain ? 'Abstain · belum memilih jadwal baru' : z ? `${hariOf(z.tgl)}, ${fmtDate(z.tgl)} · ${z.jam} WIB` : 'Belum punya jadwal'}</div></div>
          <div className="sx-score">{w ? <><b>{w.total}</b><small>{w.n} penilai</small></> : <span className="muted sm">Belum ada nilai</span>}</div>
          <div className="sx-row-a">
            {w && <Btn kind="ghost" onClick={() => setLihat(k.id)}>Lihat nilai</Btn>}
            {!k.abstain && z && <Btn kind="ghost" icon="copy" onClick={() => { navigator.clipboard?.writeText(link(k)); toast('Link form penilaian disalin, bagikan ke pewawancara') }}>Salin link</Btn>}
            {!k.abstain && z && <a className="btn btn-ghost" href={`#/nilai/${job.id}/${k.id}`} target="_blank" rel="noopener"><Icon name="send" size={18} />Buka form</a>}
            <Btn kind={k.abstain ? 'primary' : 'ghost'} onClick={() => { act.abstain(job.id, k.id, !k.abstain); toast(k.abstain ? 'Tanda abstain dibatalkan' : `${k.name} ditandai abstain`) }}>{k.abstain ? 'Batalkan abstain' : 'Abstain'}</Btn>
          </div>
        </div>) })}</div>
      {list.some((k) => k.abstain) && <div className="sx-done warn"><Icon name="calendar" size={18} />Ada kandidat abstain. <button className="lnk" onClick={() => { act.jadwal(job.id, { buka: true }); to(3) }}>Buka Atur Jadwal</button> supaya mereka bisa memilih jadwal kosong yang tersisa.</div>}
      <Aksi><Btn disabled={!sudah} onClick={() => { act.maju(job.id, 6); to(6) }}>Lanjut ke Tahap 6</Btn></Aksi>
      {lihat && <Kesimpulan x={x} k={x.kandidat.find((q) => q.id === lihat)} onClose={() => setLihat(null)} />}
      {form && <Modal open wide title={`Form penilaian · ${x.kandidat.find((q) => q.id === form).name}`} onClose={() => setForm(null)}><GradeForm x={x} job={job} k={x.kandidat.find((q) => q.id === form)} onDone={() => { setForm(null); toast('Nilai terkirim') }} /></Modal>}
      {t}
    </>
  )
}

export function Kesimpulan({ x, k, onClose }) {
  const w = wawancaraOf(x, k); const [det, setDet] = useState(false)
  return (
    <Modal open title={`Nilai wawancara · ${k.name}`} onClose={onClose} footer={<><Btn kind="ghost" onClick={() => setDet(!det)}>{det ? 'Sembunyikan detail' : 'Detail per penilai'}</Btn><Btn onClick={onClose}>Tutup</Btn></>}>
      <p className="muted">Jumlah penilai: <b>{w.n} orang</b></p>
      <table className="tbl sx-kes"><tbody>
        {ASPEK_GRUP.map(([g, l]) => <tr key={g}><td>{l}</td><td className="r">{w.grp[g] ?? '—'}</td></tr>)}
        <tr className="sum"><td>Rata-rata kuantitatif</td><td className="r">{w.quant}</td></tr>
        <tr><td>Nilai kualitatif</td><td className="r">{w.kual}</td></tr>
        <tr className="tot"><td>Total nilai</td><td className="r">{w.total}</td></tr></tbody></table>
      {det && k.grades.map((g) => { const r = gradeOf(x, g); return <div key={g.id} className="sx-det"><b>{g.nama}</b> <span className="muted sm">{g.email} · {tglJam(g.at)}</span><div className="muted sm">{ASPEK_GRUP.map(([gg, l]) => `${l.split(' ')[0]} ${r.grp[gg] ?? '—'}`).join(' · ')} · Kualitatif {g.kual} · Total {r.total}</div>{g.notes && <p>“{g.notes}”</p>}</div> })}
      {!det && w.notes.length > 0 && <><h4>Catatan</h4>{w.notes.map((n, i) => <p key={i} className="sx-note">{n}</p>)}</>}
    </Modal>
  )
}

// Form penilaian pewawancara — dipakai di modal simulasi & halaman link #/nilai/<job>/<kandidat>
export function GradeForm({ x, job, k, onDone }) {
  const ak = aktifAspek(x)
  const [f, setF] = useState({ nama: '', email: '', nilai: {}, kual: '', notes: '' })
  const all = ASPEK_GRUP.every(([g]) => ak[g].every((a) => f.nilai[a.key]))
  const ok = f.nama.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email) && all && Number(f.kual) >= 1 && Number(f.kual) <= 100
  return (
    <div className="sx-gf">
      <p className="muted">{job.posisi} · {k.name}</p>
      <h4>Penilai</h4>
      <div className="form two"><Field label="Nama lengkap penilai"><input value={f.nama} placeholder="Nama kamu" onChange={(e) => setF({ ...f, nama: e.target.value })} /></Field><Field label="E-mail penilai"><input type="email" value={f.email} placeholder="nama@email.com" onChange={(e) => setF({ ...f, email: e.target.value })} /></Field></div>
      {ASPEK_GRUP.map(([g, l]) => ak[g].length > 0 && <div key={g}><h4>{l}</h4>{ak[g].map((a) => <label key={a.key} className="sx-gr"><span>{a.n}</span><select value={f.nilai[a.key] || ''} onChange={(e) => setF({ ...f, nilai: { ...f.nilai, [a.key]: Number(e.target.value) } })}><option value="">Pilih nilai</option>{NILAI_OPS.map(([v, t]) => <option key={v} value={v}>{v} · {t}</option>)}</select></label>)}</div>)}
      <h4>Nilai kualitatif</h4><label className="sx-gr"><span>Kesan keseluruhan (1–100)</span><input type="number" min="1" max="100" value={f.kual} onChange={(e) => setF({ ...f, kual: e.target.value })} /></label>
      <h4>Catatan</h4><textarea rows={3} value={f.notes} placeholder="Catatan untuk tim rekrutmen…" onChange={(e) => setF({ ...f, notes: e.target.value })} />
      <div className="row-end"><Btn disabled={!ok} onClick={() => { act.addGrade(job.id, k.id, { ...f, kual: Number(f.kual) }); onDone() }}>Kirim nilai</Btn></div>
    </div>
  )
}

// ===== Tahap 6 · Pilih Talent =====
const PENG = [['0–2 tahun', 0, 2], ['3–4 tahun', 3, 4], ['5–6 tahun', 5, 6], ['Lebih dari 6 tahun', 7, 99]]
const SK = [['0–65', 0, 65], ['66–75', 66, 75], ['76–85', 76, 85], ['86–100', 86, 100]]
function T6({ x, job, to, ro }) {
  const [t, toast] = useToast(); const [warn, setWarn] = useState(false)
  const [f, setF] = useState({ pend: [...PEND], peng: PENG.map((p) => p[0]), pre: SK.map((p) => p[0]), wwc: SK.map((p) => p[0]) })
  const [pick, setPick] = useState([])
  const base = x.kandidat.filter((k) => k.lolos1 && !k.abstain && k.grades.length && (ro || !k.dipilih))
  const inR = (v, arr, R) => v == null || R.some(([l, a, b]) => arr.includes(l) && v >= a && v <= b)
  const list = base.filter((k) => f.pend.includes(k.pendidikan) && inR(k.pengalaman, f.peng, PENG) && inR(preScore(k), f.pre, SK) && inR(wawancaraOf(x, k)?.total, f.wwc, SK))
  const sudah = x.kandidat.filter((k) => k.dipilih).length; const total = sudah + pick.length
  const tg = (key, v) => setF({ ...f, [key]: f[key].includes(v) ? f[key].filter((q) => q !== v) : [...f[key], v] })
  const go = () => { act.pilih(job.id, pick); toast(`${pick.length} talent dipilih`); setPick([]); setWarn(false); to(7) }
  const Grp = ({ l, k, ops }) => <fieldset><legend>{l}</legend>
    <div className="sx-fall"><button type="button" className="lnk sm" disabled={f[k].length === ops.length} onClick={() => setF({ ...f, [k]: [...ops] })}>Pilih semua</button><span aria-hidden="true">·</span><button type="button" className="lnk sm" disabled={!f[k].length} onClick={() => setF({ ...f, [k]: [] })}>Hapus semua</button></div>
    {ops.map((o) => <label key={o} className="chk-l"><input type="checkbox" className="chk" checked={f[k].includes(o)} onChange={() => tg(k, o)} />{o}</label>)}</fieldset>
  return (
    <>
      <Counter items={[['Kandidat', base.length], ['Sesuai filter', list.length], ['Dipilih', ro ? x.kandidat.filter((k) => k.dipilih).length : pick.length, 'ok'], ['Kuota', job.kuota]]} />
      <div className="sx-pick">
        <Card title="Filter" className="sx-filter">
          <Grp l="Pendidikan" k="pend" ops={PEND} /><Grp l="Pengalaman" k="peng" ops={PENG.map((p) => p[0])} /><Grp l="Nilai pre-test" k="pre" ops={SK.map((p) => p[0])} /><Grp l="Nilai wawancara" k="wwc" ops={SK.map((p) => p[0])} />
        </Card>
        <div className="sx-cards">{list.map((k) => { const on = ro ? k.dipilih : pick.includes(k.id); const w = wawancaraOf(x, k); return (
          <label key={k.id} className={`sx-card ${on ? 'on' : ''}`}><input type="checkbox" className="chk" checked={on} onChange={() => setPick(on ? pick.filter((q) => q !== k.id) : [...pick, k.id])} />
            <Avatar name={k.name} size={52} /><div><NamaLink job={job} k={k} className="lnk nm2" /><small>{k.pendidikan} · {k.pengalaman} tahun</small><small>Ekspektasi {rp(k.ekspektasi)}</small>
              <div className="sx-chips"><span>Pre-test <b>{preScore(k) ?? '—'}</b></span><span>Wawancara <b>{w?.total ?? '—'}</b></span></div></div></label>) })}
          {!list.length && <p className="muted">Tidak ada kandidat yang cocok dengan filter.</p>}</div>
      </div>
      <Aksi><Btn kind="ghost" disabled={!pick.length} onClick={() => setPick([])}>Batalkan pilihan</Btn><Btn disabled={!pick.length} onClick={() => (total > job.kuota ? setWarn(true) : go())}>Pilih {pick.length || ''} talent</Btn></Aksi>
      <Modal open={warn} title="Melebihi kuota lowongan" onClose={() => setWarn(false)} footer={<><Btn kind="ghost" onClick={() => setWarn(false)}>Cek lagi</Btn><Btn onClick={go}>Ya, rekrut {total} orang</Btn></>}>
        <div className="center"><Sticker name="mikir" size={90} /><p>Lowongan <b>{job.posisi}</b> butuh <b>{job.kuota} orang</b>, tapi kamu akan merekrut <b>{total} orang</b>{sudah ? ` (${sudah} sudah dipilih sebelumnya)` : ''}.</p><p className="muted">Pastikan anggaran dan kebutuhan timnya sudah disetujui sebelum lanjut.</p></div>
      </Modal>{t}
    </>
  )
}

// ===== Tahap 7 · Atur Kontrak =====
function T7({ x, job, to }) {
  const [t, toast] = useToast(); const pil = x.kandidat.filter((k) => k.dipilih)
  const [d, setD] = useState(() => Object.fromEntries(pil.map((k) => [k.id, k.kontrak || { thp: '', mulai: job.kerjaDari || '', akhir: job.kerjaSampai || '' }])))
  const [konf, setKonf] = useState(false); const [hapus, setHapus] = useState(null)
  const rows = pil.map((k) => [k, d[k.id] || { thp: '', mulai: '', akhir: '' }])
  const ok = rows.length && rows.every(([, v]) => Number(v.thp) > 0 && v.mulai && v.akhir && v.akhir > v.mulai)
  const setV = (id, p) => setD({ ...d, [id]: { ...(d[id] || {}), ...p } })
  return (
    <>
      <Counter items={[['Talent terpilih', pil.length, 'ok'], ['Kuota', job.kuota]]} />
      <div className="sx-cards k">{rows.map(([k, v]) => (
        <div key={k.id} className="sx-card on kt"><Avatar name={k.name} size={52} /><div className="grow"><NamaLink job={job} k={k} className="lnk nm2" /><small>{k.pendidikan} · ekspektasi {rp(k.ekspektasi)}</small></div>
          <div className="sx-kt">
            <Field label="Gaji / THP per bulan"><span className="sx-rp"><span>Rp</span><input type="number" min="0" value={v.thp} placeholder="0" onChange={(e) => setV(k.id, { thp: e.target.value })} /></span></Field>
            <Field label="Tanggal masuk"><input type="date" value={v.mulai} onChange={(e) => setV(k.id, { mulai: e.target.value })} /></Field>
            <Field label="Tanggal akhir kontrak" hint={v.akhir && v.mulai && v.akhir <= v.mulai ? 'Harus setelah tanggal masuk' : ''}><input type="date" value={v.akhir} min={v.mulai} onChange={(e) => setV(k.id, { akhir: e.target.value })} /></Field>
          </div>
          <button className="lnk danger sm" onClick={() => setHapus(k)}>Hapus dari daftar</button>
        </div>))}
        {!rows.length && <Card><div className="center"><p>Belum ada talent terpilih.</p></div></Card>}</div>
      <div className="sx-cari"><span className="muted">Butuh kandidat lain?</span><Btn kind="ghost" onClick={() => to(6)}>Pilih dari daftar Tahap 6</Btn><Btn kind="ghost" onClick={() => { act.ulang(job.id); to(1) }}>Cari lagi dari Tahap 1</Btn></div>
      <Aksi><Btn disabled={!ok} onClick={() => setKonf(true)}>Simpan kontrak</Btn></Aksi>
      <Modal open={konf} title="Simpan kontrak?" onClose={() => setKonf(false)} footer={<><Btn kind="ghost" onClick={() => setKonf(false)}>Batal</Btn><Btn onClick={() => { act.kontrak(job.id, Object.fromEntries(rows.map(([k, v]) => [k.id, { ...v, thp: Number(v.thp) }]))); setKonf(false); toast('Kontrak disimpan'); to(8) }}>Ya, simpan</Btn></>}>
        <p>{rows.map(([k]) => k.name).join(', ')} akan terdaftar sebagai <b>pegawai {job.jenis} {job.posisi}</b> dengan gaji dan masa kontrak yang kamu isi.</p>
      </Modal>
      <Modal open={!!hapus} title="Hapus dari Atur Kontrak?" onClose={() => setHapus(null)} footer={<><Btn kind="ghost" onClick={() => setHapus(null)}>Batal</Btn><Btn onClick={() => { act.batalPilih(job.id, hapus.id); const n = { ...d }; delete n[hapus.id]; setD(n); toast(`${hapus.name} kembali ke Tahap 6`); setHapus(null) }}>Ya, hapus</Btn></>}>
        <p><b>{hapus?.name}</b> tidak jadi dikontrak dan kembali ke daftar Pilih Talent (Tahap 6).</p>
      </Modal>{t}
    </>
  )
}

// ===== Tahap 8 · Tutup Lowongan =====
function T8({ x, job, to }) {
  const [konf, setKonf] = useState(false)
  const pil = x.kandidat.filter((k) => k.dipilih && k.kontrak); const lain = x.kandidat.filter((k) => !(k.dipilih && k.kontrak) && k.pretest)
  return (
    <>
      <Card title="Ringkasan sebelum menutup">
        <ul className="sx-sum"><li><b>{pil.length}</b> talent terpilih dengan kontrak{pil.length ? `: ${pil.map((k) => k.name).join(', ')}` : ''}</li><li><b>{lain.length}</b> kandidat lain otomatis masuk Talent Pool</li><li>Lowongan tidak lagi menerima pelamar, riwayatnya tetap bisa dilihat</li></ul>
      </Card>
      <Aksi><Btn kind="ghost" onClick={() => to(7)}>Kembali ke Atur Kontrak</Btn><Btn icon="lock" disabled={!pil.length} onClick={() => setKonf(true)}>Tutup lowongan</Btn></Aksi>
      <Modal open={konf} title="Tutup lowongan ini?" onClose={() => setKonf(false)} footer={<><Btn kind="ghost" onClick={() => setKonf(false)}>Batal</Btn><Btn onClick={() => { act.tutup(job.id); setKonf(false); to(9) }}>Ya, tutup lowongan</Btn></>}>
        <div className="center"><Sticker name="mikir" size={90} /><p>Yakin mau menutup lowongan <b>{job.posisi}</b>? Setelah ditutup, tahap seleksi tidak bisa diubah lagi.</p></div>
      </Modal>
    </>
  )
}

// ===== Tahap 9 · Lowongan Ditutup (riwayat) =====
function T9({ s, x, job, go }) {
  const [t, toast] = useToast(); const [tab, setTab] = useState('Kandidat'); const [lihat, setLihat] = useState(null); const [prof, setProf] = useState(null)
  const pil = x.kandidat.filter((k) => k.dipilih && k.kontrak)
  const funnel = [['Melamar', x.kandidat.length], ['Pre-test & berkas lengkap', x.kandidat.filter((k) => k.pretest && k.lengkap).length], ['Lolos ke wawancara', x.kandidat.filter((k) => k.lolos1).length], ['Diwawancara & dinilai', x.kandidat.filter((k) => k.grades.length).length], ['Terpilih & dikontrak', pil.length]]
  const ak = aktifAspek(x)
  const status = (k) => (k.dipilih && k.kontrak ? ['Terpilih', 'ok'] : !k.pretest || !k.lengkap ? ['Belum lengkap', 'neutral'] : k.abstain ? ['Abstain', 'warn'] : k.grades.length ? ['Diwawancara', 'info'] : k.lolos1 ? ['Lolos pre-test', 'info'] : ['Tidak lolos', 'neutral'])
  return (
    <>
      <div className="sx-closed"><Sticker name="rayakan" size={150} /><div><h3>Selamat! Talent untuk {job.posisi} sudah terpilih.</h3><p>Lowongan ditutup {tglJam(x.closedAt)}. Ingatkan talent terpilih untuk segera melengkapi data diri (KTP, KK, NPWP, BPJS, rekening) supaya proses remunerasi lancar.</p>
        <div className="row-act"><Btn icon="bell" onClick={() => { act.ingatkan(job.id); toast('Pengingat dikirim ke inbox & e-mail talent') }}>Ingatkan talent</Btn><Btn kind="ghost" onClick={() => go('remunerasi')}>Ke Remunerasi</Btn></div>{x.diingatkan && <p className="muted sm">Terakhir diingatkan {tglJam(x.diingatkan)}</p>}</div></div>
      <div className="sx-funnel">{funnel.map(([l, v], i) => <div key={l}><b>{v}</b><span>{l}</span>{i < funnel.length - 1 && <Icon name="arrowRight" size={16} />}</div>)}</div>
      <Tabs tabs={['Kandidat', 'Aspek penilaian', 'Jadwal & link', 'Blast email', 'Riwayat']} value={tab} onChange={setTab} />
      {tab === 'Kandidat' && <Card pad={false}><table className="tbl"><thead><tr><th>Kandidat</th><th>Tahap terakhir</th><th>Pre-test</th><th>Wawancara</th><th>Status</th><th>Kontrak</th></tr></thead><tbody>
        {x.kandidat.map((k) => { const w = wawancaraOf(x, k); const [l, tn] = status(k); const tm = !k.pretest || !k.lengkap ? 1 : k.tahapMax; return <tr key={k.id}><td><NamaLink job={job} k={k} className="lnk" /></td><td>{tm}. {TAHAP[Math.min(tm, 9) - 1][0]}</td><td>{preScore(k) ?? '—'}</td><td>{w ? <button className="lnk" onClick={() => setLihat(k.id)}>{w.total}</button> : '—'}</td><td><Badge t={tn}>{l}</Badge></td><td>{k.kontrak ? `${rp(k.kontrak.thp)} · ${fmtDate(k.kontrak.mulai)} – ${fmtDate(k.kontrak.akhir)}` : k.pretest && !(k.dipilih && k.kontrak) ? <span className="muted sm">Masuk Talent Pool</span> : '—'}</td></tr> })}</tbody></table></Card>}
      {tab === 'Aspek penilaian' && <div className="sx-aspek ro">{ASPEK_GRUP.map(([g, l]) => <Card key={g} title={l}><ul>{ak[g].map((a) => <li key={a.key}>{a.n}</li>)}</ul></Card>)}</div>}
      {tab === 'Jadwal & link' && <Card><p><b>Link meeting:</b> {x.jadwal.link || '—'}</p><p><b>Batas memilih jadwal:</b> {fmtDate(x.jadwal.mulai)} – {fmtDate(x.jadwal.akhir)}</p><p><b>Pewawancara:</b> {x.jadwal.pewawancara.join(', ')}</p>
        <table className="tbl"><thead><tr><th>Tanggal</th><th>Jam</th><th>Kandidat</th></tr></thead><tbody>{x.jadwal.slots.map((z) => <tr key={z.id}><td>{hariOf(z.tgl)}, {fmtDate(z.tgl)}</td><td>{z.jam} WIB</td><td>{x.kandidat.find((k) => k.id === z.cand)?.name || <span className="muted">Kosong</span>}</td></tr>)}</tbody></table></Card>}
      {tab === 'Blast email' && <Card>{x.blast ? <><p className="muted sm">Dikirim {tglJam(x.blast.sentAt)} ke {x.blast.to} kandidat</p><h4>{x.blast.judul}</h4><p>{x.blast.pembuka}</p><p className="muted">{'{Jadwal & link dari Atur Jadwal}'}</p><p>{x.blast.penutup}</p></> : <p className="muted">Tidak ada blast email.</p>}</Card>}
      {tab === 'Riwayat' && <Card><ol className="sx-log">{[...x.log].reverse().map((l, i) => <li key={i}><span className="muted sm">{tglJam(l.at)}</span>{l.isi}</li>)}</ol></Card>}
      {lihat && <Kesimpulan x={x} k={x.kandidat.find((q) => q.id === lihat)} onClose={() => setLihat(null)} />}
      {prof && <Profil k={prof} job={job} onClose={() => setProf(null)} />}{t}
    </>
  )
}

// ---------- Halaman form pewawancara (link dari e-mail): #/nilai/<jobId>/<kandidatId> ----------
export function NilaiPewawancara({ jobId, kid }) {
  const s = useStore(); const x = s.seleksi?.[jobId]; const job = s.jobs.find((j) => j.id === jobId); const k = x?.kandidat.find((q) => q.id === kid)
  const [done, setDone] = useState(false)
  return (
    <div className="sx-public"><div className="sx-public-c">
      <h1>Form penilaian wawancara</h1>
      {!k ? <p>Link tidak valid atau sudah kedaluwarsa.</p> : x.closed ? <p>Lowongan ini sudah ditutup. Terima kasih.</p> : done ? <div className="center"><Sticker name="jempol" size={110} /><p>Terima kasih! Nilai untuk <b>{k.name}</b> sudah terkirim ke tim rekrutmen.</p></div> : <GradeForm x={x} job={job} k={k} onDone={() => setDone(true)} />}
      <p className="muted sm">Prototipe Kirana · data kandidat fiktif</p>
    </div></div>
  )
}
