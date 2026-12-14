// Data & aturan Seleksi Kandidat 9 tahap (v1.3.5, 7 Des 2026 — permintaan Noona).
// Disimpan di state.seleksi[jobId]. Semua kandidat di sini FIKTIF (nama, kontak, jawaban dibuat otomatis).
import { getState, update, subscribe } from '../services/store.js'

export const TAHAP = [
  ['Nilai Pre-test & Administrasi', 'Nilai pre-test kandidat yang sudah lengkap berkasnya, lalu pilih yang lanjut.', 'test'],
  ['Atur Penilaian', 'Pilih aspek yang dinilai pewawancara: Technical, Self Competence, Culture Activation.', 'settings'],
  ['Atur Jadwal', 'Siapkan slot tanggal & jam, link meeting, batas waktu pilih, dan e-mail pewawancara.', 'calendar'],
  ['Blast Email', 'Kirim undangan pilih jadwal ke kandidat. Jadwal mengikuti Atur Jadwal otomatis.', 'mail'],
  ['Nilai Wawancara', 'Lihat rata-rata nilai dari pewawancara dan tandai kandidat yang abstain.', 'star'],
  ['Pilih Talent', 'Saring berdasarkan pendidikan, pengalaman, nilai pre-test, dan nilai wawancara.', 'users'],
  ['Atur Kontrak', 'Isi THP, tanggal masuk, dan tanggal akhir kontrak untuk talent terpilih.', 'doc'],
  ['Tutup Lowongan', 'Konfirmasi penutupan lowongan.', 'lock'],
  ['Lowongan Ditutup', 'Riwayat lengkap proses seleksi lowongan ini.', 'checkCircle'],
]
export const TAHAP_TONE = ['#1f8a5b', '#2f62c9', '#c2417a', '#a8660d', '#b08900', '#2b8a9e', '#6b3fa0', '#c0452a', '#4b5553']

const ten = (names) => Array.from({ length: 10 }, (_, i) => ({ n: names[i] || '', on: !!names[i] }))
export const ASPEK_DEFAULT = () => ({
  tech: ten(['Technical/Professional Knowledge', 'Work Experience', 'English Language Ability']),
  self: ten(['Agile', 'Disruptive', 'Analytical & Problem Solving', 'Communication & Interpersonal Skills']),
  culture: ten(['Amanah', 'Kompeten', 'Harmonis', 'Loyal', 'Adaptif', 'Kolaboratif']),
})
export const ASPEK_GRUP = [['tech', 'Technical Competence'], ['self', 'Self Competence'], ['culture', 'Culture Activation']]
export const NILAI_OPS = [[1, 'Sangat kurang'], [2, 'Kurang'], [3, 'Cukup'], [4, 'Baik'], [5, 'Sangat baik']]

// ---------- Modul pre-test (mengikuti referensi: Wawancara Mandiri, TPA, Essay, Excel) ----------
export const MODUL = [
  { id: 'wm', nama: 'Wawancara Mandiri', tipe: 'video', soal: ['Deskripsikan dirimu secara singkat.', 'Apa kelebihan dan kekuranganmu?', 'Pencapaian paling berarti untukmu? Kenapa penting?', 'Kegagalan yang paling membekas? Apa pelajarannya?'] },
  { id: 'tpa', nama: 'Tes Potensi Akademik', tipe: 'pg', jumlah: 30 },
  { id: 'es', nama: 'Pandangan Terhadap Isu Kerja', tipe: 'essay', soal: ['Bagaimana kamu menyikapi target yang berubah di tengah jalan?', 'Ceritakan cara kamu menyelesaikan beda pendapat dengan rekan kerja.', 'Apa arti kerja sama tim yang sehat menurutmu?'] },
  { id: 'xl', nama: 'Tes Excel', tipe: 'file', soal: ['Buat rekap penjualan per bulan memakai SUMIFS dari sheet Data.', 'Buat tabel pivot jumlah transaksi per kota.', 'Beri format bersyarat untuk nilai di bawah target.'] },
]

