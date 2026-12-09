// Lokasi untuk absensi: ambil titik GPS + hitung jarak ke lokasi kantor.
// GPS tetap bisa didapat tanpa sinyal data (satelit), hanya lebih lambat → timeout dibuat longgar.
export const distanceM = (a, b) => {
  const R = 6371000; const r = (x) => (x * Math.PI) / 180
  const dLat = r(b.lat - a.lat); const dLng = r(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.sqrt(h)))
}

// Lokasi kantor terdekat yang aktif + apakah di dalam radius
export function nearestOffice(pos, lokasi = []) {
  const act = lokasi.filter((l) => l.aktif && l.lat != null)
  if (!pos || !act.length) return null
  return act.map((l) => ({ ...l, jarak: distanceM(pos, l) })).sort((a, b) => a.jarak - b.jarak)[0]
}

// { lat, lng, acc, at, demo } | lempar error { code, text }
export function getPosition({ timeout = 15000, demoFallback = null } = {}) {
  return new Promise((ok, fail) => {
    const fallback = (code, text) => demoFallback ? ok({ ...demoFallback, demo: true, at: Date.now(), reason: text }) : fail({ code, text })
    if (typeof navigator === 'undefined' || !navigator.geolocation) return fallback('unsupported', 'Perangkat tidak mendukung GPS.')
    try {
      navigator.geolocation.getCurrentPosition(
        (g) => ok({ lat: +g.coords.latitude.toFixed(6), lng: +g.coords.longitude.toFixed(6), acc: Math.round(g.coords.accuracy || 0), at: g.timestamp || Date.now() }),
        (e) => fallback(e.code === 1 ? 'denied' : e.code === 3 ? 'timeout' : 'unavailable', e.code === 1 ? 'Izin lokasi ditolak. Aktifkan izin lokasi untuk Kirana di pengaturan HP.' : e.code === 3 ? 'GPS belum mengunci posisi. Coba ke area terbuka lalu ulangi.' : 'Lokasi tidak tersedia. Pastikan GPS/Lokasi HP menyala.'),
        { enableHighAccuracy: true, timeout, maximumAge: 30000 },
      )
    } catch (e) { fallback('error', 'Lokasi tidak bisa dibaca di tampilan ini.') }
  })
}

// Ambil koordinat dari link Google Maps / teks koordinat yang ditempel admin.
// Contoh yang dikenali: ".../place/...!3d-6.2454713!4d106.8444758", ".../@-6.2454713,106.8444758,17z", "?q=-6.24,106.84", "-6.2454713, 106.8444758".
// Link pendek (maps.app.goo.gl/...) tidak bisa dibaca dari browser: buka dulu linknya, lalu salin alamat lengkap dari address bar.
export function parseKoordinat(teks) {
  const t = decodeURIComponent(String(teks || '').trim())
  const ok = (a, b) => { const lat = +a, lng = +b; return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat: +lat.toFixed(7), lng: +lng.toFixed(7) } : null }
  let m = t.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/); if (m) return ok(m[1], m[2])
  m = t.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/); if (m) return ok(m[1], m[2])
  m = t.match(/[?&](?:q|query|ll|center)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/); if (m) return ok(m[1], m[2])
  m = t.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/); if (m) return ok(m[1], m[2])
  return null
}
export const isShortMapLink = (t) => /(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(String(t || ''))
