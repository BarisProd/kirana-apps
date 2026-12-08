// Non-Selection (v1.3.5): unduh template → unggah file (.xlsx/.csv) → verifikasi kelengkapan → simpan ke Data Karyawan.
// Kolom mengikuti template Noona (template_non_selection_20261207.xlsx). Kolom kuning = wajib.
import React, { useState } from 'react'
import { getState, update } from '../services/store.js'
import { buildXlsx } from '../services/xlsx.js'
import { Btn, Card, Badge, Modal, Field, useToast, Avatar, Note, Icon } from '../components/ui.jsx'
import { Sticker } from '../components/Sticker.jsx'
import { fmtDate } from './shared.jsx'

const MY = () => getState().myBranch || 'b1'
const EXP = (i) => [`role_pengalaman_${i}`, `nama_perusahaan_pengalaman_${i}`, `jenis_kontrak_pengalaman_${i}`, `tanggal_masuk_pengalaman_${i}`, `tanggal_keluar_pengalaman_${i}`, `lokasi_kerja_pengalaman_${i}`]
const EDU = (i) => [`nama_institusi_pendidikan_${i}`, `jenjang_pendidikan_${i}`, `jurusan_pendidikan_${i}`, `tanggal_masuk_pendidikan_${i}`, `tanggal_keluar_pendidikan_${i}`, `nilai_pendidikan_${i}`]
const CERT = (i) => [`nama_sertifikat_${i}`, `lembaga_sertifikat_${i}`, `nilai_sertifikat_${i}`, `tahun_sertifikat_${i}`]
export const KOLOM = ['no', 'nama', 'tempat_lahir', 'tanggal_lahir', 'email', 'url_linkedin', 'nomor_hp', 'nama_kontak_darurat', 'hubungan_dengan_kontak_darurat', 'nomor_kontak_darurat', 'jenis_kelamin', 'status_pernikahan', 'alamat_domisili', 'alamat_sesuai_ktp', 'status_ptkp', 'nik_ktp', 'npwp', 'nomor_bpjs', 'nomor_bpjstk', 'nomor_rekening', 'nama_rekening', 'nama_bank', 'nik_perusahaan', 'ruang_lingkup_pekerjaan', 'THP', 'tanggal_awal_kontrak', 'tanggal_akhir_kontrak', 'jumlah_kontrak_dalam_tahun', 'jumlah_kontrak_dalam_bulan',
  ...[1, 2, 3, 4, 5].flatMap(EXP), ...[1, 2, 3].flatMap(EDU), ...[1, 2, 3, 4, 5].flatMap(CERT)]
export const WAJIB = ['nama', 'tempat_lahir', 'tanggal_lahir', 'email', 'nomor_hp', 'jenis_kelamin', 'status_pernikahan', 'alamat_domisili', 'alamat_sesuai_ktp', 'nik_ktp', 'nomor_rekening', 'nama_rekening', 'nama_bank', 'nik_perusahaan', 'ruang_lingkup_pekerjaan', 'THP', 'tanggal_awal_kontrak', 'tanggal_akhir_kontrak', 'jumlah_kontrak_dalam_tahun', 'jumlah_kontrak_dalam_bulan', ...EDU(1)]
const LABEL = (k) => k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())