// ---------- Generator kandidat fiktif (deterministik) ----------
const NAMA = ['Annisa Nur Hafiza', 'Kevin Maulidian', 'Gavin Novaldi', 'Sara Dwi Mashira', 'Andika Hassan', 'Aprilia M. Nuri', 'Budiman Agung', 'Rachelia Ananda', 'Rory Ezekiel', 'M. Evan Santonio', 'Kinanti Ashabuannar', 'Andrea Murjanatiawan', 'Dimas Prakoso', 'Laras Ayuningtyas', 'Fajar Hidayatullah', 'Nadia Paramitha', 'Raka Wiratama', 'Citra Kirana Putri', 'Yusuf Maulana', 'Intan Permatasari']
const KOTA = ['Jakarta Selatan', 'Depok', 'Bekasi', 'Tangerang Selatan', 'Bogor', 'Jakarta Timur', 'Bandung', 'Surabaya']
const KAMPUS = ['Universitas Indonesia', 'Universitas Gadjah Mada', 'Institut Teknologi Bandung', 'Universitas Brawijaya', 'Universitas Padjadjaran', 'Politeknik Negeri Jakarta', 'Universitas Airlangga', 'SMK Negeri 1 Depok']
const JURUSAN = ['Komunikasi', 'Manajemen', 'Teknik Informatika', 'Sistem Informasi', 'Akuntansi', 'Psikologi', 'Desain Komunikasi Visual', 'Ilmu Administrasi']
const ESSAY = ['Saya akan memecah target baru menjadi langkah mingguan, lalu berdiskusi dengan atasan soal prioritas yang bisa digeser. Perubahan target biasanya muncul karena kondisi pasar, jadi saya fokus pada apa yang masih bisa saya kendalikan.', 'Saya mulai dengan mendengarkan alasan rekan sampai selesai, lalu mencari data yang bisa jadi pegangan bersama. Kalau masih buntu, kami bawa ke lead dengan dua opsi yang sudah dibandingkan.', 'Tim yang sehat itu saling terbuka soal beban kerja, berani minta tolong, dan merayakan hasil bersama. Kesalahan dibahas untuk diperbaiki, bukan untuk mencari siapa yang salah.']
const rnd = (seed) => { let x = seed % 2147483647; if (x <= 0) x += 2147483646; return () => (x = (x * 16807) % 2147483647) / 2147483647 }
const slug = (n) => n.toLowerCase().replace(/[^a-z ]/g, '').trim().split(' ').slice(0, 2).join('.')
const pad = (n) => String(n).padStart(2, '0')
export const PEND = ['SMA/SMK', 'D3', 'S1', 'S2']

