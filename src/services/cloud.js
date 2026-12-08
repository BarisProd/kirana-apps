// Sinkron data ke Firebase (Cloud Firestore) supaya semua portal (Admin, Public, App) memakai data yang SAMA.
// Aktif hanya jika VITE_DATA_SOURCE=firestore dan konfigurasi VITE_FIREBASE_* terisi (lihat docs/FIREBASE.md).
// Tanpa itu, aplikasi tetap mode demo (data di memori) — perilaku artefak claude.ai tidak berubah.
//
// Cara simpan: tiap "koleksi" state (jobs, leaves, events, ...) = 1 dokumen di
//   kirana/{tenant}/state/{nama}           → { v, n, at }   (header: versi & jumlah potongan)
//   kirana/{tenant}/state/{nama}~{v}~{i}   → { d }          (potongan JSON, maks ~900 KB per dokumen)
// JSON disimpan sebagai teks karena Firestore tidak menerima array di dalam array.
import { config, isFirebaseConfigured } from './config.js'

const LOKAL = new Set(['myBranch', 'talentDemo', 'talentOverride']) // pilihan tampilan per perangkat, tidak disinkron
const CHUNK = 900 * 1024
export const cloudOn = () => config.dataSource === 'firestore' && isFirebaseConfigured()

export async function startCloud({ getState, setKeys, subscribe, onStatus = () => {} }) {
  if (!cloudOn()) return false
  onStatus('menghubungkan')
  const [{ initializeApp }, fs, { getAuth, signInAnonymously }] = await Promise.all([import('firebase/app'), import('firebase/firestore'), import('firebase/auth')])
  const { getFirestore, collection, doc, getDocs, onSnapshot, writeBatch, serverTimestamp } = fs
  const app = initializeApp(config.firebase)
  await signInAnonymously(getAuth(app)) // aturan Firestore mewajibkan login (lihat firestore.rules)
  const db = getFirestore(app)
  const col = collection(db, 'kirana', config.tenant || 'demo', 'state')
  const last = {} // nama → JSON terakhir yang sudah sama dengan server
  const ver = {} // nama → versi header terakhir

  const rakit = (docs) => {
    const map = new Map(docs.map((d) => [d.id, d.data()])); const out = {}
    for (const [id, h] of map) {
      if (id.includes('~') || !h || !h.n) continue
      const parts = []; for (let i = 0; i < h.n; i++) { const c = map.get(`${id}~${h.v}~${i}`); if (!c) { parts.length = 0; break } parts.push(c.d) }
      if (parts.length === h.n) out[id] = { v: h.v, json: parts.join('') }
    }
    return out
  }
  const kirim = async (keys) => {
    const st = getState()
    for (const k of keys) {
      const json = JSON.stringify(st[k] ?? null); if (last[k] === json) continue
      const v = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); const n = Math.max(1, Math.ceil(json.length / CHUNK))
      const b = writeBatch(db)
      for (let i = 0; i < n; i++) b.set(doc(col, `${k}~${v}~${i}`), { d: json.slice(i * CHUNK, (i + 1) * CHUNK) })
      b.set(doc(col, k), { v, n, at: serverTimestamp() })
      // hapus potongan versi lama
      if (ver[k]) for (let i = 0; i < (ver[k].n || 1); i++) b.delete(doc(col, `${k}~${ver[k].v}~${i}`))
      await b.commit(); last[k] = json; ver[k] = { v, n }
    }
  }

  // 1) Muat data awal. Server kosong → unggah data contoh sebagai titik awal.
  const awal = rakit((await getDocs(col)).docs)
  if (!Object.keys(awal).length) { onStatus('mengunggah data awal'); await kirim(Object.keys(getState()).filter((k) => !LOKAL.has(k))) }
  else {
    const patch = {}; for (const [k, x] of Object.entries(awal)) { if (LOKAL.has(k)) continue; patch[k] = JSON.parse(x.json); last[k] = x.json; ver[k] = { v: x.v, n: Math.max(1, Math.ceil(x.json.length / CHUNK)) } }
    setKeys(patch)
  }

  // 2) Perubahan dari perangkat lain → masuk ke state lokal
  onSnapshot(col, (qs) => {
    if (qs.metadata.hasPendingWrites) return
    const masuk = rakit(qs.docs); const patch = {}
    for (const [k, x] of Object.entries(masuk)) { if (LOKAL.has(k) || last[k] === x.json) continue; patch[k] = JSON.parse(x.json); last[k] = x.json; ver[k] = { v: x.v, n: Math.max(1, Math.ceil(x.json.length / CHUNK)) } }
    if (Object.keys(patch).length) setKeys(patch)
    onStatus('tersambung')
  }, () => onStatus('gagal'))

  // 3) Perubahan lokal → kirim ke server (dikumpulkan 800 ms supaya hemat tulis)
  let t = null
  subscribe(() => { clearTimeout(t); t = setTimeout(() => { kirim(Object.keys(getState()).filter((k) => !LOKAL.has(k))).catch(() => onStatus('gagal')) }, 800) })
  onStatus('tersambung')
  return true
}
