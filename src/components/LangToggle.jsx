// Tombol bahasa ID | EN (pojok kanan atas web & aplikasi). Pilihan disimpan di perangkat.
import React from 'react'
import { useLang, setLang } from '../services/i18n.js'

export function LangToggle({ className = '' }) {
  const lang = useLang()
  return (
    <div className={`lang-tg ${className}`} role="group" aria-label="Bahasa / Language" data-noi18n>
      {[['id', 'ID', 'Bahasa Indonesia'], ['en', 'EN', 'English']].map(([k, l, full]) => (
        <button key={k} type="button" className={lang === k ? 'on' : ''} aria-pressed={lang === k} title={full} onClick={() => setLang(k)}>{l}</button>
      ))}
    </div>
  )
}
