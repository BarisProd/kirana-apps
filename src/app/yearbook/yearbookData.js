// Kirana Yearbook — logika data (10 Des 2026).
// Semua angka dihitung dari data yang sudah ada di Kirana: tanggal masuk, absen harian (attendanceDays), shift, cuti tahunan disetujui, libur.
// Prinsip: hanya hal positif/netral. Tidak menampilkan keterlambatan, alpa, sakit, gaji, lokasi persis, atau perbandingan antar karyawan.
// Data yang tidak cukup → cerita diganti / disembunyikan. Struktur hasil siap diganti respons API nanti.
import { attendanceDays, shiftInfo, isoOf } from '../../talent/services/rekap.js'
import { isWorkday, leaveDates } from '../../services/attendance.js'

// ── Konfigurasi (bisa diubah HR / backend) ──────────────────────────
export const YB_CONFIG = {
  // Aktif mulai minggu terakhir November (7 hari terakhir) sampai 31 Desember
  window: (y) => ({ from: `${y}-11-24`, to: `${y}-12-31` }),
  milestoneYears: [3, 5, 10, 15, 20, 25, 30], // ulang tahun kerja yang dirayakan sebagai persona
  balanceMinDays: 5, // hari cuti tahunan dipakai
  strategistMinLeaves: 3, // cuti yang menempel akhir pekan / libur
  navigatorMinPlaces: 2, // lokasi/pengaturan kerja berbeda (bila datanya ada)
  steadyMinPct: 0.97, steadyMinDays: 60, // tepat waktu
  earlyLeadMin: 10, earlyMinShare: 0.5, // masuk ≥10 mnt sebelum jam mulai shift, di ≥50% hari hadir
  rhythmMaxSpreadMin: 8, rhythmMinDays: 60, // simpangan jam masuk kecil
  // Aturan pilih (deterministik): milestone karier dulu (rising → milestone), lalu pola TERKUAT = skor metrik ÷ ambang;
  // skor sama → ikut urutan ini. Journey Builder bila tidak ada yang cocok.
  order: ['rising', 'milestone', 'strategist', 'balance', 'navigator', 'steady', 'early', 'rhythm', 'journey'],
}
export const ybYear = (d = new Date()) => d.getFullYear()
export function ybActive(d = new Date()) { const y = d.getFullYear(); const w = YB_CONFIG.window(y); const iso = isoOf(d); return iso >= w.from && iso <= w.to }
const FORCE = 'kirana.yb.force'
export const ybForced = () => { try { return localStorage.getItem(FORCE) === '1' } catch (e) { return false } }
export const setYbForced = (v) => { try { v ? localStorage.setItem(FORCE, '1') : localStorage.removeItem(FORCE) } catch (e) { /* abaikan */ } }
export const ybAvailable = () => ybActive() || ybForced()

