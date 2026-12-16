// Penampil Markdown sederhana untuk dokumen statis (S&K, Kebijakan Privasi, Tentang Kirana).
// Mendukung: # judul, ## subjudul, paragraf (baris berurutan = <br>), daftar "- ", **tebal**. Tanpa innerHTML.
import React from 'react'

const inline = (t, k) => t.split(/(\*\*[^*]+\*\*)/g).map((p, i) => /^\*\*[^*]+\*\*$/.test(p) ? <b key={k + '-' + i}>{p.slice(2, -2)}</b> : p)

export function Markdown({ text, className = '' }) {
  const out = []; let para = []; let list = []
  const flush = () => {
    if (para.length) { const k = out.length; out.push(<p key={k}>{para.flatMap((l, i) => i ? [<br key={'br' + i} />, ...inline(l, k + '.' + i)] : inline(l, k + '.' + i))}</p>); para = [] }
    if (list.length) { const k = out.length; out.push(<ul key={k}>{list.map((l, i) => <li key={i}>{inline(l, k + '.' + i)}</li>)}</ul>); list = [] }
  }
  String(text || '').split(/\r?\n/).forEach((raw) => {
    const l = raw.trim()
    if (!l) return flush()
    let m
    if ((m = l.match(/^(#{1,3})\s+(.+)$/))) { flush(); const H = 'h' + (m[1].length + 1); out.push(React.createElement(H, { key: out.length }, inline(m[2], out.length))); return }
    if ((m = l.match(/^[-*]\s+(.+)$/))) { if (para.length) { const keep = list; list = []; flush(); list = keep } list.push(m[1]); return }
    if (list.length) flush()
    para.push(l)
  })
  flush()
  return <div className={'md ' + className}>{out}</div>
}
