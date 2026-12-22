// Halaman publik Syarat & Ketentuan, Kebijakan Privasi, Tentang Kirana dari src/content/*.md.
// Dipakai GitHub Pages (URL kebijakan privasi untuk Google Play):
//   …/kirana-apps/legal/privasi.html · …/legal/syarat.html · …/legal/tentang.html
// Pakai: node scripts/legal-pages.mjs <folder-output>   (default: dist-app)
import fs from 'fs'
import path from 'path'

const out = path.join(process.argv[2] || 'dist-app', 'legal')
const PAGES = [
  ['privasi', 'kebijakan-privasi.md', 'Kebijakan Privasi'],
  ['syarat', 'syarat-ketentuan.md', 'Syarat & Ketentuan'],
  ['tentang', 'tentang-kirana.md', 'Tentang Kirana'],
]
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const inline = (t) => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>')

function md(text) {
  const html = []; let para = []; let list = []
  const flush = () => {
    if (para.length) { html.push('<p>' + para.map(inline).join('<br>') + '</p>'); para = [] }
    if (list.length) { html.push('<ul>' + list.map((l) => '<li>' + inline(l) + '</li>').join('') + '</ul>'); list = [] }
  }
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim(); let m
    if (!l) { flush(); continue }
    if ((m = l.match(/^(#{1,3})\s+(.+)$/))) { flush(); const n = m[1].length; html.push(`<h${n}>${inline(m[2])}</h${n}>`); continue }
    if ((m = l.match(/^[-*]\s+(.+)$/))) { if (para.length) { const keep = list; list = []; flush(); list = keep } list.push(m[1]); continue }
    if (list.length) flush()
    para.push(l)
  }
  flush()
  return html.join('\n')
}

const nav = PAGES.map(([slug, , t]) => `<a href="${slug}.html">${esc(t)}</a>`).join(' · ')
fs.mkdirSync(out, { recursive: true })
for (const [slug, file, title] of PAGES) {
  const body = md(fs.readFileSync(path.join('src/content', file), 'utf8'))
  fs.writeFileSync(path.join(out, slug + '.html'), `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Kirana</title><meta name="description" content="${esc(title)} aplikasi Kirana oleh PT. Barisan Inti Sejahtera">
<style>
body{margin:0;background:#f5f5eb;color:#16241f;font:16px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:760px;margin:0 auto;padding:32px 20px 64px}
header{background:#0a5950;color:#fff;padding:14px 20px}header b{letter-spacing:.08em}
nav{font-size:.92rem;margin-bottom:24px}a{color:#0a5950}
h1{font-size:1.7rem;line-height:1.25;margin:0 0 6px}h2{font-size:1.15rem;margin:28px 0 8px}h3{font-size:1rem;margin:20px 0 6px}
ul{padding-left:22px}li{margin:4px 0}footer{margin-top:40px;font-size:.85rem;color:#5b6b66}
</style></head>
<body><header><b>KIRANA</b></header><main><nav>${nav}</nav>
${body}
<footer>© PT. Barisan Inti Sejahtera</footer></main></body></html>
`)
  console.log('✓ legal/' + slug + '.html')
}
fs.writeFileSync(path.join(out, 'index.html'), `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=privasi.html"><a href="privasi.html">Kebijakan Privasi</a>\n`)
