import { cekAkun, hashPw } from '../talent/services/akunBaru.js'
// Autentikasi. Prototipe: akun demo per peran (dicek di perangkat). Rilis: ganti isi signIn dengan Firebase Auth
// (signInWithEmailAndPassword) lalu baca peran dari custom claims / dokumen users di Firestore.
export const DEMO_ACCOUNTS = {
  superadmin: { email: 'superadmin@kirana.id', password: 'kirana123', nama: 'Rani Wijaya' },
  admin: { email: 'admin@kirana.id', password: 'kirana123', nama: 'Dewi Lestari' },
  branch: { email: 'jakarta@kirana.id', password: 'kirana123', nama: 'Branch Jakarta Digital' },
  talent: { email: 'putri.amalia@contoh.id', password: 'putri123', nama: 'Putri Amalia' },
  mitra: { email: 'mitra@kirana.id', password: 'kirana123', nama: 'Mitra Karya Talenta' },
}
// Talent punya beberapa akun demo: karyawan aktif, pelamar (belum punya kontrak), dan kandidat yang sedang proses hiring
export const TALENT_ACCOUNTS = [
  { id: 'e5', email: 'putri.amalia@contoh.id', password: 'putri123', nama: 'Putri Amalia', ket: 'Karyawan aktif' },
  { id: 'p2', email: 'salsa.nabila@contoh.id', password: 'salsa123', nama: 'Salsa Nabila', ket: 'Pelamar, belum punya kontrak' },
  { id: 'p5', email: 'rendi.firmansyah@contoh.id', password: 'rendi123', nama: 'Rendi Firmansyah', ket: 'Sedang proses hiring' },
]
export const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim())

export async function signIn(role, email, password) {
  await new Promise((r) => setTimeout(r, 350))
  if (role === 'talent') {
    const t = TALENT_ACCOUNTS.find((a) => a.email.toLowerCase() === String(email).trim().toLowerCase() && a.password === password)
    if (t) return { ok: true, user: { role, id: t.id, email: t.email, nama: t.nama } }
    const a = await cekAkun(email, password) // akun yang didaftarkan sendiri di browser ini
    return a ? { ok: true, user: { role, id: a.id, email: a.email, nama: a.nama } } : { ok: false, error: 'E-mail atau password salah untuk peran ini.' }
  }
  const acc = DEMO_ACCOUNTS[role]
  if (!acc) return { ok: false, error: 'Peran tidak dikenal.' }
  if (acc.email.toLowerCase() !== String(email).trim().toLowerCase() || acc.password !== password) return { ok: false, error: 'E-mail atau password salah untuk peran ini.' }
  return { ok: true, user: { role, email: acc.email, nama: acc.nama } }
}

// ---------------------------------------------------------------------------------------------
// Akun resmi tim per peran (7 Des, permintaan Noona). Password TIDAK ditulis di kode (repo public):
// yang disimpan hanya sidik SHA-256 dari 'kirana:' + password. Rilis: pindah ke Firebase Auth + custom claims.
const H = '437c97cd9cf7ee0d3148747dc43ac2f48bf4f27afcbfa2e02c455e15abd99ad8'
export const TEAM_ACCOUNTS = [
  { email: 'root-kirana@yopmail.com', role: 'root', nama: 'Root Kirana' },
  { email: 'superadmin-kirana@yopmail.com', role: 'superadmin', nama: 'Rani Wijaya' },
  { email: 'admin-kirana@yopmail.com', role: 'admin', nama: 'Dewi Lestari' },
  { email: 'branch-kirana@yopmail.com', role: 'branch', nama: 'Branch Jakarta Digital' },
  { email: 'talent-kirana@yopmail.com', role: 'talent', id: 'e5', nama: 'Putri Amalia' },
  { email: 'mitra-kirana@yopmail.com', role: 'mitra', nama: 'Mitra Karya Talenta' },
].map((a) => ({ ...a, hash: H }))
const ROOT_DEMO = { email: 'root@kirana.id', password: 'kirana123' }

// Masuk cukup e-mail + password: peran dibaca dari akunnya (tidak perlu memilih peran)
export async function signInAny(email, password) {
  await new Promise((r) => setTimeout(r, 350))
  const e = String(email).trim().toLowerCase(); const fail = { ok: false, error: 'E-mail atau password salah.' }
  const team = TEAM_ACCOUNTS.find((a) => a.email === e)
  if (team) return team.hash === await hashPw(password) ? { ok: true, user: { role: team.role, id: team.id, email: team.email, nama: team.nama } } : fail
  if (e === ROOT_DEMO.email) return password === ROOT_DEMO.password ? { ok: true, user: { role: 'root', email: e, nama: 'Root' } } : fail
  const demo = Object.entries(DEMO_ACCOUNTS).find(([r, a]) => r !== 'talent' && a.email === e)
  if (demo) return demo[1].password === password ? { ok: true, user: { role: demo[0], email: e, nama: demo[1].nama } } : fail
  const t = TALENT_ACCOUNTS.find((a) => a.email.toLowerCase() === e)
  if (t) return t.password === password ? { ok: true, user: { role: 'talent', id: t.id, email: e, nama: t.nama } } : fail
  const a = await cekAkun(e, password)
  return a ? { ok: true, user: { role: 'talent', id: a.id, email: a.email, nama: a.nama } } : fail
}

// Portal (artifact) yang sedang dipakai: 'admin' = Root, Superadmin, Admin · 'public' = Branch, Talent, Mitra · 'all' = semua
export const PORTAL = typeof __PORTAL__ !== 'undefined' ? __PORTAL__ : 'all'
export const PORTAL_ROLES = { admin: ['root', 'superadmin', 'admin'], public: ['branch', 'talent', 'mitra'] }
// Sesi peran (web): dicatat saat login berhasil. Tanpa ini, halaman /app/<peran> tidak bisa dibuka langsung lewat URL.
const PERAN = 'kirana.peran'
export const setPeran = (role) => { try { if (role) localStorage.setItem(PERAN, role); else localStorage.removeItem(PERAN) } catch (e) { /* abaikan */ } }
export const getPeran = () => { try { return localStorage.getItem(PERAN) || '' } catch (e) { return '' } }
export const roleAllowed = (role) => PORTAL === 'all' || PORTAL_ROLES[PORTAL].includes(role)
