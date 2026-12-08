// Kotak ringkasan di Time Off / Overtime / Reimbursement (aplikasi):
// semua kotak satu ukuran (mengikuti isi terpanjang), isi rata tengah, ikon 3D di atas,
// dan angka yang panjang (mis. Rp 20.000.000) mengecil sendiri supaya tetap satu baris.
import React, { useLayoutEffect, useRef } from 'react'
import { ICON3D } from './menu.js'

export function FitText({ children, max = 22, min = 12, className = '' }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return
    const fit = () => { let f = max; el.style.fontSize = f + 'px'; while (el.scrollWidth > el.clientWidth && f > min) { f -= 0.5; el.style.fontSize = f + 'px' } }
    fit(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null; ro?.observe(el); return () => ro?.disconnect()
  }, [children, max, min])
  return <span ref={ref} className={`fit ${className}`}>{children}</span>
}

// items: [{ value, label, hint }] · icon: kunci ICON3D
export function AppStats({ items, icon, fit, hintFirst }) {
  // hintFirst (Time Off): urutan ikon › "sisa hari" › angka › nama jenis cuti, semua rata tengah & sama besar
  if (hintFirst) return (
    <div className="astats hf">
      {items.map((x) => (
        <div key={x.label} className="astat">
          <img src={ICON3D[icon]} alt="" className="astat-ic" />
          {x.hint && <small className="astat-h">{x.hint}</small>}
          <b className="astat-v">{x.value}</b>
          <span className="astat-l">{x.label}</span>
        </div>
      ))}
    </div>
  )
  return (
    <div className={`astats ${items.length === 1 ? 'one' : ''}`}>
      {items.map((x) => (
        <div key={x.label} className="astat">
          <img src={ICON3D[icon]} alt="" className="astat-ic" />
          {fit ? <FitText className="astat-v" max={20} min={11}>{x.value}</FitText> : <b className="astat-v">{x.value}</b>}
          <span className="astat-l">{x.label}</span>
          {x.hint && <small className="astat-h">{x.hint}</small>}
        </div>
      ))}
    </div>
  )
}
