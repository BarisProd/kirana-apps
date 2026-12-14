// Dwibahasa Indonesia / English — tahap 1 (9 Des 2026).
// Cara kerja: kamus frasa UI (src/i18n/en.js) diterapkan ke teks yang tampil di layar (text node + placeholder/aria-label/title).
// - Hanya teks yang PERSIS ada di kamus yang diterjemahkan → data isian pengguna (nama, alasan, isi pesan) tidak ikut berubah.
// - Teks asli disimpan, jadi kembali ke Bahasa Indonesia langsung pulih tanpa muat ulang.
// - Pilihan bahasa disimpan di perangkat (localStorage "kirana.lang").
// Tahap 2: halaman detail admin yang belum ada di kamus.
import { useSyncExternalStore } from 'react'
import { DICT, PATTERNS, MONTHS, DAYS } from '../i18n/en.js'

const LS = 'kirana.lang'
let lang = (() => { try { return localStorage.getItem(LS) === 'en' ? 'en' : 'id' } catch (e) { return 'id' } })()
const subs = new Set()
export const getLang = () => lang
export const subscribeLang = (fn) => { subs.add(fn); return () => subs.delete(fn) }
export const useLang = () => useSyncExternalStore(subscribeLang, getLang, getLang)
export function setLang(l) {
  lang = l === 'en' ? 'en' : 'id'
  try { localStorage.setItem(LS, lang) } catch (e) { /* abaikan */ }
  document.documentElement.lang = lang
  apply(); subs.forEach((fn) => fn())
}
// Terjemahan langsung di kode (mis. teks toast): t('Simpan') → 'Save' saat EN
export const t = (s) => (lang === 'en' ? tr(s) ?? s : s)

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT'])
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt']
const txt = new WeakMap() // text node → { src, out }
const att = new WeakMap() // element → { [attr]: { src, out } }

const MON_RE = new RegExp(`\\b(\\d{1,2}) (${Object.keys(MONTHS).join('|')})\\b`, 'g')
const DAY_RE = new RegExp(`\\b(${Object.keys(DAYS).join('|')})\\b`, 'g')
function tr(src, el) {
  const s = src.trim(); if (!s || !/[A-Za-z]/.test(s)) return null
  const lead = src.slice(0, src.indexOf(s[0])); const tail = src.slice(src.lastIndexOf(s[s.length - 1]) + 1)
  let out = DICT[s]; if (typeof out === 'function') out = out(el)
  if (out == null) for (const [re, rep] of PATTERNS) { if (re.test(s)) { out = s.replace(re, rep); break } }
  if (out == null) { // tanggal & nama hari di dalam teks (mis. "Rabu, 9 Des 2026")
    const d = s.replace(MON_RE, (m, n, b) => `${n} ${MONTHS[b]}`).replace(DAY_RE, (m) => DAYS[m])
    if (d !== s) out = d
  }
  return out == null ? null : lead + out + tail
}
const skipEl = (el) => !el || SKIP.has(el.nodeName) || el.closest?.('[data-noi18n],[contenteditable="true"],.msg-body,.wa-bubble,.rt-view,.ql-editor')

function doText(n) {
  const rec = txt.get(n)
  if (rec && n.data === rec.out) { if (lang === 'id') { n.data = rec.src; txt.delete(n) } return }
  if (lang === 'id') return
  const p = n.parentElement; if (skipEl(p)) return
  const out = tr(n.data, p); if (out == null || out === n.data) return
  txt.set(n, { src: n.data, out }); n.data = out
}
function doAttrs(el) {
  if (!el || el.nodeName === 'SCRIPT' || el.nodeName === 'STYLE' || el.closest?.('[data-noi18n]')) return
  let rec = att.get(el)
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue
    const v = el.getAttribute(a); const r = rec?.[a]
    if (r && v === r.out) { if (lang === 'id') { el.setAttribute(a, r.src); delete rec[a] } continue }
    if (lang === 'id') continue
    const out = tr(v, el); if (out == null || out === v) continue
    rec = rec || {}; rec[a] = { src: v, out }; att.set(el, rec); el.setAttribute(a, out)
  }
}
function walk(root) {
  if (!root) return
  if (root.nodeType === 3) return doText(root)
  if (root.nodeType !== 1) return
  doAttrs(root)
  if (SKIP.has(root.nodeName)) return
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  let n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n) }
}
let obs = null; let busy = false
function apply() { busy = true; try { walk(document.body) } finally { busy = false } }
export function initI18n() {
  if (typeof document === 'undefined' || obs) return
  document.documentElement.lang = lang
  obs = new MutationObserver((list) => {
    if (busy || lang === 'id') return
    busy = true
    try { for (const m of list) { if (m.type === 'characterData') doText(m.target); else if (m.type === 'attributes') doAttrs(m.target); else m.addedNodes.forEach(walk) } } finally { busy = false }
  })
  const start = () => { obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS }); if (lang === 'en') apply() }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start)
}