// Contoh isi template (data FIKTIF). Baris 4 sengaja kurang lengkap untuk contoh verifikasi.
export const CONTOH = [
  { nama: 'Ayu Lestari', tempat_lahir: 'Bandung', tanggal_lahir: '1996-03-14', email: 'ayu.lestari@contoh.id', url_linkedin: 'https://www.linkedin.com/in/ayu-lestari-contoh', nomor_hp: '081234500011', nama_kontak_darurat: 'Rudi Lestari', hubungan_dengan_kontak_darurat: 'Orangtua', nomor_kontak_darurat: '081234500012', jenis_kelamin: 'Perempuan', status_pernikahan: 'Belum Menikah', alamat_domisili: 'Jl. Melati No. 12, Jakarta Selatan', alamat_sesuai_ktp: 'Jl. Dago No. 5, Bandung', status_ptkp: 'TK/0', nik_ktp: '3273000000000001', npwp: '00.000.000.0-000.001', nomor_bpjs: '0000000000001', nomor_bpjstk: '00000000001', nomor_rekening: '1234500001', nama_rekening: 'Ayu Lestari', nama_bank: 'BCA', nik_perusahaan: 'KRN-2026-0101', ruang_lingkup_pekerjaan: 'Admin Support', THP: 6500000, tanggal_awal_kontrak: '2027-01-04', tanggal_akhir_kontrak: '2027-12-31', jumlah_kontrak_dalam_tahun: 1, jumlah_kontrak_dalam_bulan: 12, role_pengalaman_1: 'Staff Administrasi', nama_perusahaan_pengalaman_1: 'PT Contoh Sejahtera', jenis_kontrak_pengalaman_1: 'Kontrak', tanggal_masuk_pengalaman_1: '2020-02-01', tanggal_keluar_pengalaman_1: '2026-10-31', lokasi_kerja_pengalaman_1: 'Jakarta', nama_institusi_pendidikan_1: 'Universitas Contoh Bandung', jenjang_pendidikan_1: 'S1', jurusan_pendidikan_1: 'Manajemen', tanggal_masuk_pendidikan_1: '2014', tanggal_keluar_pendidikan_1: '2018', nilai_pendidikan_1: '3.45', nama_sertifikat_1: 'TOEFL ITP', lembaga_sertifikat_1: 'Lembaga Bahasa Contoh', nilai_sertifikat_1: '540', tahun_sertifikat_1: '2022' },
  { nama: 'Bayu Saputra', tempat_lahir: 'Semarang', tanggal_lahir: '1993-11-02', email: 'bayu.saputra@contoh.id', nomor_hp: '081234500021', nama_kontak_darurat: 'Sinta Saputra', hubungan_dengan_kontak_darurat: 'Suami/Istri', nomor_kontak_darurat: '081234500022', jenis_kelamin: 'Laki-laki', status_pernikahan: 'Menikah', alamat_domisili: 'Jl. Kenari No. 3, Bekasi', alamat_sesuai_ktp: 'Jl. Pemuda No. 10, Semarang', status_ptkp: 'K/1', nik_ktp: '3374000000000002', npwp: '00.000.000.0-000.002', nomor_bpjs: '0000000000002', nomor_bpjstk: '00000000002', nomor_rekening: '1234500002', nama_rekening: 'Bayu Saputra', nama_bank: 'Mandiri', nik_perusahaan: 'KRN-2026-0102', ruang_lingkup_pekerjaan: 'IT Support', THP: 7500000, tanggal_awal_kontrak: '2027-01-04', tanggal_akhir_kontrak: '2028-01-03', jumlah_kontrak_dalam_tahun: 1, jumlah_kontrak_dalam_bulan: 12, role_pengalaman_1: 'IT Support', nama_perusahaan_pengalaman_1: 'CV Data Contoh', jenis_kontrak_pengalaman_1: 'Kontrak', tanggal_masuk_pengalaman_1: '2018-05-01', tanggal_keluar_pengalaman_1: '2026-09-30', lokasi_kerja_pengalaman_1: 'Semarang', nama_institusi_pendidikan_1: 'Politeknik Contoh Semarang', jenjang_pendidikan_1: 'D3', jurusan_pendidikan_1: 'Teknik Komputer', tanggal_masuk_pendidikan_1: '2011', tanggal_keluar_pendidikan_1: '2014', nilai_pendidikan_1: '3.30' },
  { nama: 'Citra Maharani', tempat_lahir: 'Surabaya', tanggal_lahir: '1999-07-21', email: 'citra.maharani@contoh.id', nomor_hp: '081234500031', nama_kontak_darurat: 'Dewi Maharani', hubungan_dengan_kontak_darurat: 'Saudara Kandung', nomor_kontak_darurat: '081234500032', jenis_kelamin: 'Perempuan', status_pernikahan: 'Belum Menikah', alamat_domisili: 'Jl. Mawar No. 8, Depok', alamat_sesuai_ktp: 'Jl. Darmo No. 21, Surabaya', status_ptkp: 'TK/0', nik_ktp: '3578000000000003', nomor_rekening: '1234500003', nama_rekening: 'Citra Maharani', nama_bank: 'BNI', nik_perusahaan: 'KRN-2026-0103', ruang_lingkup_pekerjaan: 'Customer Service', THP: 5500000, tanggal_awal_kontrak: '2027-01-04', tanggal_akhir_kontrak: '2027-07-03', jumlah_kontrak_dalam_tahun: 0, jumlah_kontrak_dalam_bulan: 6, nama_institusi_pendidikan_1: 'Universitas Contoh Surabaya', jenjang_pendidikan_1: 'S1', jurusan_pendidikan_1: 'Ilmu Komunikasi', tanggal_masuk_pendidikan_1: '2017', tanggal_keluar_pendidikan_1: '2021', nilai_pendidikan_1: '3.62' },
  { nama: 'Dani Pratama', tempat_lahir: 'Bogor', tanggal_lahir: '2000-01-09', email: 'dani.pratama@contoh.id', nomor_hp: '081234500041', jenis_kelamin: 'Laki-laki', status_pernikahan: 'Belum Menikah', alamat_domisili: 'Jl. Pajajaran No. 2, Bogor', ruang_lingkup_pekerjaan: 'Kurir Internal', THP: 4800000, tanggal_awal_kontrak: '2027-01-04', tanggal_akhir_kontrak: '2027-12-31', nama_institusi_pendidikan_1: 'SMK Contoh Bogor', jenjang_pendidikan_1: 'SMA/SMK', jurusan_pendidikan_1: 'Teknik Kendaraan Ringan', tanggal_masuk_pendidikan_1: '2015', tanggal_keluar_pendidikan_1: '2018' },
]
const BANK = [['014', 'BCA'], ['008', 'Mandiri'], ['009', 'BNI'], ['002', 'BRI'], ['451', 'BSI'], ['022', 'CIMB Niaga'], ['013', 'Permata'], ['011', 'Danamon'], ['200', 'BTN'], ['016', 'Maybank Indonesia']]