function makeKandidat(job, n, seed, extra = []) {
  const r = rnd(seed)
  const list = []
  for (let i = 0; i < n; i++) {
    const name = NAMA[(i + seed) % NAMA.length]
    const pend = PEND[Math.min(3, Math.floor(r() * 4.2))]
    const peng = Math.floor(r() * 8)
    const done = i < n - 3 // 3 terakhir belum selesai pre-test / berkas
    const lengkap = done && i !== n - 4
    const tpaBenar = 18 + Math.floor(r() * 12)
    list.push({
      id: `${job.id}k${i + 1}`, name, email: `${slug(name)}@contoh.id`, hp: `0812${pad(10 + i)}${pad(40 + i)}${pad(70 + i)}`, kelamin: i % 2 ? 'Laki-laki' : 'Perempuan',
      tempat: KOTA[i % KOTA.length].split(' ')[0], lahir: `${1994 + (i % 8)}-${pad(1 + (i % 12))}-${pad(5 + i)}`, nikah: i % 3 ? 'Belum Menikah' : 'Menikah', domisili: `Jl. Melati No. ${10 + i}, ${KOTA[i % KOTA.length]}`, ktpAlamat: `Jl. Kenanga No. ${20 + i}, ${KOTA[(i + 3) % KOTA.length]}`,
      linkedin: `https://www.linkedin.com/in/${slug(name).replace('.', '-')}-contoh`, darurat: { nama: 'Keluarga ' + name.split(' ')[0], hub: 'Orangtua', hp: `0813${pad(20 + i)}55${pad(i)}` },
      pendidikan: pend, kampus: KAMPUS[(i + seed) % KAMPUS.length], jurusan: JURUSAN[(i * 3 + seed) % JURUSAN.length], ipk: (3 + r() * 0.9).toFixed(2),
      pengalaman: peng, posisiLalu: peng ? job.posisi : 'Fresh graduate', perusahaan: peng ? ['PT Nusa Kreasi', 'PT Sinar Data', 'CV Mitra Usaha', 'PT Arunika Digital'][i % 4] : '—',
      sertifikat: i % 2 ? 'TOEFL ITP · 550' : '—', ekspektasi: 5000000 + Math.round(r() * 12) * 500000,
      dilamar: `2026-11-${pad(5 + (i % 20))} ${pad(8 + (i % 9))}:${pad((i * 7) % 60)}`, psikotes: ['DISC - Influence', 'DISC - Steadiness', 'DISC - Dominance', 'DISC - Compliance'][i % 4],
      dokumen: { cv: lengkap || i % 2 === 0, foto: lengkap, ktp: lengkap, kk: lengkap && i % 3 !== 0, npwp: i % 2 === 0, bpjs: i % 4 === 0 },
      pretest: done, lengkap,
      // jawaban pre-test; nilai diisi Branch (kecuali pilihan ganda: otomatis)
      jawab: { wm: MODUL[0].soal.map((_, q) => `Jawaban ${q + 1}_${name.split(' ')[0]}.mp4`), tpa: { benar: tpaBenar, total: 30 }, es: ESSAY, xl: MODUL[3].soal.map((_, q) => `TesExcel_${name.split(' ')[0]}_${q + 1}.xlsx`) },
      durasi: { wm: `00:${pad(18 + (i % 20))}:${pad((i * 13) % 60)}`, tpa: `00:${pad(9 + (i % 9))}:${pad((i * 7) % 60)}`, es: `00:${pad(20 + (i % 15))}:${pad((i * 5) % 60)}`, xl: `00:${pad(12 + (i % 12))}:${pad((i * 11) % 60)}` },
      nilai: {}, lolos1: false, slot: null, abstain: false, grades: [], dipilih: false, kontrak: null, tahapMax: 1, ...(extra[i] || {}),
    })
  }
  return list
}
export const tpaScore = (k) => Math.round((k.jawab.tpa.benar / k.jawab.tpa.total) * 100)
const avg = (a) => { const v = a.filter((x) => x !== '' && x != null && !Number.isNaN(Number(x))).map(Number); return v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : null }
// Nilai per modul (0–100). Pilihan ganda otomatis; lainnya rata-rata nilai per soal dari Branch.
export const modulScore = (k, m) => (m.tipe === 'pg' ? tpaScore(k) : avg(k.nilai[m.id] || []))
export const preScore = (k) => { const v = MODUL.map((m) => modulScore(k, m)); return v.some((x) => x == null) ? null : avg(v) }
export const dinilai = (k) => preScore(k) != null

// Nilai wawancara: tiap penilai mengisi 1–5 per aspek aktif → 0–100 per grup, plus nilai kualitatif 1–100
export const aktifAspek = (sel) => Object.fromEntries(ASPEK_GRUP.map(([g]) => [g, sel.aspek[g].map((a, i) => ({ ...a, key: `${g}${i}` })).filter((a) => a.on && a.n.trim())]))
export function gradeOf(sel, g) {
  const ak = aktifAspek(sel); const grp = {}
  ASPEK_GRUP.forEach(([k]) => { grp[k] = avg(ak[k].map((a) => (g.nilai[a.key] ? g.nilai[a.key] * 20 : null))) })
  const quant = avg(Object.values(grp)); const total = avg([quant, g.kual])
  return { grp, quant, kual: g.kual, total }
}
export function wawancaraOf(sel, k) {
  if (!k.grades.length) return null
  const per = k.grades.map((g) => gradeOf(sel, g))
  const grp = Object.fromEntries(ASPEK_GRUP.map(([g]) => [g, avg(per.map((p) => p.grp[g]))]))
  return { n: k.grades.length, grp, quant: avg(per.map((p) => p.quant)), kual: avg(per.map((p) => p.kual)), total: avg(per.map((p) => p.total)), notes: k.grades.map((g) => g.notes).filter(Boolean) }
}


