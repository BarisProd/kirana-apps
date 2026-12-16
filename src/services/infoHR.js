// Guidebook & Survey (menu karyawan) + Feedback: helper bersama admin & talent.
// Ikon yang boleh dipilih admin (nama ikon ada di kedua set Icon: components/ui.jsx & talent/components/ui.jsx)
export const INFO_ICONS = [['doc', 'Dokumen'], ['calendar', 'Kalender'], ['checkCircle', 'Centang'], ['star', 'Bintang'], ['megaphone', 'Pengumuman'], ['briefcase', 'Pekerjaan'],
  ['users', 'Tim'], ['wallet', 'Keuangan'], ['receipt', 'Nota'], ['clock', 'Jam'], ['home', 'Kantor'], ['building', 'Gedung'], ['mail', 'Surat'], ['chart', 'Grafik'],
  ['test', 'Tes'], ['handshake', 'Kerja sama'], ['lock', 'Rahasia'], ['pin', 'Lokasi']]
export const FB_KATEGORI = ['Aplikasi', 'Lingkungan kerja', 'Kebijakan HR', 'Lainnya']
export const GB_ACCEPT = '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
export const GB_MAX = 10 * 1024 * 1024
export const fileType = (name) => { const m = String(name || '').toLowerCase().match(/\.(pdf|docx?|)$/); return m ? (m[1] === 'pdf' ? 'pdf' : m[1] ? 'docx' : '') : '' }
export const fmtSize = (b) => !b ? '' : b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'
export const okLink = (u) => { try { const x = new URL(String(u).trim()); return x.protocol === 'https:' || x.protocol === 'http:' } catch { return false } }

// Berkas yang diunggah di sesi ini (prototipe: belum ada Firebase Storage). Kunci = id guidebook.
const blobs = new Map()
export const putBlob = (id, file) => { const old = blobs.get(id); if (old) URL.revokeObjectURL(old); blobs.set(id, URL.createObjectURL(file)) }
export const blobOf = (id) => blobs.get(id) || ''

// "2026-12-15 16:42" → { tgl: 'Selasa, 15 Des 2026', jam: '16.42', rel: 'kemarin' }
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export function fmtWaktu(w) {
  const [d, t = ''] = String(w || '').split(' '); const [y, m, dd] = d.split('-').map(Number)
  if (!y) return { tgl: w || '—', jam: '', rel: '' }
  const dt = new Date(y, m - 1, dd); const now = new Date(); const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = Math.round((t0 - dt) / 864e5)
  const rel = diff === 0 ? 'hari ini' : diff === 1 ? 'kemarin' : diff > 1 ? `${diff} hari lalu` : ''
  return { tgl: `${HARI[dt.getDay()]}, ${dd} ${BLN[m - 1]} ${y}`, jam: t.replace(':', '.'), rel }
}
// Feedback yang dikirim dari perangkat ini (termasuk yang tanpa nama), supaya "Masukan terkirim" hanya menampilkan milik sendiri
const MY = 'kirana.myFeedback'
export const myFeedbackIds = () => { try { return JSON.parse(localStorage.getItem(MY) || '[]') } catch { return [] } }
export const rememberFeedback = (id) => { try { localStorage.setItem(MY, JSON.stringify([id, ...myFeedbackIds()].slice(0, 200))) } catch { /* penyimpanan perangkat tidak tersedia */ } }
