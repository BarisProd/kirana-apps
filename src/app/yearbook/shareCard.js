// Kirana Yearbook — kartu Story 1080 × 1920 (digambar di canvas: pratinjau = hasil ekspor, tanpa navigasi aplikasi)
// Desain ulang 10 Des 2026: latar "yearbook neww" + semua isi hanya di area ungu (ZONES). Font: Bricolage Grotesque + Plus Jakarta Sans.
// Unduh/bagikan: Capacitor Share di APK, Web Share di PWA, fallback unduh.
import { Share } from '@capacitor/share'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { BG, OBJ, CHAR, ZONES, BG_W, BG_H } from './assets.js'
import { PERSONAS, quoteOf } from './yearbookData.js'

export const W = 1080; export const H = 1920
// Area aman Story: atas 250 px & bawah 340 px tertutup UI Instagram/WhatsApp
const SAFE_T = 250; const SAFE_B = H - 340
const C = { teal: '#09584F', yellow: '#FFDA26', ivory: '#F4F3E9', olive: '#B7CA87', chrome: '#C4CDCC', forest: '#123D35', mute: '#22302c' }
const HD = '"Bricolage Grotesque", "Poppins", system-ui, sans-serif'
const TX = '"Plus Jakarta Sans", "Nunito", system-ui, sans-serif'
// Zona dalam piksel kanvas: pusat, ukuran, sudut. inZ() memutar & memotong kanvas mengikuti area ungu,
// lalu menggambar di koordinat lokal zona (0,0 = pojok kiri atas zona) — isi tidak pernah keluar area.
// Template 534×971 diskalakan seragam menutup 1080×1920 (sisa ±22 px atas & bawah terpotong) — tanpa distorsi
const BGH = W * BG_H / BG_W; const BGY = (H - BGH) / 2
const zpx = (bg, i) => { const [cx, cy, w, h, a = 0] = ZONES[bg][i]; return { cx: cx / 100 * W, cy: BGY + cy / 100 * BGH, w: w / 100 * W, h: h / 100 * BGH, a } }
function inZ(ctx, bg, i, fn) {
  const z = zpx(bg, i); ctx.save(); ctx.translate(z.cx, z.cy); ctx.rotate(z.a * Math.PI / 180)
  ctx.beginPath(); ctx.rect(-z.w / 2, -z.h / 2, z.w, z.h); ctx.clip(); ctx.translate(-z.w / 2, -z.h / 2)
  fn({ x: 0, y: 0, w: z.w, h: z.h, top: z.cy - z.h / 2, bottom: z.cy + z.h / 2 }); ctx.restore()
}