// ── Persona ─────────────────────────────────────────────────────────
// Karakter dari sticker sheet Noona. Sheet tidak punya pose "kue ulang tahun" & "menunjuk kalender":
// Milestone Maker memakai trofi, Time Strategist memakai kamera (mengabadikan jeda yang direncanakan).
export const PERSONAS = {
  early: { name: 'The Early Bird', id: 'Si Pagi Ceria', color: '#FFDA26', ink: '#123D35', char: 'early', badge: 'clock',
    desc: ['Jam masukmu sering lebih awal dari jadwal shift. Pagi-pagi sudah siap menyambut hari.', 'You often clocked in ahead of your scheduled start. Ready to greet the day early.'] },
  steady: { name: 'The Steady Achiever', id: 'Si Konsisten', color: '#B7CA87', ink: '#123D35', char: 'steady', badge: 'sticky',
    desc: ['Absen tepat waktu hampir di setiap hari kerja terjadwalmu. Langkah kecil yang konsisten.', 'You clocked in on time on almost every scheduled workday. Small, steady steps.'] },
  balance: { name: 'The Balance Seeker', id: 'Si Penjaga Keseimbangan', color: '#9FD3E0', ink: '#123D35', char: 'balance', badge: 'washi',
    desc: ['Kamu memberi ruang untuk istirahat lewat cuti tahunan. Kerja dan jeda berjalan beriringan.', 'You made room to rest with your annual leave. Work and breaks, side by side.'] },
  rhythm: { name: 'The Rhythm Keeper', id: 'Si Penjaga Ritme', color: '#C4CDCC', ink: '#123D35', char: 'rhythm', badge: 'cassette',
    desc: ['Jam masukmu punya ritme yang stabil dengan jadwal shift. Harimu mengalir dengan teratur.', 'Your clock-in time kept a steady rhythm with your shift. Your days flowed with a beat.'] },
  rising: { name: 'The Rising Star', id: 'Bintang Baru', color: '#FFDA26', ink: '#123D35', char: 'rising', badge: 'star',
    desc: ['Tahun ini kamu memulai babak pertamamu bersama kami. Selamat datang dan terima kasih sudah bergabung.', 'This year you started your first chapter with us. Welcome, and thank you for joining.'] },
  milestone: { name: 'The Milestone Maker', id: 'Pencetak Momen', color: '#F2C14E', ink: '#123D35', char: 'milestone', badge: 'trophy',
    desc: ['Tahun ini kamu merayakan ulang tahun kerja yang spesial. Perjalanan panjang yang layak dirayakan.', 'This year you celebrated a special work anniversary. A long journey worth celebrating.'] },
  navigator: { name: 'The Navigator', id: 'Si Penjelajah', color: '#7FB7A4', ink: '#123D35', char: 'navigator', badge: 'orbit',
    desc: ['Kamu bekerja dari beberapa lokasi atau pengaturan kerja yang disetujui. Fleksibel ke mana pun langkahmu.', 'You worked from several approved locations or arrangements. Flexible wherever you go.'] },
  strategist: { name: 'The Time Strategist', id: 'Si Perencana Jeda', color: '#E7B9A4', ink: '#123D35', char: 'strategist', badge: 'camera',
    desc: ['Cutimu sering menyambung dengan akhir pekan atau hari libur. Jeda yang direncanakan dengan cermat.', 'Your leave often connected with weekends or holidays. Thoughtfully planned breaks.'] },
  journey: { name: 'The Journey Builder', id: 'Si Pembangun Cerita', color: '#B7CA87', ink: '#123D35', char: 'journey', badge: 'floppy',
    desc: ['Setiap hari yang kamu jalani menambah halaman di buku perjalananmu. Ceritamu terus bertumbuh.', 'Every day you showed up added a page to your journey. Your story keeps growing.'] },
}

const NOTES = {
  early: ['Terima kasih sudah menyambut banyak pagi dengan semangat. Semoga tahun depan tetap penuh energi, dan jangan lupa istirahat yang cukup juga, ya.', 'Thank you for greeting so many mornings with energy. May next year stay just as bright, and remember to rest well too.'],
  steady: ['Konsistensi kecilmu setiap hari ikut membangun cerita tahun ini. Terima kasih sudah hadir dengan sepenuh hati.', 'Your small, steady steps helped build this year\'s story. Thank you for showing up wholeheartedly.'],
  balance: ['Terima kasih sudah bekerja sekaligus menjaga dirimu. Istirahat itu bagian dari perjalanan, dan kamu melakukannya dengan baik.', 'Thank you for working while taking care of yourself. Rest is part of the journey, and you did it well.'],
  rhythm: ['Ritme harimu yang tenang membuat banyak hal berjalan lancar. Semoga babak berikutnya tetap mengalir dengan nyaman.', 'Your calm daily rhythm helped things run smoothly. May your next chapter keep flowing comfortably.'],
  rising: ['Selamat datang di babak pertamamu! Terima kasih sudah memilih bertumbuh bersama kami. Banyak momen seru menunggu di depan.', 'Welcome to your first chapter! Thank you for choosing to grow with us. Many exciting moments are ahead.'],
  milestone: ['Bertahun-tahun perjalanan, banyak cerita dan pengalaman. Terima kasih sudah menjadi bagian penting dari perjalanan ini.', 'Years of journey, stories, and experiences. Thank you for being an important part of this path.'],
  navigator: ['Ke mana pun kamu bekerja, kamu tetap membawa semangat yang sama. Terima kasih atas fleksibilitasmu tahun ini.', 'Wherever you worked, you brought the same spirit. Thank you for your flexibility this year.'],
  strategist: ['Kamu tahu kapan harus melaju dan kapan harus jeda. Terima kasih sudah merencanakan waktumu dengan bijak.', 'You knew when to move and when to pause. Thank you for planning your time so wisely.'],
  journey: ['Setiap langkah kecil adalah bagian dari ceritamu. Terima kasih sudah menjadi bagian dari kisah tahun ini. Semoga babak berikutnya membawa pengalaman baru yang bermakna.', 'Every little step was part of your journey. Thank you for being part of this year\'s story. May your next chapter bring meaningful new experiences.'],
}

