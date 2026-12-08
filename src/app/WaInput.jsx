// Kolom tulis pesan aplikasi ala WhatsApp: teks biasa + format WA, dengan pratinjau langsung.
import React from 'react'
import { waToHtml } from './waFormat.js'

export function WaInput({ value, onChange, rows = 4, invalid, placeholder = 'Tulis pesan…' }) {
  const html = waToHtml(value)
  return (
    <div className="wa-in">
      <textarea rows={rows} value={value} placeholder={placeholder} aria-invalid={invalid} aria-label="Isi pesan" onChange={(e) => onChange(e.target.value)} />
      <p className="wa-help">Format: <code>*tebal*</code> <code>_miring_</code> <code>~coret~</code> <code>```mono```</code> <code>`kode`</code> · daftar <code>* </code>/<code>- </code> · nomor <code>1. </code> · kutipan <code>&gt; </code></p>
      {value.trim() && <div className="wa-prev" aria-label="Pratinjau pesan"><span>Pratinjau</span><div className="wa-body" dangerouslySetInnerHTML={{ __html: html }} /></div>}
    </div>
  )
}
