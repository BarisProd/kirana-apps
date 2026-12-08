// Format pesan ala WhatsApp → HTML aman (teks di-escape dulu).
// _miring_  *tebal*  ~coret~  ```monospace```  `kode`  · daftar: "* " / "- "  · bernomor: "1. "  · kutipan: "> "
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const B = '(^|[\\s([{"\'])'; const A = '(?=$|[\\s)\\]}.,!?:;"\'])'
const wrap = (m, tag) => new RegExp(B + m + '(\\S(?:[^\\n]*?\\S)?)' + m + A, 'g')
function inline(t, keep) {
  t = t.replace(/`([^`\n]+)`/g, (_, x) => keep(`<code>${x}</code>`))
  t = t.replace(wrap('\\*', 'b'), '$1<b>$2</b>').replace(wrap('_', 'i'), '$1<i>$2</i>').replace(wrap('~', 's'), '$1<s>$2</s>')
  return t
}
export function waToHtml(src) {
  const store = []; const keep = (h) => { store.push(h); return `\u0000${store.length - 1}\u0000` }
  let t = esc(String(src || '').replace(/\r\n?/g, '\n'))
  t = t.replace(/```([\s\S]+?)```/g, (_, x) => keep(`<code class="wa-mono">${x.replace(/^\n|\n$/g, '').replace(/\n/g, '<br>')}</code>`))
  const out = []; let list = null; let para = []
  const flushP = () => { if (para.length) { out.push('<p>' + para.join('<br>') + '</p>'); para = [] } }
  const flushL = () => { if (list) { out.push(`<${list.tag}>${list.items.map((x) => `<li>${x}</li>`).join('')}</${list.tag}>`); list = null } }
  for (const raw of t.split('\n')) {
    const ul = raw.match(/^\s*[*-] (.*)$/); const ol = raw.match(/^\s*(\d+)\. (.*)$/); const q = raw.match(/^&gt; ?(.*)$/)
    if (ul || ol) { flushP(); const tag = ul ? 'ul' : 'ol'; if (!list || list.tag !== tag) { flushL(); list = { tag, items: [] } } list.items.push(inline(ul ? ul[1] : ol[2], keep)); continue }
    flushL()
    if (q) { flushP(); out.push(`<blockquote>${inline(q[1], keep)}</blockquote>`); continue }
    if (!raw.trim()) { flushP(); continue }
    para.push(inline(raw, keep))
  }
  flushP(); flushL()
  return out.join('').replace(/<\/blockquote><blockquote>/g, '<br>').replace(/\u0000(\d+)\u0000/g, (_, i) => store[i])
}
export const waPlain = (src) => String(src || '').replace(/```|[*_~`]/g, '').replace(/^\s*(?:[*-]|\d+\.|>) /gm, '').replace(/\s+/g, ' ').trim()
