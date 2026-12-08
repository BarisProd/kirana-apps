// Akun yang didaftarkan sendiri lewat halaman Daftar (e-mail pribadi, Google, atau LinkedIn). v1.3.3
// PROTOTIPE: belum ada server. Akun & data lamaran disimpan di browser orang itu sendiri (localStorage),
// jadi bisa masuk lagi dari browser yang sama, tetapi BELUM terlihat oleh HR/Branch di perangkat lain.
// Rilis: ganti dengan Firebase Auth (createUserWithEmailAndPassword / provider Google & OIDC LinkedIn) + Firestore.
// Password tidak disimpan apa adanya: hanya sidik SHA-256 (tetap prototipe, bukan pengganti server).
import { update, getState } from '../../services/store.js'

const KEY = 'kirana.akunBaru'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const write = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)) } catch {} }
const norm = (e) => String(e || '').trim().toLowerCase()

export async function hashPw(pw) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kirana:' + pw)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('') }
  catch { let h = 0; for (const c of 'kirana:' + pw) h = (h * 31 + c.charCodeAt(0)) | 0; return 'x' + h }
}
export const akunByEmail = (email) => read().find((a) => a.email === norm(email))
export const newId = () => 'pr' + Date.now().toString(36)

// Simpan akun + salinan data pelamar (pool & lamaran) setelah api.registerCandidate
export async function simpanAkun({ id, email, nama, password, provider }) {
  const s = getState()
  const rec = { id, email: norm(email), nama, provider: provider || 'E-mail', hash: password ? await hashPw(password) : '',
    pool: s.pool.find((p) => p.id === id), cand: s.candidates.filter((c) => c.pool === id), dibuat: new Date().toISOString() }
  write([...read().filter((a) => a.email !== rec.email), rec])
}
// Masuk dengan e-mail & password akun buatan sendiri
export async function cekAkun(email, password) {
  const a = akunByEmail(email); if (!a || !a.hash) return null
  return a.hash === await hashPw(password) ? a : null
}
// Data pelamar dikembalikan ke store saat halaman dibuka (store demo selalu mulai dari data contoh)
if (typeof window !== 'undefined' && !window.KIRANA_APP) {
  const l = read()
  if (l.length) update((s) => { l.forEach((a) => {
    if (a.pool && !s.pool.some((p) => p.id === a.id)) s.pool.push(a.pool)
    ;(a.cand || []).forEach((c) => { if (!s.candidates.some((x) => x.id === c.id)) s.candidates.push(c) })
  }) })
}