// Menutup lowongan: talent terpilih jadi calon karyawan (untuk Remunerasi New Hiring), kandidat lain yang sudah ikut pre-test masuk Talent Pool
function tutupLowongan(s, x, job, silent) {
  x.closed = true; x.stage = 9; job.status = 'Closed'
  const pilih = x.kandidat.filter((k) => k.dipilih && k.kontrak)
  pilih.forEach((k) => { k.tahapMax = 9
    if (!s.employees.some((e) => e.seleksi === k.id)) s.employees.push({ id: 'e' + k.id, seleksi: k.id, name: k.name, branch: job.branch, role: job.posisi, level: job.tingkat, type: job.jenis, skema: 'Normal', thp: Number(k.kontrak.thp), start: k.kontrak.mulai, end: k.kontrak.akhir, jalur: 'Selection', doc: 'None', shift: 'Shift 1', divisi: '—', bank: '—', bankOk: false, bankStatus: 'Belum diisi talent', status: 'Calon' }) })
  let masukPool = 0
  x.kandidat.filter((k) => !(k.dipilih && k.kontrak) && k.pretest).forEach((k) => { if (!s.pool.some((p) => p.seleksi === k.id || (k.pool && p.id === k.pool))) { masukPool++; s.pool.push({ id: 'p' + k.id, seleksi: k.id, name: k.name, kelamin: k.kelamin, pendidikan: k.pendidikan, pengalaman: k.pengalaman <= 2 ? '0–2 tahun' : k.pengalaman <= 4 ? '2–4 tahun' : k.pengalaman <= 6 ? '4–6 tahun' : '>6 tahun', spesialisasi: job.spesialisasi || job.posisi, skor: preScore(k), status: 'Active Pool', mitra: '—', ekspektasi: k.ekspektasi }) } })
  if (!silent) x.log.push({ at: x.closedAt, isi: `Lowongan ditutup · ${pilih.length} talent terpilih, ${masukPool} kandidat lain masuk Talent Pool` })
}

