// Approval berjenjang (atasan → HR). Approver dibaca dari pohon Organisasi saat dibutuhkan:
//   "Atasan langsung"/"Atasan" = pemegang jabatan induk, "Manager" = induk dari induk (bila kosong: atasan langsung),
//   "HR" = admin (web Admin). Jabatan yang belum ada orangnya dilewati (sesuai catatan di halaman Organisasi).
export const APV_MODS = [
  { col: 'leaves', modul: 'Cuti', label: 'Cuti' },
  { col: 'overtimes', modul: 'Lembur', label: 'Lembur' },
  { col: 'reimbursements', modul: 'Reimbursement', label: 'Reimbursement' },
  { col: 'resigns', modul: 'Resign', label: 'Resign' },
]
export const isHR = (by) => /^hr\b/i.test(String(by || ''))
const nodeOf = (s, emp) => (s.org?.nodes || []).find((n) => n.emp === emp)
const parentOf = (s, n) => n && (s.org?.nodes || []).find((x) => x.id === n.parent)

// id karyawan yang harus menyetujui langkah `by` untuk pengajuan milik `reqEmp`; null = HR / tidak ada orangnya
export function approverEmp(s, reqEmp, by) {
  if (isHR(by)) return null
  const up = parentOf(s, nodeOf(s, reqEmp)); const b = String(by || '').toLowerCase()
  if (b.startsWith('atasan')) return up?.emp || null
  if (b === 'manager') return parentOf(s, up)?.emp || up?.emp || null
  return null
}
// Langkah yang sedang berjalan (lewati langkah atasan yang jabatannya kosong). null bila sudah selesai.
export function curStep(s, it) {
  if (it.status !== 'Waiting') return null
  const line = it.line?.length ? it.line : [{ by: 'HR', status: 'Waiting' }]
  for (let i = 0; i < line.length; i++) {
    const l = line[i]; if (l.status !== 'Waiting') continue
    if (isHR(l.by)) return { i, by: l.by, hr: true, emp: null }
    const emp = approverEmp(s, it.emp, l.by); if (emp && emp !== it.emp) return { i, by: l.by, hr: false, emp }
  }
  return { i: line.length - 1, by: 'HR', hr: true, emp: null }
}
// Antrean approval milik karyawan `me` (pengajuan tim yang sedang menunggu keputusannya)
export const myQueue = (s, me) => APV_MODS.flatMap((m) => (s[m.col] || []).filter((it) => { const c = curStep(s, it); return c && !c.hr && c.emp === me }).map((it) => ({ ...m, it })))
// Pengajuan yang pernah diputuskan `me`
export const myHistory = (s, me) => APV_MODS.flatMap((m) => (s[m.col] || []).filter((it) => (it.line || []).some((l) => l.oleh === me)).map((it) => ({ ...m, it, kep: it.line.find((l) => l.oleh === me).status })))
// Punya bawahan langsung atau tidak langsung di pohon Organisasi (menu/tab Approval hanya tampil untuk atasan)
export const hasTeam = (s, me) => { const n = nodeOf(s, me); return !!n && (s.org?.nodes || []).some((x) => x.parent === n.id) }
export const empName = (s, id) => s.employees.find((e) => e.id === id)?.name || ''
// Nama yang tampil untuk langkah HR di approval line: pengaturan Setup Aktivitas › Approval, bila kosong = pemegang jabatan Human Capital/HR di Organisasi
export const hrName = (s) => (s.approvalHR?.nama || '').trim() || empName(s, (s.org?.nodes || []).find((n) => /human capital|\bhr\b/i.test(n.jabatan))?.emp) || 'Tim HR'