export function templateBlob() {
  const head = KOLOM.map((k) => ({ v: k, bold: true, fill: WAJIB.includes(k) ? 'FFF2AC' : 'E8EEEC', border: true }))
  const rows = CONTOH.map((r, i) => KOLOM.map((k) => (k === 'no' ? i + 1 : r[k] ?? '')))
  const contohGuide = { nama: 'Nama sesuai KTP', tanggal_lahir: 'YYYY-MM-DD', jenis_kelamin: 'Laki-laki / Perempuan', status_pernikahan: 'Belum Menikah / Menikah', hubungan_dengan_kontak_darurat: 'Suami/Istri, Orangtua, Saudara Kandung, Teman, Tetangga', status_ptkp: 'TK/0, K/0, K/1, …', nama_bank: 'Lihat sheet Referensi Bank', THP: 'Angka tanpa titik, contoh 6500000', tanggal_awal_kontrak: 'YYYY-MM-DD', tanggal_akhir_kontrak: 'YYYY-MM-DD', jenis_kontrak_pengalaman_1: 'Kontrak / Freelance / Magang / Probation', jenjang_pendidikan_1: 'SMA/SMK, D3, S1, S2, S3' }
  return buildXlsx([
    { name: 'Sheet1', rows: [head, ...rows], widths: KOLOM.map((k) => (k === 'no' ? 5 : Math.max(14, Math.min(34, k.length + 4)))), freeze: 1 },
    { name: 'Guide', rows: [head, KOLOM.map((k) => (k === 'no' ? '' : { v: contohGuide[k] || (WAJIB.includes(k) ? 'Wajib diisi' : 'Opsional'), wrap: true })), [], [{ v: 'Kolom berwarna kuning = wajib diisi. Baris 2–5 di Sheet1 adalah CONTOH fiktif: hapus sebelum mengisi data asli.', bold: true }]], widths: KOLOM.map(() => 22) },
    { name: 'Referensi Bank', rows: [[{ v: 'Kode Bank', bold: true }, { v: 'Nama Bank', bold: true }], ...BANK], widths: [12, 26] },
  ])
}