// ── Font: @fontsource (build Vite, offline) + Google Fonts (variabel, termasuk sumbu lebar). Ditunggu sebelum ekspor ──
let fontsP = null
export function loadFonts() {
  if (fontsP) return fontsP
  const want = ['800 40px "Bricolage Grotesque"', '700 40px "Bricolage Grotesque"', '400 40px "Plus Jakarta Sans"', '500 40px "Plus Jakarta Sans"', '600 40px "Plus Jakarta Sans"', '700 40px "Plus Jakarta Sans"']
  // check() bernilai true bila family belum dideklarasikan sama sekali → cek keberadaan FontFace yang sudah termuat
  const has = (fam) => [...(document.fonts || [])].some((f) => f.family.replace(/["']/g, '') === fam && f.status === 'loaded')
  const ok = () => has('Bricolage Grotesque') && has('Plus Jakarta Sans')
  fontsP = (async () => {
    try {
      if (!document.getElementById('yb-gfonts')) {
        const l = document.createElement('link'); l.id = 'yb-gfonts'; l.rel = 'stylesheet'
        l.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap'
        document.head.appendChild(l)
        await new Promise((r) => { l.onload = r; l.onerror = r; setTimeout(r, 4000) })
      }
      await Promise.race([Promise.all(want.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 4000))])
    } catch (e) { /* font cadangan sistem dipakai */ }
    return ok()
  })()
  return fontsP
}

const imgCache = new Map()
const img = (src) => { if (!imgCache.has(src)) imgCache.set(src, new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src })); return imgCache.get(src) }
function font(ctx, w, size, fam, stretch = 'normal') { ctx.font = `${w} ${size}px ${fam}`; try { ctx.fontStretch = stretch } catch (e) { /* lama */ } }
function fit(ctx, s, maxW, w, size, fam, min = 18, stretch) { let fs = size; font(ctx, w, fs, fam, stretch); while (ctx.measureText(s).width > maxW && fs > min) { fs -= 2; font(ctx, w, fs, fam, stretch) } return fs }
function lines(ctx, s, maxW) { const ws = String(s).split(' '); const out = []; let cur = ''; ws.forEach((x) => { const t = cur ? cur + ' ' + x : x; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = x } else cur = t }); if (cur) out.push(cur); return out }
// Paragraf yang mengecil sampai muat di kotak (maks. baris)
function para(ctx, s, x, y, maxW, maxH, { w = 400, size = 34, fam = TX, color = C.forest, align = 'left', lh = 1.4, min = 18 } = {}) {
  let fs = size; let ls
  for (;;) { font(ctx, w, fs, fam); ls = lines(ctx, s, maxW); if (ls.length * fs * lh <= maxH || fs <= min) break; fs -= 2 }
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'
  const ax = align === 'center' ? x + maxW / 2 : align === 'right' ? x + maxW : x
  ls.forEach((l, i) => ctx.fillText(l, ax, y + fs + i * fs * lh - fs * (lh - 1) / 2))
  return ls.length * fs * lh
}
function txt(ctx, s, x, y, { w = 600, size = 30, fam = TX, color = C.forest, align = 'left', ls = 0, stretch } = {}) { font(ctx, w, size, fam, stretch); try { ctx.letterSpacing = `${ls}px` } catch (e) { /* lama */ } ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); try { ctx.letterSpacing = '0px' } catch (e) { /* lama */ } }
// Angka/judul 3D: ekstrusi berlapis
function ext(ctx, s, x, y, { size, color = C.teal, side = '#073f38', depth = 8, align = 'left', stretch = 'condensed', w = 800 }) {
  font(ctx, w, size, HD, stretch); ctx.textAlign = align; ctx.textBaseline = 'alphabetic'
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = depth + 4; ctx.fillStyle = side; ctx.fillText(s, x, y + depth); ctx.restore()
  for (let i = depth; i > 0; i--) { ctx.fillStyle = side; ctx.fillText(s, x, y + i) }
  ctx.fillStyle = color; ctx.fillText(s, x, y)
}
function contain(ctx, im, x, y, w, h, { align = 'center', valign = 'bottom', shadow = true } = {}) {
  if (!im) return null; const r = Math.min(w / im.width, h / im.height); const iw = im.width * r; const ih = im.height * r
  const ix = align === 'left' ? x : align === 'right' ? x + w - iw : x + (w - iw) / 2; const iy = valign === 'top' ? y : valign === 'middle' ? y + (h - ih) / 2 : y + h - ih
  ctx.save(); if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 12 } ctx.drawImage(im, ix, iy, iw, ih); ctx.restore(); return { x: ix, y: iy, w: iw, h: ih }
}
function burst(ctx, cx, cy, r, color) {
  ctx.save(); const g = ctx.createRadialGradient(cx, cy, r * .2, cx, cy, r); g.addColorStop(0, color + 'cc'); g.addColorStop(1, color + '00')
  ctx.beginPath(); for (let a = 0; a < 40; a++) { const t0 = a / 40 * Math.PI * 2; const t1 = (a + .5) / 40 * Math.PI * 2; ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, t0, t1) } ctx.fillStyle = g; ctx.fill(); ctx.restore()
}

// Baris statistik yang dipilih karyawan (hanya yang memenuhi syarat)
export function statItems(st, tg, en) {
  const L = (a, b) => (en ? b : a); const out = []
  if (tg.days && st.present) out.push([String(st.present), L('hari kerja tercatat', 'workdays recorded')])
  if (tg.ontime && st.onTimePct >= 0.9) out.push([`${Math.round(st.onTimePct * 100)}%`, L('absen tepat waktu', 'on-time attendance')])
  if (tg.leave && st.leaveDays) out.push([String(st.leaveDays), L('hari untuk recharge', 'days to recharge')])
  if (tg.career) out.push([st.newJoiner ? '01' : String(st.yrs || st.months), st.newJoiner ? L('babak pertama', 'first chapter') : st.yrs ? L('tahun bersama', st.yrs === 1 ? 'year with us' : 'years with us') : L('bulan bersama', 'months with us')])
  return out
}