// ---------- Seed per lowongan Branch (dipanggil sekali saat modul dimuat) ----------
const PEWAWANCARA = ['annisa.rahma@contoh.id', 'kevin.pratama@contoh.id']
const fillNilai = (k, r) => { MODUL.forEach((m) => { if (m.tipe !== 'pg') k.nilai[m.id] = (m.soal || []).map(() => 60 + Math.round(r() * 38)) }) }
const fakeGrade = (sel, r, nama, email) => {
  const nilai = {}; ASPEK_GRUP.forEach(([g]) => sel.aspek[g].forEach((a, i) => { if (a.on) nilai[`${g}${i}`] = 3 + Math.round(r() * 2) }))
  return { id: 'g' + Math.round(r() * 1e9), nama, email, nilai, kual: 65 + Math.round(r() * 30), notes: ['Komunikasi jelas dan runtut. Perlu pendalaman di studi kasus.', 'Pengalaman relevan, antusias dengan budaya tim.', 'Analisis bagus, jawaban kadang terlalu singkat.'][Math.floor(r() * 3)], at: '2026-12-02 11:00' }
}
// Lowongan contoh PT. Metranet Jakarta HQ supaya setiap tahap 1–9 punya contoh (FIKTIF)
const DEMO_JOBS = [
  ['jd2', 'Content Writer', 'Kontrak', 'Staf (Non Manajemen & Non Supervisor)', 2, 'Digital Marketing', '2026-11-02'],
  ['jd3', 'Finance Staff', 'Kontrak', 'Staf (Non Manajemen & Non Supervisor)', 1, 'Admin Support', '2026-10-30'],
  ['jd4', 'Customer Service', 'Kontrak', 'Staf (Non Manajemen & Non Supervisor)', 3, 'Admin Support', '2026-10-25'],
  ['jd6', 'Graphic Designer', 'Kontrak', 'Staf (Non Manajemen & Non Supervisor)', 2, 'UI/UX Designer', '2026-10-18'],
  ['jd7', 'IT Support', 'Kontrak', 'Staf (Non Manajemen & Non Supervisor)', 2, 'Backend Developer', '2026-10-12'],
  ['jd8', 'Sales Executive', 'Kontrak', 'Staf (Non Manajemen & Non Supervisor)', 2, 'Digital Marketing', '2026-10-05'],
]
export function ensureDemoJobs(s) {
  DEMO_JOBS.forEach(([id, posisi, jenis, tingkat, kuota, spesialisasi, posted]) => { if (!s.jobs.some((j) => j.id === id)) s.jobs.push({ id, branch: 'b1', posisi, jenis, tingkat, kuota, gaji: 'Rp 6.000.000 – Rp 7.200.000', gajiMin: 6000000, gajiMax: 7200000, lokasi: 'Jakarta Selatan, DKI Jakarta · Hybrid', status: 'Active', approval: 'Approved', pelamar: 14, posted, buka: posted, tutup: '2026-12-20', kerjaDari: '2027-01-04', kerjaSampai: '2027-12-31', pengalaman: '0–2 tahun', spesialisasi, pendidikan: 'Diploma/Sarjana S1', benefit: 'BPJS Kesehatan, BPJS Ketenagakerjaan, THR', contoh: true }) })
}
const TARGET = { j2: 1, jd2: 2, jd3: 3, jd4: 4, j1: 5, jd6: 6, jd7: 7, jd8: 8, j9: 9 }
export function seedSeleksi(s) {
  ensureDemoJobs(s)
  const out = {}
  const jobs = s.jobs.filter((j) => ['Active', 'Closed'].includes(j.status) && j.approval !== 'Rejected')
  jobs.forEach((job, ji) => {
    const n = 12 + (ji % 4) * 2
    const sel = { stage: 1, closed: false, aspek: ASPEK_DEFAULT(), jadwal: { slots: [], link: '', mulai: '2026-12-08', akhir: '2026-12-11', pewawancara: [...PEWAWANCARA], buka: true }, blast: null, log: [{ at: job.posted + ' 09:00', isi: 'Lowongan tayang, pendaftaran dibuka' }] }
    sel.kandidat = makeKandidat(job, n, 7 + ji * 13)
    // kandidat dari akun demo talent (Salsa, Rendi) ikut masuk
    ;(s.candidates || []).filter((c) => c.job === job.id && c.pool).forEach((c, i) => { const p = s.pool.find((x) => x.id === c.pool); const k = sel.kandidat[i]; Object.assign(k, { id: c.id, name: c.name, darurat: { ...k.darurat, nama: 'Keluarga ' + c.name.split(' ')[0] }, linkedin: `https://www.linkedin.com/in/${c.name.toLowerCase().replace(/ /g, '-')}-contoh`, pool: c.pool, email: c.pool === 'p2' ? 'salsa.nabila@contoh.id' : 'rendi.firmansyah@contoh.id', pendidikan: p?.pendidikan || k.pendidikan, pengalaman: p?.pengalaman ? Number(String(p.pengalaman)[0]) + 1 : k.pengalaman, ekspektasi: p?.ekspektasi || k.ekspektasi, pretest: true, lengkap: true, dokumen: { ...k.dokumen, cv: true, foto: true, ktp: true } }) })
    const r = rnd(99 + ji)
    const lolosAwal = () => sel.kandidat.filter((k) => k.pretest && k.lengkap).slice(0, 6)
    // Contoh kemajuan berbeda tiap lowongan Branch Jakarta: j2 di Tahap 1, j1 di Tahap 5, j9 sudah ditutup
    const target = TARGET[job.id] || [3, 2, 4, 6][ji % 4]
    if (target === 1) sel.kandidat.filter((k) => k.pretest && k.lengkap).slice(0, 3).forEach((k) => fillNilai(k, r))
    if (target >= 2) { sel.kandidat.filter((k) => k.pretest && k.lengkap).forEach((k) => fillNilai(k, r)); lolosAwal().forEach((k) => { k.lolos1 = true; k.tahapMax = 3 }); sel.stage = 2; sel.log.push({ at: '2026-11-25 10:00', isi: `${lolosAwal().length} kandidat lolos pre-test & administrasi` }) }
    if (target >= 3) { sel.stage = 3; sel.jadwal.link = 'https://meet.google.com/kir-sel-' + job.id; sel.jadwal.slots = ['2026-12-08', '2026-12-09', '2026-12-10'].flatMap((t, d) => ['09:00', '10:30', '13:30'].map((j, h) => ({ id: `${job.id}s${d}${h}`, tgl: t, jam: j, req: [], cand: null }))) }
    if (target === 3) { const lk = lolosAwal(); sel.jadwal.slots[0].req = [lk[0].id, lk[1].id]; sel.jadwal.slots[4].req = [lk[2].id] }
    if (target >= 4) { const lk = lolosAwal(); lk.slice(0, 5).forEach((k, i) => { sel.jadwal.slots[i].cand = k.id; k.slot = sel.jadwal.slots[i].id; k.tahapMax = 5 }); sel.jadwal.slots[6].req = [lk[5].id]; sel.stage = 4; sel.log.push({ at: '2026-11-28 09:00', isi: 'Jadwal wawancara diatur (9 slot)' }) }
    if (target >= 5) { sel.blast = { judul: `Undangan wawancara ${job.posisi}`, pembuka: 'Halo, terima kasih sudah mengikuti pre-test. Kamu lolos ke tahap wawancara. Silakan pilih jadwal yang paling pas untukmu:', penutup: 'Pastikan kamera dan mikrofon menyala. Sampai jumpa!', sentAt: '2026-11-29 08:30', to: 6 }; sel.stage = 5; sel.log.push({ at: '2026-11-29 08:30', isi: 'Blast email undangan dikirim ke 6 kandidat' }) }
    if (target >= 5) { const lk = lolosAwal(); lk.slice(0, 4).forEach((k) => { k.grades = [fakeGrade(sel, r, 'Annisa Rahma', PEWAWANCARA[0]), fakeGrade(sel, r, 'Kevin Pratama', PEWAWANCARA[1])] }); lk[4].abstain = true; const z = sel.jadwal.slots.find((q) => q.id === lk[4].slot); if (z) z.cand = null; lk[4].slot = null }
    if (target >= 6) { sel.stage = 6 }
    if (target >= 7) { const lk = lolosAwal(); lk.slice(0, Math.min(job.kuota, 2)).forEach((k) => { k.dipilih = true; k.tahapMax = 7 }); sel.stage = 7 }
    if (target >= 8) { sel.kandidat.filter((k) => k.dipilih).forEach((k, i) => { k.kontrak = { thp: (job.gajiMin || 20000000) + i * 250000, mulai: job.kerjaDari, akhir: job.kerjaSampai }; k.tahapMax = 8 }); sel.stage = 8; sel.log.push({ at: '2026-12-02 14:00', isi: 'Kontrak talent terpilih disimpan' }) }
    if (target >= 9) { sel.closedAt = '2026-12-03 15:00'; tutupLowongan(s, sel, job) }
    out[job.id] = sel
  })
  return out
}
// Disimpan di browser (web saja) supaya progres seleksi tetap ada saat halaman dimuat ulang
// dan tersinkron dengan tab lain (profil kandidat & form penilaian dibuka di tab baru).
const KEY = 'kirana.seleksi.v2'
const WEB = typeof window !== 'undefined' && !window.KIRANA_APP
const readSaved = () => { try { return WEB ? JSON.parse(localStorage.getItem(KEY) || 'null') : null } catch { return null } }
const applySaved = (s, saved) => { s.seleksi = saved; Object.entries(saved).forEach(([jid, x]) => { const job = s.jobs.find((j) => j.id === jid); if (job && x.closed) tutupLowongan(s, x, job, true) }) }
if (!getState().seleksi) update((s) => { ensureDemoJobs(s); const saved = readSaved(); if (saved && Object.keys(saved).every((jid) => s.jobs.some((j) => j.id === jid))) applySaved(s, saved); else s.seleksi = seedSeleksi(s) })
let lastJson = ''
if (WEB) {
  subscribe(() => { const x = getState().seleksi; if (!x) return; const j = JSON.stringify(x); if (j !== lastJson) { lastJson = j; try { localStorage.setItem(KEY, j) } catch {} } })
  window.addEventListener('storage', (e) => { if (e.key !== KEY || !e.newValue || e.newValue === lastJson) return; try { const v = JSON.parse(e.newValue); lastJson = e.newValue; update((s) => applySaved(s, v)) } catch {} })
}
// Sinkron langsung (v1.3.11): lowongan yang baru disetujui admin & pelamar baru dari akun talent
// otomatis masuk Seleksi Kandidat Branch (sebelumnya data seleksi hanya dibuat sekali saat aplikasi dibuka).
const butuhSync = (s) => s.seleksi && (s.jobs.some((j) => j.status === 'Active' && j.approval === 'Approved' && !s.seleksi[j.id]) || (s.candidates || []).some((c) => c.pool && s.seleksi[c.job] && !s.seleksi[c.job].closed && !s.seleksi[c.job].kandidat.some((k) => k.id === c.id)))
function syncSeleksi(s) {
  s.jobs.filter((j) => j.status === 'Active' && j.approval === 'Approved' && !s.seleksi[j.id]).forEach((job) => {
    s.seleksi[job.id] = { stage: 1, closed: false, aspek: ASPEK_DEFAULT(), jadwal: { slots: [], link: '', mulai: job.buka || '', akhir: job.tutup || '', pewawancara: [...PEWAWANCARA], buka: true }, blast: null, log: [{ at: stamp(), isi: 'Lowongan disetujui admin dan tayang, pendaftaran dibuka' }], kandidat: [] }
  })
  ;(s.candidates || []).filter((c) => c.pool && s.seleksi[c.job] && !s.seleksi[c.job].closed).forEach((c) => {
    const sel = s.seleksi[c.job]; if (sel.kandidat.some((k) => k.id === c.id)) return
    const job = s.jobs.find((j) => j.id === c.job); const p = s.pool.find((x) => x.id === c.pool) || {}
    const k = makeKandidat(job, 1, 900 + sel.kandidat.length)[0]
    Object.assign(k, { id: c.id, name: c.name, pool: c.pool, email: p.email || k.email, pendidikan: p.pendidikan || k.pendidikan, ekspektasi: p.ekspektasi || k.ekspektasi, dilamar: stamp(), pretest: !!(s.pretestDone?.[c.pool] || []).length, lengkap: true, darurat: { ...k.darurat, nama: 'Keluarga ' + c.name.split(' ')[0] } })
    if (sel.stage >= 2) k.telat = true // melamar setelah penilaian tahap 1 selesai: jangan langsung dianggap tidak lolos
    sel.kandidat.push(k); log(sel, `Pelamar baru dari akun talent: ${c.name}${k.telat ? ' (masuk setelah Tahap 1 selesai)' : ''}`)
  })
}
let syncing = false
subscribe(() => { if (syncing) return; const st = getState(); if (!butuhSync(st)) return; syncing = true; try { update(syncSeleksi) } finally { syncing = false } })
export const resetSeleksi = () => { try { localStorage.removeItem(KEY) } catch {} update((s) => { s.seleksi = seedSeleksi(s) }) }

