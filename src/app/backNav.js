// Tombol kembali di aplikasi (← di bilah atas & tombol back Android) mengikuti struktur menu, bukan riwayat:
//   detail / form  →  halaman menunya   (mis. cuti/ajukan → cuti, inbox/apv-leaves.l1 → inbox/apv-leaves → inbox/apv → inbox)
//   halaman menu   →  Beranda (dashboard)
// Jadi setelah selesai mengajukan cuti/lembur/reimbursement atau absen, back selalu berakhir di Beranda, tidak kembali ke form.
export const HOME = '#/app/talent/beranda'
export function parentHash(hash = location.hash) {
  const m = String(hash).replace(/^#/, '').match(/^\/app\/talent\/([^/?]+)(?:\/(.+))?$/)
  if (!m) return HOME
  const [, menu, sub] = m
  if (!sub) return menu === 'beranda' ? null : HOME // null = sudah di Beranda
  if (sub.includes('.')) return `#/app/talent/${menu}/${sub.slice(0, sub.lastIndexOf('.'))}`
  if (/^apv-/.test(sub)) return `#/app/talent/${menu}/apv`
  return `#/app/talent/${menu}`
}