const BLN = [['Januari', 'January'], ['Februari', 'February'], ['Maret', 'March'], ['April', 'April'], ['Mei', 'May'], ['Juni', 'June'], ['Juli', 'July'], ['Agustus', 'August'], ['September', 'September'], ['Oktober', 'October'], ['November', 'November'], ['Desember', 'December']]
const HARI = [['Minggu', 'Sunday'], ['Senin', 'Monday'], ['Selasa', 'Tuesday'], ['Rabu', 'Wednesday'], ['Kamis', 'Thursday'], ['Jumat', 'Friday'], ['Sabtu', 'Saturday']]
const mins = (hm) => { const m = String(hm || '').match(/(\d\d):(\d\d)/); return m ? +m[1] * 60 + +m[2] : null }
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`
const dow = (iso) => new Date(iso + 'T00:00:00').getDay()
const addD = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return isoOf(d) }

// ── Hitung yearbook satu karyawan ───────────────────────────────────
export function computeYearbook(s, empId, year = ybYear(), today = new Date()) {
  const e = s.employees.find((x) => x.id === empId); if (!e) return null
  const { sh } = shiftInfo(s, e)
  const from = [`${year}-01-01`, e.start || `${year}-01-01`].sort()[1]
  const to = [`${year}-12-31`, isoOf(today)].sort()[0]
  const rows = from <= to ? attendanceDays(s, empId, from, to) : []
  const present = rows.filter((r) => r.status === 'Hadir' || r.status === 'Terlambat')
  const onTime = rows.filter((r) => r.status === 'Hadir')
  const scheduled = rows.filter((r) => r.status !== 'Cuti' && r.status !== 'Belum absen')
  const ins = present.map((r) => mins(r.masuk)).filter((x) => x != null)
  const start = mins(sh.masukDari) ?? 510

  // Jam masuk paling sering (blok 10 menit)
  let commonIn = null
  if (ins.length >= 20) {
    const b = new Map(); ins.forEach((m) => { const k = Math.floor(m / 10) * 10; b.set(k, (b.get(k) || 0) + 1) })
    const [k] = [...b.entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0])[0]; commonIn = { from: hm(k), to: hm(k + 10) }
  }
  const avg = ins.length ? ins.reduce((a, b) => a + b, 0) / ins.length : 0
  const spread = ins.length ? Math.sqrt(ins.reduce((a, b) => a + (b - avg) ** 2, 0) / ins.length) : 99
  const earlyShare = ins.length ? ins.filter((m) => start - m >= YB_CONFIG.earlyLeadMin).length / ins.length : 0
  const onTimePct = present.length ? onTime.length / present.length : 0

  // Rekor tepat waktu beruntun (hari kerja terjadwal; cuti tidak memutus)
  let streak = 0; let cur = 0
  ;[...rows].reverse().forEach((r) => { if (r.status === 'Cuti') return; if (r.status === 'Hadir') { cur++; streak = Math.max(streak, cur) } else if (r.status !== 'Belum absen') cur = 0 })

  // Per bulan: hari tercatat & bulan paling konsisten (semua hari terjadwal tepat waktu, min 10 hari)
  const per = Array.from({ length: 12 }, () => ({ rec: 0, sched: 0, ok: 0 }))
  rows.forEach((r) => { const m = +r.tanggal.slice(5, 7) - 1; if (r.status !== 'Cuti' && r.status !== 'Belum absen') per[m].sched++; if (r.status === 'Hadir' || r.status === 'Terlambat') per[m].rec++; if (r.status === 'Hadir') per[m].ok++ })
  const activeMonth = per.map((x, i) => [i, x.rec]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]
  const consistent = per.map((x, i) => [i, x]).filter(([, x]) => x.sched >= 10 && x.ok === x.sched).map(([i]) => i)

  // Cuti tahunan yang disetujui (tanpa cuti sakit/izin)
  const annual = s.leaves.filter((l) => l.emp === empId && l.status === 'Approved' && /^Cuti Tahunan/.test(l.jenis) && l.dari >= `${year}-01-01` && l.dari <= `${year}-12-31`)
  const leaveDays = annual.reduce((a, l) => a + (Number(l.hari) || leaveDates(s, l, e.branch).filter((d) => isWorkday(s, e.branch, d)).length), 0)
  const off = (iso) => !isWorkday(s, e.branch, iso)
  let strategic = 0; let longest = 0; const wd = new Map()
  annual.forEach((l) => {
    const end = l.sampai || l.dari; let a = l.dari; let b = end
    if (off(addD(a, -1)) || off(addD(b, 1))) strategic++
    while (off(addD(a, -1))) a = addD(a, -1)
    while (off(addD(b, 1))) b = addD(b, 1)
    longest = Math.max(longest, Math.round((new Date(b) - new Date(a)) / 864e5) + 1)
    leaveDates(s, l, e.branch).filter((d) => isWorkday(s, e.branch, d)).forEach((d) => wd.set(dow(d), (wd.get(dow(d)) || 0) + 1))
  })
  const favLeaveDay = [...wd.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]

  // Masa kerja
  const sd = e.start ? new Date(e.start + 'T00:00:00') : null
  const yrs = sd ? year - sd.getFullYear() : 0
  const months = sd ? Math.max(0, (today.getFullYear() - sd.getFullYear()) * 12 + today.getMonth() - sd.getMonth()) : 0
  const anniv = sd && yrs >= 1 ? `${year}-${e.start.slice(5)}` : null
  const newJoiner = sd && sd.getFullYear() === year
  const places = new Set(present.map((r) => r.lokasi).filter((x) => x && x !== '—'))

  // Histogram jam masuk (blok 10 menit) & hari kerja yang paling sering tercatat
  const hist = new Map(); ins.forEach((m) => { const k = Math.floor(m / 10) * 10; hist.set(k, (hist.get(k) || 0) + 1) })
  const histArr = [...hist.entries()].sort((a, b) => a[0] - b[0]).map(([k, n]) => ({ t: hm(k), m: k, n }))
  const dw = new Map(); present.forEach((r) => { const d = dow(r.tanggal); dw.set(d, (dw.get(d) || 0) + 1) })
  const favWork = [...dw.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]
  const st = { perMonth: per.map((x) => x.rec), weekdays: [1, 2, 3, 4, 5, 6, 0].map((d) => dw.get(d) || 0), hist: histArr, startMin: start, favWork, e, sh, from, to, present: present.length, scheduled: scheduled.length, onTimePct, streak, commonIn, spread, earlyShare, activeMonth, consistent, leaveDays, leaveCount: annual.length, strategic, longest, favLeaveDay, yrs, months, anniv, newJoiner, places: places.size, hasAtt: present.length >= 5 }

  // Persona: aturan transparan + urutan deterministik
  const C = YB_CONFIG
  const ok = {
    rising: newJoiner,
    milestone: !!anniv && C.milestoneYears.includes(yrs),
    strategist: st.strategic >= C.strategistMinLeaves,
    balance: st.leaveDays >= C.balanceMinDays,
    navigator: st.places >= C.navigatorMinPlaces,
    steady: st.present >= C.steadyMinDays && st.onTimePct >= C.steadyMinPct,
    early: st.present >= 20 && st.earlyShare >= C.earlyMinShare,
    rhythm: st.present >= C.rhythmMinDays && st.spread <= C.rhythmMaxSpreadMin,
    journey: true,
  }
  st.eligible = C.order.filter((k) => ok[k])
  const score = { strategist: st.strategic / C.strategistMinLeaves, balance: st.leaveDays / C.balanceMinDays, navigator: st.places / C.navigatorMinPlaces, steady: st.onTimePct / C.steadyMinPct, early: st.earlyShare / C.earlyMinShare, rhythm: C.rhythmMaxSpreadMin / Math.max(st.spread, 1) }
  const career = st.eligible.find((k) => k === 'rising' || k === 'milestone')
  const pats = st.eligible.filter((k) => score[k] != null).sort((a, b) => score[b] - score[a] || C.order.indexOf(a) - C.order.indexOf(b))
  st.scores = score; st.persona = career || pats[0] || 'journey'
  return st
}

// ── Halaman cerita (ID / EN) ─────────────────────────────────────────
// Setiap halaman memakai latar p1–p13 dan hanya mengisi area ungu (ZONES). Halaman tanpa data cukup diganti/dilewati.
export const MON3 = [['Jan', 'Jan'], ['Feb', 'Feb'], ['Mar', 'Mar'], ['Apr', 'Apr'], ['Mei', 'May'], ['Jun', 'Jun'], ['Jul', 'Jul'], ['Agu', 'Aug'], ['Sep', 'Sep'], ['Okt', 'Oct'], ['Nov', 'Nov'], ['Des', 'Dec']]
export function stories(st, en) {
  const L = (id, eng) => (en ? eng : id)
  const out = [{ k: 'cover', bg: 'p9' }]
  out.push({ k: 'days', bg: 'p6' })
  if (st.commonIn) out.push({ k: 'rhythm', bg: 'p7' })
  // Kemenangan kecil: rekor beruntun → bulan konsisten → bulan paling aktif
  if (st.streak >= 10) out.push({ k: 'wins', bg: 'p8', v: st.streak, mode: 'streak' })
  else if (st.consistent.length) out.push({ k: 'wins', bg: 'p8', v: st.consistent.length, mode: 'months' })
  else if (st.activeMonth) out.push({ k: 'wins', bg: 'p8', v: st.activeMonth[1], mode: 'active' })
  out.push({ k: 'leave', bg: 'p11' })
  out.push({ k: 'career', bg: 'p2' })
  // Momen kecil: 3 fakta terverifikasi yang belum muncul di halaman lain
  const f = []
  if (st.favLeaveDay) f.push([HARI[st.favLeaveDay[0]][en ? 1 : 0], L('hari favoritmu untuk cuti', 'your favorite day to take leave')])
  if (st.favWork) f.push([HARI[st.favWork[0]][en ? 1 : 0], L(`hari kerja yang paling sering kamu absen (${st.favWork[1]}×)`, `the workday you clocked in most (${st.favWork[1]}×)`)])
  if (st.activeMonth && !(out.find((x) => x.k === 'wins')?.mode === 'active')) f.push([BLN[st.activeMonth[0]][en ? 1 : 0], L(`bulan paling aktif · ${st.activeMonth[1]} hari tercatat`, `most active month · ${st.activeMonth[1]} days recorded`)])
  if (st.leaveCount) f.push([`${st.leaveCount}×`, L('cuti tahunan disetujui tahun ini', 'annual leave approved this year')])
  if (st.places >= 2) f.push([String(st.places), L('lokasi kerja berbeda tercatat', 'different work locations recorded')])
  f.push([st.sh.nama, L(`jadwal kerjamu · ${dotT(st.sh.masukDari)}–${dotT(st.sh.pulangDari)}`, `your schedule · ${dotT(st.sh.masukDari)}–${dotT(st.sh.pulangDari)}`)])
  const uniq = f.filter((x, i) => f.findIndex((y) => y[0] === x[0]) === i) // tidak ada nilai kembar (mis. dua kali "Rabu")
  if (uniq.length >= 2) out.push({ k: 'facts', bg: 'p4', facts: uniq.slice(0, 3) })
  out.push({ k: 'persona', bg: 'p13' })
  out.push({ k: 'note', bg: 'p10' })
  out.push({ k: 'summary', bg: 'p1' })
  return out
}
const dotT = (x) => String(x || '').replace(':', '.')
export const HARI_LIST = HARI
export const BLN_LIST = BLN
export const NOTE_OF = (st, en) => NOTES[st.persona][en ? 1 : 0]
export const quoteOf = (st, en) => NOTES[st.persona][en ? 1 : 0].split('. ')[0].replace(/\.$/, '') + '.'
export function fmtD(iso, en) { if (!iso) return '—'; const d = new Date(iso + 'T00:00:00'); return `${d.getDate()} ${BLN[d.getMonth()][en ? 1 : 0]} ${d.getFullYear()}` }
export const careerLine = (st, en) => st.newJoiner ? (en ? 'First chapter' : 'Babak pertama') : st.yrs ? (en ? `${st.yrs} year${st.yrs > 1 ? 's' : ''} with us` : `${st.yrs} tahun bersama`) : (en ? `${st.months} months with us` : `${st.months} bulan bersama`)