export async function drawCard(canvas, { st, tpl = 'persona', tg, char, en, year }) {
  await loadFonts()
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d'); const L = (a, b) => (en ? b : a)
  const P = PERSONAS[st.persona]; const first = (st.e.name || '').split(' ')[0]
  const bgKey = tpl === 'persona' ? 'p5' : tpl === 'scrapbook' ? 'p12' : 'p3'
  const [bg, ch, badge] = await Promise.all([img(BG[bgKey]), img(CHAR[char || P.char]), img(OBJ[P.badge])])
  const stats = statItems(st, tg, en); const quote = quoteOf(st, en)
  const head = tg.name ? L(`Era-nya ${first}.`, `${first}'s era.`) : 'My Year. My Era.'
  ctx.clearRect(0, 0, W, H); if (bg) ctx.drawImage(bg, 0, BGY, W, BGH)
  const tag = `#KiranaYearbook · ${L('dibuat dengan Kirana', 'made with Kirana')}`

  if (tpl === 'persona') inZ(ctx, 'p5', 0, (z) => { // A · Persona Edition — kartu bertab
    const px = 52; const x = px; const w = z.w - px * 2
    let y = 70
    txt(ctx, `KIRANA YEARBOOK ${year}`, x, y, { w: 700, size: 26, color: C.teal, ls: 5 })
    txt(ctx, 'MY YEAR. MY ERA.', x + w, y, { w: 600, size: 22, color: C.mute, ls: 3, align: 'right' })
    y += 22; ctx.fillStyle = C.teal; ctx.fillRect(x, y, w, 3); y += 30
    if (tg.name) { const fs = fit(ctx, head, w, 700, 70, HD); txt(ctx, head, x, y + fs * .9, { w: 700, size: fs, fam: HD, color: C.forest }); y += fs + 14 }
    // ukur blok bawah dulu, karakter mengisi sisa ruang (proporsional)
    font(ctx, 500, 34, TX); const qLines = tg.quote ? Math.min(3, lines(ctx, `“${quote}”`, w - 40).length) : 0
    const bottomH = (tg.persona ? (en ? 118 : 156) : 0) + qLines * 47 + (qLines ? 18 : 0) + (stats.length ? 130 : 0) + 56
    const artH = Math.max(260, z.h - 10 - bottomH - y)
    burst(ctx, x + w / 2, y + artH * .52, Math.min(w, artH) * .6, P.color)
    contain(ctx, ch, x, y, w, artH - 34)
    y += artH + 10 // jarak lega (±44 px) antara karakter dan nama persona
    if (tg.persona) { const fs = fit(ctx, P.name, w, 800, 108, HD, 40, 'semi-condensed'); ext(ctx, P.name, x + w / 2, y + fs * .82, { size: fs, align: 'center', stretch: 'semi-condensed', depth: 7 }); y += fs + 12
      if (!en) { txt(ctx, P.id.toUpperCase(), x + w / 2, y + 28, { w: 600, size: 24, color: C.mute, ls: 4, align: 'center' }); y += 44 } else y += 10 }
    if (qLines) { y += para(ctx, `“${quote}”`, x + 20, y, w - 40, qLines * 47 + 4, { w: 500, size: 34, align: 'center', lh: 1.38 }) + 18 }
    if (stats.length) { const cw = w / stats.length; stats.forEach(([v, l], k) => { const cx = x + cw * k + cw / 2; const fs = fit(ctx, v, cw - 16, 800, 64, HD, 28, 'condensed'); txt(ctx, v, cx, y + fs * .85, { w: 800, size: fs, fam: HD, color: C.teal, align: 'center', stretch: 'condensed' }); para(ctx, l, cx - cw / 2 + 8, y + fs + 4, cw - 16, 56, { w: 500, size: 22, align: 'center', color: C.mute, lh: 1.2 }) }) }
    txt(ctx, tag, x + w / 2, z.h - 30, { w: 600, size: 22, color: C.teal, align: 'center', ls: 1 })
  })
  else if (tpl === 'scrapbook') { // B · Scrapbook Edition — kertas berlapis, tiap kertas punya sudutnya sendiri
    inZ(ctx, 'p12', 0, (z) => { const x = 36; const w = z.w - 72
      txt(ctx, `KIRANA YEARBOOK ${year}`, x, 46, { w: 700, size: 24, color: C.teal, ls: 5 })
      const fs = fit(ctx, head, w, 800, 84, HD, 36, 'semi-condensed'); ext(ctx, head, x, 64 + fs * .82, { size: fs, stretch: 'semi-condensed', depth: 5, color: C.forest, side: '#a9b48a' }) })
    inZ(ctx, 'p12', 1, (z) => { const x = 36; const w = z.w - 72
      if (tg.persona) { const f2 = fit(ctx, P.name, w - 32, 800, 56, HD, 26, 'semi-condensed'); const pw = ctx.measureText(P.name).width + 32; ctx.fillStyle = P.color; ctx.beginPath(); ctx.roundRect(x - 4, 22, pw, f2 + 26, 12); ctx.fill(); txt(ctx, P.name, x + 12, 22 + f2 * .92 + 8, { w: 800, size: f2, fam: HD, color: C.forest, stretch: 'semi-condensed' })
        if (!en) txt(ctx, P.id.toUpperCase(), x, 22 + f2 + 62, { w: 600, size: 22, color: C.mute, ls: 4 }) }
      else txt(ctx, 'MY YEAR. MY ERA.', x, 70, { w: 700, size: 34, color: C.teal, ls: 4 }) })
    inZ(ctx, 'p12', 2, (z) => { if (tg.quote) para(ctx, `“${quote}”`, 32, 14, z.w - 56, z.h - 24, { w: 600, size: 30, lh: 1.3, color: C.forest, min: 18 }) })
    inZ(ctx, 'p12', 5, (z) => { contain(ctx, ch, 20, 16, z.w - 40, z.h - 76); txt(ctx, `${tg.name ? first + ', ' : ''}${year} ✦`, z.w / 2, z.h - 24, { w: 600, size: 26, color: C.teal, align: 'center' }) })
    inZ(ctx, 'p12', 3, (z) => { const x = 24; const w = z.w - 48; let y = 24
      if (stats.length) stats.forEach(([v, l]) => { const fs = fit(ctx, v, w, 800, 76, HD, 30, 'condensed'); txt(ctx, v, x, y + fs * .85, { w: 800, size: fs, fam: HD, color: C.teal, stretch: 'condensed' }); y += fs + 2; y += para(ctx, l, x, y, w, 62, { w: 500, size: 22, color: C.mute, lh: 1.25 }) + 22 })
      else { const r = contain(ctx, badge, x, y, w, Math.min(w, 200), { valign: 'top' }); y += (r ? r.h : 0) + 24; para(ctx, P.desc[en ? 1 : 0], x, y, w, z.h - y - 20, { w: 600, size: 30, lh: 1.3, color: C.forest, min: 22 }) } })
    inZ(ctx, 'p12', 4, (z) => { txt(ctx, '#KiranaYearbook', 28, z.h / 2 + 4, { w: 800, size: 38, fam: HD, color: C.teal }); font(ctx, 800, 38, HD); const hw = ctx.measureText('#KiranaYearbook').width; txt(ctx, L('dibuat dengan Kirana', 'made with Kirana'), 28 + hw + 18, z.h / 2 + 2, { w: 500, size: 22, color: C.mute }) })
  } else inZ(ctx, 'p3', 0, (z) => { // C · Stats Edition — buku spiral, angka jadi pusat perhatian
    const x = 48; const w = z.w - 96
    let y = Math.max(40, SAFE_T + 20 - z.top)
    txt(ctx, `MY YEAR AT A GLANCE · ${year}`, x, y + 22, { w: 700, size: 22, color: C.teal, ls: 4 }); y += 44
    const hd2 = tg.name ? first : 'My Year.'; const fs = fit(ctx, hd2, w, 800, 150, HD, 60, 'condensed'); ext(ctx, hd2, x, y + fs * .82, { size: fs, stretch: 'condensed', depth: 8 }); y += fs * .95
    if (tg.persona) { const f2 = fit(ctx, P.name, w - 40, 700, 40, HD, 22); font(ctx, 700, f2, HD); const pw = ctx.measureText(P.name).width + 40; ctx.fillStyle = P.color; ctx.beginPath(); ctx.roundRect(x, y, pw, f2 + 24, 40); ctx.fill(); txt(ctx, P.name, x + 20, y + f2 * .9 + 12, { w: 700, size: f2, fam: HD, color: C.forest }); y += f2 + 50 }
    const list = stats.length ? stats : [['✦', L('pilih data di Atur Story', 'choose data in Customize')]]
    const bottomLimit = Math.min(z.h, SAFE_B + 60 - z.top) - 70
    const rowH = Math.min(190, (bottomLimit - y - 260) / list.length)
    list.forEach(([v, l]) => { ctx.fillStyle = 'rgba(18,61,53,.18)'; ctx.fillRect(x, y, w, 2); const vs = fit(ctx, v, w * .55, 800, Math.min(140, rowH * .78), HD, 36, 'condensed'); txt(ctx, v, x, y + vs * .9 + 12, { w: 800, size: vs, fam: HD, color: C.teal, stretch: 'condensed' }); font(ctx, 800, vs, HD, 'condensed'); const vw = ctx.measureText(v).width + 24; para(ctx, l, x + vw, y + 12 + Math.max(0, (vs * .9 - 64) / 2), w - vw, Math.min(rowH - 20, 80), { w: 600, size: 28, color: C.forest, lh: 1.25 }); y += rowH })
    ctx.fillStyle = 'rgba(18,61,53,.18)'; ctx.fillRect(x, y, w, 2); y += 24
    // kutipan selebar kolom, lalu karakter mengisi seluruh sisa ruang (tidak ada area kosong)
    if (tg.quote) y += para(ctx, `“${quote}”`, x, y, w, 150, { w: 500, size: 34, lh: 1.38 }) + 16
    contain(ctx, ch, x, y, w, Math.max(120, bottomLimit - y), { align: 'right' })
    txt(ctx, tag, x, bottomLimit + 46, { w: 600, size: 22, color: C.teal, ls: 1 })
  })
  return canvas
}

