// Verifikasi wajah absen (revisi Noona 17 Des, mesin asli 22 Des):
// 1) Absen pertama kali → karyawan merekam wajah (foto acuan) + menyetujui pemrosesan data biometrik
// 2) HR menyetujui foto acuan di web Admin › Absensi › Verifikasi Wajah
// 3) Setiap absen berikutnya, selfie dicocokkan dengan foto acuan DI HP (tetap jalan saat offline). Tidak cocok → absen ditolak.
//
// MESIN: @vladmandic/human (MIT) dengan model BlazeFace + FaceMesh (MediaPipe, Apache-2.0) dan FaceRes (HSE, Apache-2.0).
// Model ada di folder models/ aplikasi (dibundel, bukan dari internet) → pencocokan tetap jalan tanpa sinyal.
// Library dimuat hanya saat dibutuhkan (dynamic import), jadi tidak memperlambat pembukaan aplikasi.
//
// Pratinjau artefak claude.ai (build.mjs, satu berkas HTML tanpa folder models/) memakai mesin 'prototipe':
// build itu men-set import.meta.env.VITE_FACE_ENGINE = 'prototipe'. Build Vite (APK, PWA, portal) selalu memakai mesin asli.
const ENV = import.meta.env || {}
export const FACE_ENGINE = ENV.VITE_FACE_ENGINE === 'prototipe' ? 'prototipe' : 'human'
export const FACE_REAL = FACE_ENGINE !== 'prototipe'
// Ambang kemiripan (0–1). Pembuat library: di atas 0,5 bisa dianggap orang yang sama. Kirana memakai 0,55 (sedikit lebih ketat).
export const FACE_MIN = 0.55

// Status foto acuan: null (belum rekam) | { foto, status: 'Menunggu' | 'Disetujui' | 'Ditolak', diajukan, diputuskan, oleh, catatan }
export const faceOf = (s, empId) => s.faceRef?.[empId] || null
// Mesin asli butuh gambar acuan. Data contoh lama (disetujui tanpa gambar) dianggap belum rekam wajah.
export const faceOK = (s, empId) => { const f = faceOf(s, empId); return f?.status === 'Disetujui' && (!FACE_REAL || !!f.foto) }

let humanP = null
function loadHuman() {
  if (!humanP) humanP = (async () => {
    const { default: Human } = await import('@vladmandic/human')
    const modelBasePath = new URL('models/', document.baseURI).href
    const conf = {
      modelBasePath, debug: false, cacheSensitivity: 0, warmup: 'none',
      face: { enabled: true, detector: { enabled: true, rotation: true, maxDetected: 3, minConfidence: 0.5, return: false },
        mesh: { enabled: true }, description: { enabled: true }, iris: { enabled: false }, emotion: { enabled: false },
        antispoof: { enabled: false }, liveness: { enabled: false }, attention: { enabled: false } },
      body: { enabled: false }, hand: { enabled: false }, object: { enabled: false }, gesture: { enabled: false }, segmentation: { enabled: false },
    }
    let h = new Human({ ...conf, backend: 'webgl' })
    try { await h.load(); await h.tf.ready() } catch (e) {
      // HP tanpa WebGL → CPU (lebih lambat, hasil sama)
      h = new Human({ ...conf, backend: 'cpu' }); await h.load(); await h.tf.ready()
    }
    return h
  })().catch((e) => { humanP = null; throw e })
  return humanP
}
// Muat mesin di belakang layar (dipanggil saat layar absen dibuka) supaya pencocokan terasa cepat
export const prepareFace = () => { if (FACE_REAL) loadHuman().catch(() => {}) }

const toImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Foto tidak bisa dibaca.')); i.src = src })

// Wajah di satu foto → { ada, jumlah, embedding, skor }
async function detect(src) {
  const h = await loadHuman(); const img = await toImg(src)
  const r = await h.detect(img)
  const faces = (r.face || []).filter((f) => (f.boxScore ?? f.score ?? 0) >= 0.5)
  if (!faces.length) return { ada: false, jumlah: 0 }
  const f = faces.slice().sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3])[0] // wajah terbesar (paling dekat kamera)
  return { ada: true, jumlah: faces.length, embedding: f.embedding ? Array.from(f.embedding) : null, skor: f.boxScore ?? f.score }
}

// Embedding foto acuan disimpan sementara (per foto) supaya absen berikutnya tidak menghitung ulang
const refCache = new Map()
const keyOf = (src) => src.length + ':' + src.slice(-64)
async function refEmbedding(refFoto) {
  const k = keyOf(refFoto); if (refCache.has(k)) return refCache.get(k)
  let e = null
  try { const raw = localStorage.getItem('kirana.faceRefEmb'); const o = raw ? JSON.parse(raw) : null; if (o?.k === k) e = o.e } catch { /* abaikan */ }
  if (!e) { const d = await detect(refFoto); e = d.embedding; if (e) { try { localStorage.setItem('kirana.faceRefEmb', JSON.stringify({ k, e })) } catch { /* abaikan */ } } }
  if (e) refCache.set(k, e)
  return e
}

const MSG = {
  noFace: 'Wajah tidak terdeteksi. Pastikan wajahmu menghadap kamera, terlihat penuh, dan cahaya cukup, lalu ulangi foto.',
  banyak: 'Terlihat lebih dari satu wajah. Foto sendiri saja, lalu ulangi.',
  noRef: 'Foto acuan wajahmu tidak bisa dipakai. Minta HR untuk meminta rekam ulang wajah.',
  mesin: 'Pemeriksa wajah belum siap di HP ini. Tutup lalu buka lagi aplikasinya, kemudian coba absen lagi.',
}

// Cek foto acuan sebelum dikirim ke HR → { ok, pesan }
export async function checkEnrollPhoto(foto) {
  if (!FACE_REAL) return { ok: true }
  try {
    const d = await detect(foto)
    if (!d.ada || !d.embedding) return { ok: false, pesan: MSG.noFace }
    if (d.jumlah > 1) return { ok: false, pesan: MSG.banyak }
    return { ok: true }
  } catch (e) { return { ok: false, pesan: MSG.mesin } }
}

// Selfie absen vs foto acuan → { cocok, skor, engine, pesan }
export async function matchFace(refFoto, foto) {
  if (!foto) return { cocok: false, skor: 0, engine: FACE_ENGINE, pesan: MSG.noFace }
  if (!FACE_REAL) { await new Promise((r) => setTimeout(r, 450)); return { cocok: true, skor: 0.86, engine: FACE_ENGINE } }
  if (!refFoto) return { cocok: false, skor: 0, engine: FACE_ENGINE, pesan: MSG.noRef }
  try {
    const ref = await refEmbedding(refFoto)
    if (!ref) return { cocok: false, skor: 0, engine: FACE_ENGINE, pesan: MSG.noRef }
    const d = await detect(foto)
    if (!d.ada || !d.embedding) return { cocok: false, skor: 0, engine: FACE_ENGINE, pesan: MSG.noFace }
    if (d.jumlah > 1) return { cocok: false, skor: 0, engine: FACE_ENGINE, pesan: MSG.banyak }
    const h = await loadHuman()
    const skor = Math.round(h.match.similarity(ref, d.embedding) * 100) / 100
    const cocok = skor >= FACE_MIN
    return { cocok, skor, engine: FACE_ENGINE, pesan: cocok ? '' : 'Wajah tidak cocok dengan foto acuan. Pastikan wajahmu terlihat jelas dengan cahaya cukup, lalu ulangi foto.' }
  } catch (e) { return { cocok: false, skor: 0, engine: FACE_ENGINE, pesan: MSG.mesin } }
}