// ---------- Baca .xlsx (sheet pertama) / .csv di browser ----------
async function inflateRaw(u8) { const ds = new DecompressionStream('deflate-raw'); const w = ds.writable.getWriter(); w.write(u8); w.close(); return new Uint8Array(await new Response(ds.readable).arrayBuffer()) }
async function unzip(buf) {
  const u8 = new Uint8Array(buf); const dv = new DataView(buf); let i = u8.length - 22
  while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--
  if (i < 0) throw new Error('Bukan file .xlsx')
  let p = dv.getUint32(i + 16, true); const n = dv.getUint16(i + 10, true); const dec = new TextDecoder(); const out = {}
  for (let k = 0; k < n; k++) {
    const method = dv.getUint16(p + 10, true); const csize = dv.getUint32(p + 20, true); const nl = dv.getUint16(p + 28, true); const el = dv.getUint16(p + 30, true); const cl = dv.getUint16(p + 32, true); const lo = dv.getUint32(p + 42, true)
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nl))
    if (/^xl\/(sharedStrings|worksheets\/sheet1|workbook)\.xml$/.test(name)) { const start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true); const raw = u8.subarray(start, start + csize); out[name] = dec.decode(method === 8 ? await inflateRaw(raw) : raw) }
    p += 46 + nl + el + cl
  }
  return out
}
const unesc = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
const colIdx = (ref) => { const m = ref.match(/^[A-Z]+/)[0]; let n = 0; for (const c of m) n = n * 26 + (c.charCodeAt(0) - 64); return n - 1 }
async function readXlsx(file) {
  const f = await unzip(await file.arrayBuffer()); const xml = f['xl/worksheets/sheet1.xml']; if (!xml) throw new Error('Sheet pertama tidak ditemukan')
  const ss = [...(f['xl/sharedStrings.xml'] || '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => unesc([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join('')))
  return [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map((r) => { const row = []; for (const c of r[1].matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) { const t = (c[2].match(/t="(\w+)"/) || [])[1]; const body = c[3] || ''; let v = ''
    if (t === 's') v = ss[Number((body.match(/<v>([\s\S]*?)<\/v>/) || [])[1])] ?? ''; else if (t === 'inlineStr') v = unesc([...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join('')); else v = unesc((body.match(/<v>([\s\S]*?)<\/v>/) || [])[1] || '')
    row[colIdx(c[1])] = v } return row })
}
function readCsv(text) { const sep = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ','; return text.split(/\r?\n/).filter((l) => l.trim()).map((l) => { const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = '' } else cur += ch } out.push(cur); return out }) }
const excelDate = (v) => (/^\d{5}(\.\d+)?$/.test(String(v)) ? new Date(Date.UTC(1899, 11, 30) + Math.round(Number(v)) * 864e5).toISOString().slice(0, 10) : String(v || '').trim())
async function parseFile(file) {
  const rows = /\.xlsx$/i.test(file.name) ? await readXlsx(file) : readCsv(await file.text())
  const head = (rows[0] || []).map((h) => String(h || '').trim())
  if (!head.includes('nama') || !head.includes('email')) throw new Error('Kolom tidak sesuai template. Pakai file Template Dokumen.')
  return rows.slice(1).filter((r) => r && r.some((c) => String(c ?? '').trim())).map((r, i) => {
    const o = { _id: 'ns' + Date.now().toString(36) + i }; head.forEach((h, j) => { if (h) o[h] = /tanggal_(lahir|awal|akhir)/.test(h) ? excelDate(r[j]) : String(r[j] ?? '').trim() })
    o._kurang = WAJIB.filter((k) => !String(o[k] ?? '').trim()); return o
  })
}

// ---------- Tampilan ----------
const STEP = [['Unggah data', 'Daftarkan data kandidat/karyawan lewat template, bisa ditambah pre-test bila perlu.', 'upload'], ['Verifikasi data', 'Cek kelengkapan data yang sudah diunggah, ingatkan yang belum lengkap.', 'checkCircle'], ['Simpan', 'Data lengkap disimpan ke menu Data Karyawan.', 'user']]
export function NonSelection() {
  const [t, toast] = useToast(); const [step, setStep] = useState(1); const [file, setFile] = useState(null); const [rows, setRows] = useState([]); const [err, setErr] = useState('')
  const [pt, setPt] = useState(false); const [pick, setPick] = useState([]); const [detail, setDetail] = useState(null); const [done, setDone] = useState(0); const [drag, setDrag] = useState(false)
  const unduh = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(templateBlob()); a.download = 'template_non_selection_contoh.xlsx'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Template + contoh isi diunduh') }
  const ambil = async (f) => { if (!f) return; setErr(''); try { const r = await parseFile(f); if (!r.length) throw new Error('File kosong, belum ada baris data.'); setRows(r); setFile(f.name); toast(`${r.length} baris terbaca`) } catch (e) { setErr(e.message || 'File tidak bisa dibaca'); setFile(null); setRows([]) } }
  const kurang = rows.filter((r) => r._kurang.length); const lengkap = rows.filter((r) => !r._kurang.length)
  const simpan = () => { const b = MY(); update((s) => { lengkap.forEach((r) => s.employees.push({ id: 'e' + r._id, name: r.nama, branch: b, role: r.ruang_lingkup_pekerjaan, level: 'Junior', type: 'Kontrak', skema: 'Normal', thp: Number(r.THP) || 0, start: r.tanggal_awal_kontrak, end: r.tanggal_akhir_kontrak, jalur: 'Non-Selection', doc: 'None', shift: 'Shift 1', divisi: '—', bank: r.nama_bank, rekening: r.nomor_rekening, pemegang: r.nama_rekening, bankOk: false, bankStatus: 'Belum disinkronisasi', status: 'Aktif', email: r.email, nikPerusahaan: r.nik_perusahaan })) }); setDone(lengkap.length); setStep(3) }
  const reset = () => { setStep(1); setFile(null); setRows([]); setPick([]); setDone(0) }
  return (
    <div className="ns">
      <ol className="sx-steps three">{STEP.map(([n], i) => <li key={n} className={`${i + 1 === step ? 'on' : ''} ${i + 1 < step ? 'done' : ''}`}><button type="button" disabled><span className="n">{i + 1 < step ? <Icon name="check" size={13} /> : i + 1}</span><span className="l">{n}</span></button></li>)}</ol>
      {step === 1 && <>
        <div className="ns-two">
          <label className={`ns-drop ${file ? 'ok' : ''} ${drag ? 'drag' : ''}`} onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); ambil(e.dataTransfer.files[0]) }}>
            <input type="file" accept=".xlsx,.csv" onChange={(e) => ambil(e.target.files[0])} aria-label="Unggah dokumen" />
            <Icon name={file ? 'checkCircle' : 'upload'} size={40} /><b>{file ? 'Dokumen sudah diunggah' : 'Unggah dokumen'}</b><small>{file ? `${file} · ${rows.length} baris · klik untuk ganti` : 'Tarik file ke sini atau klik · format .xlsx atau .csv'}</small></label>
          <button type="button" className="ns-tpl" onClick={unduh}><Icon name="download" size={40} /><b>Template dokumen</b><small>Klik untuk mengunduh (.xlsx, sudah ada 4 contoh isi)</small></button>
        </div>
        {err && <div className="err" role="alert"><Icon name="x" size={16} /><div><b>File belum bisa dipakai</b><p>{err}</p></div></div>}
        <Note>Kolom kuning di template wajib diisi. Hapus baris contoh sebelum mengisi data asli. Karyawan migrasi tetap wajib punya kontrak bertanda tangan (unggah lewat Existing Contract di Send Document).</Note>
        <div className="sx-aksi"><Btn kind="ghost" disabled={!file} onClick={() => setPt(true)}>Lanjut dengan pre-test</Btn><Btn disabled={!file} onClick={() => setStep(2)}>Lanjut tanpa pre-test</Btn></div>
      </>}
      {step === 2 && <>
        <div className="ns-cols">
          <Card title={`Data belum lengkap · ${kurang.length} orang`} action={<span className="muted sm">{pick.length} dipilih</span>}>
            <div className="ns-list">{kurang.map((r) => <div key={r._id} className="ns-it"><input type="checkbox" className="chk" checked={pick.includes(r._id)} onChange={() => setPick(pick.includes(r._id) ? pick.filter((q) => q !== r._id) : [...pick, r._id])} aria-label={`Pilih ${r.nama}`} /><Avatar name={r.nama || '?'} size={36} /><button className="lnk grow" onClick={() => setDetail(r)}>{r.nama || '(tanpa nama)'}</button><Badge t="warn">{r._kurang.length} kolom kosong</Badge></div>)}
              {!kurang.length && <p className="muted">Semua data sudah lengkap.</p>}</div>
            <div className="row-act"><Btn kind="ghost" disabled={!kurang.length} onClick={() => setPick(pick.length === kurang.length ? [] : kurang.map((r) => r._id))}>{pick.length === kurang.length && kurang.length ? 'Batal pilih semua' : 'Pilih semua'}</Btn><Btn kind="ghost" disabled={!pick.length} onClick={() => { setRows(rows.filter((r) => !pick.includes(r._id))); toast(`${pick.length} data dihapus`); setPick([]) }}>Hapus</Btn><Btn kind="ghost" icon="mail" disabled={!pick.length} onClick={() => { toast(`Pengingat lengkapi data dikirim ke ${pick.length} e-mail`); setPick([]) }}>Ingatkan</Btn></div>
          </Card>
          <Card title={`Data lengkap · ${lengkap.length} orang`}>
            <div className="ns-list">{lengkap.map((r) => <div key={r._id} className="ns-it"><Avatar name={r.nama} size={36} /><button className="lnk grow" onClick={() => setDetail(r)}>{r.nama}</button><span className="muted sm">{r.ruang_lingkup_pekerjaan}</span><Icon name="checkCircle" size={18} /></div>)}{!lengkap.length && <p className="muted">Belum ada data yang lengkap.</p>}</div>
          </Card>
        </div>
        <div className="sx-aksi"><Btn kind="ghost" onClick={reset}>Unggah ulang</Btn><Btn disabled={!lengkap.length} onClick={simpan}>Simpan {lengkap.length} data lengkap</Btn></div>
      </>}
      {step === 3 && <Card><div className="center ns-done"><Sticker name="jempol" size={130} /><h3>Data karyawan sudah tersimpan</h3><p>{done} orang masuk ke menu Data Karyawan dengan jalur Non-Selection.{kurang.length ? ` ${kurang.length} data yang belum lengkap tidak ikut disimpan.` : ''}</p><Btn onClick={reset}>Selesai</Btn></div></Card>}
      <PreTest open={pt} rows={rows} onClose={() => setPt(false)} onSend={() => { setPt(false); toast('Undangan pre-test terkirim'); setStep(2) }} />
      {detail && <Modal open wide title={`Data · ${detail.nama || '(tanpa nama)'}`} onClose={() => setDetail(null)} footer={<Btn onClick={() => setDetail(null)}>Tutup</Btn>}>
        {detail._kurang.length > 0 && <div className="err"><Icon name="x" size={16} /><div><b>Kolom wajib yang masih kosong</b><p>{detail._kurang.map(LABEL).join(', ')}</p></div></div>}
        <dl className="pf-g">{KOLOM.filter((k) => k !== 'no' && String(detail[k] ?? '').trim()).map((k) => <div key={k} className="pf-r"><dt>{LABEL(k)}</dt><dd>{/tanggal/.test(k) && /^\d{4}-\d\d-\d\d$/.test(detail[k]) ? fmtDate(detail[k]) : k === 'THP' ? 'Rp ' + Number(detail[k]).toLocaleString('id-ID') : detail[k]}</dd></div>)}</dl>
      </Modal>}
      {t}
    </div>
  )
}

