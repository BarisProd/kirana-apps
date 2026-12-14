import { cekAkun, hashPw } from './akunBaru.js'
// Autentikasi Talent. Prototipe: akun demo dicek di perangkat.
// Rilis: ganti isi signIn dengan Firebase Auth (signInWithEmailAndPassword) dan ambil id talent dari dokumen users di Firestore.
// Akun demo: karyawan aktif, pelamar (belum punya kontrak), dan kandidat yang sedang proses hiring.
export const TALENT_ACCOUNTS = [
  { id: 'e5', email: 'putri.amalia@contoh.id', password: 'putri123', nama: 'Putri Amalia', ket: 'Karyawan aktif' },
  { id: 'p2', email: 'salsa.nabila@contoh.id', password: 'salsa123', nama: 'Salsa Nabila', ket: 'Pelamar, belum punya kontrak' },
  { id: 'p5', email: 'rendi.firmansyah@contoh.id', password: 'rendi123', nama: 'Rendi Firmansyah', ket: 'Sedang proses hiring' },
  // 9 Des: tiap akun uji coba punya data karyawan sendiri (Jakarta HQ / Bandung / Palangkaraya)
  { id: 'e0', email: 'annisa.rahma@contoh.id', password: 'annisa123', nama: 'Annisa Rahma', ket: 'PT. Metranet Bandung · Product Designer' },
  { id: 'e24', email: 'eko.purnomo@contoh.id', password: 'eko123', nama: 'Eko Purnomo', ket: 'PT. Metranet Bandung · Staff HR' },
  { id: 'e25', email: 'ani.suryadi@contoh.id', password: 'ani123', nama: 'Ani Suryadi', ket: 'PT. Metranet Palangkaraya · Staff Operasional' },
  ...[['e18', 'rizki'], ['e19', 'fina'], ['e20', 'bagas'], ['e21', 'andri'], ['e22', 'agiet'], ['e23', 'listya']].map(([id, n]) => ({ id, email: n + '@contoh.id', password: n + '123', nama: n[0].toUpperCase() + n.slice(1), ket: 'PT. Metranet Jakarta HQ' })),
]
export const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim())

export async function signIn(email, password) {
  await new Promise((r) => setTimeout(r, 350))
  const t = TALENT_ACCOUNTS.find((a) => a.email.toLowerCase() === String(email).trim().toLowerCase() && a.password === password)
  if (t) return { ok: true, user: { role: 'talent', id: t.id, email: t.email, nama: t.nama, pilot: !!t.pilot } }
  // Akun tim talent-kirana@yopmail.com (password hanya disimpan sebagai sidik SHA-256)
  if (String(email).trim().toLowerCase() === 'talent-kirana@yopmail.com') return (await hashPw(password)) === '437c97cd9cf7ee0d3148747dc43ac2f48bf4f27afcbfa2e02c455e15abd99ad8' ? { ok: true, user: { role: 'talent', id: 'e5', email: 'talent-kirana@yopmail.com', nama: 'Putri Amalia' } } : { ok: false, error: 'E-mail atau password salah.' }
  const a = await cekAkun(email, password) // akun yang didaftarkan sendiri di browser ini
  return a ? { ok: true, user: { role: 'talent', id: a.id, email: a.email, nama: a.nama } } : { ok: false, error: 'E-mail atau password salah.' }
}

// Akun demo boleh memakai password pendek (mis. '123'); akun lain tetap minimal 6 karakter
export const isDemoEmail = (email) => TALENT_ACCOUNTS.some((a) => a.email.toLowerCase() === String(email).trim().toLowerCase())