// ---------- Aksi ----------
const stamp = () => { const d = new Date(); return `${d.toISOString().slice(0, 10)} ${pad(d.getHours())}:${pad(d.getMinutes())}` }
const S = (s, jid) => s.seleksi[jid]
const log = (sel, isi) => sel.log.push({ at: stamp(), isi })
export const sel = {
  maju: (jid, to) => update((s) => { const x = S(s, jid); x.stage = Math.max(x.stage, to) }),
  setNilai: (jid, kid, mid, vals) => update((s) => { const k = S(s, jid).kandidat.find((x) => x.id === kid); k.nilai[mid] = vals }),
  lolos1: (jid, ids) => update((s) => { const x = S(s, jid); x.kandidat.forEach((k) => { if (ids.includes(k.id)) { k.lolos1 = true; k.tahapMax = Math.max(k.tahapMax, 3) } }); x.stage = Math.max(x.stage, 2); log(x, `${ids.length} kandidat lolos pre-test & administrasi`) }),
  aspek: (jid, a) => update((s) => { const x = S(s, jid); x.aspek = a; x.stage = Math.max(x.stage, 3); log(x, 'Aspek penilaian wawancara disimpan') }),
  jadwal: (jid, patch) => update((s) => { const x = S(s, jid); Object.assign(x.jadwal, patch) }),
  addSlots: (jid, tgls, jam) => update((s) => { const x = S(s, jid); tgls.forEach((t) => { if (!x.jadwal.slots.some((z) => z.tgl === t && z.jam === jam)) x.jadwal.slots.push({ id: 'sl' + Math.random().toString(36).slice(2, 8), tgl: t, jam, req: [], cand: null }) }); x.jadwal.slots.sort((a, b) => (a.tgl + a.jam).localeCompare(b.tgl + b.jam)) }),
  delSlot: (jid, id) => update((s) => { const x = S(s, jid); const z = x.jadwal.slots.find((q) => q.id === id); if (z?.cand) return; x.jadwal.slots = x.jadwal.slots.filter((q) => q.id !== id) }),
  // Demo: kandidat yang belum punya jadwal mengajukan slot kosong (beberapa memilih slot yang sama → siapa cepat dia dapat)
  simulasiPilih: (jid) => update((s) => { const x = S(s, jid); const free = x.jadwal.slots.filter((z) => !z.cand); const waiting = x.kandidat.filter((k) => k.lolos1 && !k.slot && !x.jadwal.slots.some((z) => z.req.includes(k.id))); waiting.forEach((k, i) => { const z = free[Math.floor(i / 2) % Math.max(1, free.length)]; if (z) z.req.push(k.id) }) }),
  approve: (jid, slotId, kid) => update((s) => { const x = S(s, jid); const z = x.jadwal.slots.find((q) => q.id === slotId); const k = x.kandidat.find((q) => q.id === kid); if (!z || z.cand) return
    const lain = z.req.filter((id) => id !== kid); z.cand = kid; z.req = []; k.slot = slotId; k.abstain = false; k.tahapMax = Math.max(k.tahapMax, 5)
    log(x, `Jadwal ${k.name} disetujui (${z.tgl} ${z.jam}). Undangan + link meeting terkirim ke ${x.jadwal.pewawancara.length} pewawancara`)
    lain.forEach((id) => { const o = x.kandidat.find((q) => q.id === id); log(x, `${o?.name} diminta memilih jadwal lain (slot ${z.tgl} ${z.jam} sudah terisi)`) }) }),
  tolakReq: (jid, slotId, kid) => update((s) => { const z = S(s, jid).jadwal.slots.find((q) => q.id === slotId); z.req = z.req.filter((id) => id !== kid) }),
  blast: (jid, b) => update((s) => { const x = S(s, jid); const to = x.kandidat.filter((k) => k.lolos1 && !k.slot).length || x.kandidat.filter((k) => k.lolos1).length; x.blast = { ...b, sentAt: stamp(), to }; x.stage = Math.max(x.stage, 5); log(x, `Blast email "${b.judul}" dikirim ke ${to} kandidat`) }),
  addGrade: (jid, kid, g) => update((s) => { const x = S(s, jid); const k = x.kandidat.find((q) => q.id === kid); k.grades = k.grades.filter((q) => q.email !== g.email); k.grades.push({ ...g, id: 'g' + Date.now(), at: stamp() }); log(x, `${g.nama} mengirim nilai wawancara ${k.name}`) }),
  abstain: (jid, kid, on) => update((s) => { const x = S(s, jid); const k = x.kandidat.find((q) => q.id === kid); k.abstain = on
    if (on) { const z = x.jadwal.slots.find((q) => q.id === k.slot); if (z) z.cand = null; k.slot = null; log(x, `${k.name} ditandai abstain — bisa memilih jadwal lagi bila Atur Jadwal dibuka`) } else log(x, `Tanda abstain ${k.name} dibatalkan`) }),
  pilih: (jid, ids) => update((s) => { const x = S(s, jid); x.kandidat.forEach((k) => { if (ids.includes(k.id)) { k.dipilih = true; k.tahapMax = Math.max(k.tahapMax, 7) } }); x.stage = Math.max(x.stage, 7); log(x, `${ids.length} talent dipilih`) }),
  batalPilih: (jid, kid) => update((s) => { const x = S(s, jid); const k = x.kandidat.find((q) => q.id === kid); k.dipilih = false; k.kontrak = null; k.tahapMax = 6; log(x, `${k.name} dihapus dari Atur Kontrak, kembali ke Pilih Talent`) }),
  kontrak: (jid, map) => update((s) => { const x = S(s, jid); x.kandidat.forEach((k) => { if (map[k.id]) { k.kontrak = map[k.id]; k.tahapMax = 8 } }); x.stage = Math.max(x.stage, 8); log(x, `Kontrak ${Object.keys(map).length} talent disimpan`) }),
  tutup: (jid) => update((s) => { const x = S(s, jid); x.closedAt = stamp(); tutupLowongan(s, x, s.jobs.find((j) => j.id === jid)) }),
  ingatkan: (jid) => update((s) => { const x = S(s, jid); const job = s.jobs.find((j) => j.id === jid); const pilih = x.kandidat.filter((k) => k.dipilih && k.kontrak)
    pilih.forEach((k) => { if (k.pool) s.inbox.unshift({ id: 'n' + Math.random().toString(36).slice(2, 8), to: 'talent', emp: k.pool, judul: 'Lengkapi data diri untuk kontrak', isi: `Selamat, kamu terpilih sebagai ${job.posisi}. Segera lengkapi KTP, KK, NPWP, BPJS, dan rekening bank di Biodata & Berkas.`, waktu: stamp(), menu: 'biodata' }) })
    x.diingatkan = stamp(); log(x, `Pengingat lengkapi data diri dikirim ke ${pilih.length} talent (inbox & e-mail)`) }),
  ulang: (jid) => update((s) => { const x = S(s, jid); log(x, 'Mencari kandidat lagi dari Tahap 1') }),
}