// ── Unduh & bagikan ─────────────────────────────────────────────────
const NATIVE = () => !!window.Capacitor?.isNativePlatform?.()
const toBlob = (c) => new Promise((r) => c.toBlob(r, 'image/png'))
const b64 = (blob) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(blob) })
export const TARGETS = [['instagram', 'Instagram Story'], ['facebook', 'Facebook Story'], ['whatsapp', 'WhatsApp Story'], ['tiktok', 'TikTok Story']]

export async function downloadCard(canvas, name) {
  const blob = await toBlob(canvas); const file = `${name}.png`
  if (NATIVE() && Filesystem) {
    try { await Filesystem.writeFile({ path: `Kirana/${file}`, data: await b64(blob), directory: Directory.Documents, recursive: true }); return { ok: true, where: 'Documents/Kirana' } } catch (e) { /* lanjut ke menu bagikan */ }
    return shareCard(canvas, name, null)
  }
  try { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return { ok: true, where: 'download' } } catch (e) { return { ok: false } }
}

// target: instagram | facebook | whatsapp | tiktok | null (lainnya). Membuka menu bagikan sistem dengan gambar Story;
// karyawan memilih aplikasinya (Instagram › Story, WhatsApp › Status, dst.). Tanpa dukungan berbagi → gambar diunduh.
export async function shareCard(canvas, name, target, en) {
  const blob = await toBlob(canvas); const file = `${name}.png`
  const text = '#KiranaYearbook · My Year. My Era.'
  const label = TARGETS.find(([k]) => k === target)?.[1]
  if (NATIVE() && Share && Filesystem) {
    try {
      const r = await Filesystem.writeFile({ path: file, data: await b64(blob), directory: Directory.Cache })
      await Share.share({ title: 'Kirana Yearbook', text, files: [r.uri], dialogTitle: label ? (en ? `Share to ${label}` : `Bagikan ke ${label}`) : (en ? 'Share my Yearbook' : 'Bagikan Yearbook-ku') })
      return { ok: true, via: 'native' }
    } catch (e) { if (/cancel/i.test(e?.message || '')) return { ok: false, cancel: true } }
  }
  try {
    const f = new File([blob], file, { type: 'image/png' })
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: 'Kirana Yearbook', text }); return { ok: true, via: 'web' } }
  } catch (e) { if (e?.name === 'AbortError') return { ok: false, cancel: true } }
  const d = await downloadCard(canvas, name); return { ok: d.ok, via: 'download' }
}
