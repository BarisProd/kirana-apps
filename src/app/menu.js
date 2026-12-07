// Menu aplikasi karyawan (mengikuti Talent STA App): 5 tab bawah + grid menu di Beranda.
import reimbursement from './icons/reimbursement.webp'
import attendance from './icons/attendance-log.webp'
import overtime from './icons/overtime.webp'
import timeoff from './icons/time-off.webp'
import review from './icons/review.webp'
import payslip from './icons/payslip.webp'
import feedback from './icons/feedback.webp'
import more from './icons/more.webp'
import inventory from './icons/inventory.webp'
import resign from './icons/resign.webp'

export const ICON3D = { reimbursement, attendance, overtime, timeoff, review, payslip, feedback, more, inventory, resign }

// [kunci rute, label, ikon 3D, kunci akses (menuState)]
export const GRID = [
  ['reimbursement', 'Reimbursement', 'reimbursement', 'reimbursement'],
  ['riwayat', 'Attendance Log', 'attendance', 'absensi'],
  ['lembur', 'Overtime', 'overtime', 'lembur'],
  ['cuti', 'Time Off', 'timeoff', 'cuti'],
  ['review', 'Review', 'review', 'review'],
  ['payslip', 'Payslip', 'payslip', 'payslip'],
  ['feedback', 'Feedback', 'feedback', 'feedback'],
  ['more', 'More', 'more', null],
  ['inventaris', 'Inventory', 'inventory', 'inventaris'],
  ['resign', 'Resign', 'resign', 'resign'],
]

// Isi lembar "More": menu yang tidak ada di grid maupun tab bawah
export const MORE = [
  ['rekap', 'Rekap Saya', 'chart'],
  ['kontrak', 'Kontrak', 'doc'],
  ['biodata', 'Biodata & Berkas', 'user'],
  ['absensi/antrean', 'Antrean kirim absen', 'refresh'],
  ['akun', 'Akun & keamanan', 'settings'],
]

export const TABS = [['beranda', 'Beranda', 'home'], ['karyawan', 'Karyawan', 'users'], ['event', 'Event', 'calendar'], ['inbox', 'Inbox', 'inbox'], ['profil', 'Profil', 'user']]

// Judul halaman di bilah atas = label menu (supaya sama dengan yang diketuk)
export const PAGE_TITLE = { riwayat: 'Attendance Log', cuti: 'Time Off', lembur: 'Overtime', reimbursement: 'Reimbursement', payslip: 'Payslip', review: 'Review', feedback: 'Feedback', inventaris: 'Inventory', resign: 'Resign',
  karyawan: 'Karyawan', event: 'Event', inbox: 'Inbox', profil: 'Profil', rekap: 'Rekap Saya', kontrak: 'Kontrak', biodata: 'Biodata & Berkas', akun: 'Akun & keamanan' }