function PreTest({ open, rows, onClose, onSend }) {
  const [f, setF] = useState({ judul: 'Pre-test karyawan baru', isi: '', file: '', tgl: '' })
  if (!open) return null
  const ok = f.judul.trim() && f.isi.trim() && f.tgl
  return (
    <Modal open title="Undangan pre-test" onClose={onClose} footer={<><Btn kind="ghost" onClick={onClose}>Batal</Btn><Btn icon="send" disabled={!ok} onClick={onSend}>Kirim</Btn></>}>
      <Field label="Kepada"><div className="sx-mails">{rows.slice(0, 6).map((r) => <span key={r._id} className="chip">{r.email || r.nama}</span>)}{rows.length > 6 && <span className="chip">+{rows.length - 6} lainnya</span>}</div></Field>
      <Field label="Judul"><input value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} /></Field>
      <Field label="Isi pesan"><textarea rows={4} value={f.isi} placeholder="Contoh: Sebagai formalitas, mohon kerjakan pre-test Wawancara Mandiri berikut…" onChange={(e) => setF({ ...f, isi: e.target.value })} /></Field>
      <Field label="Lampiran (opsional)"><input type="file" onChange={(e) => setF({ ...f, file: e.target.files[0]?.name || '' })} /></Field>
      <Field label="Batas pengerjaan"><input type="datetime-local" value={f.tgl} onChange={(e) => setF({ ...f, tgl: e.target.value })} /></Field>
    </Modal>
  )
}
