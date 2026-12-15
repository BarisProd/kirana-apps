// Aplikasi Android Kirana — khusus karyawan (absensi & aktivitas kerja).
// Memakai halaman Talent yang sama dengan web, tanpa landing page, pilihan peran, maupun menu admin/Branch/Mitra.
import React, { useEffect } from 'react'
import { App as CapApp } from '@capacitor/app'
import { HashRouter, useLocation, useNavigate } from '../lib/router.jsx'
import { TalentLogin } from '../talent/TalentApp.jsx'
import AppShell from './AppShell.jsx'
import { hasSession } from '../talent/services/session.js'
import { applyAlias } from '../talent/services/alias.js'

applyAlias() // akun uji coba yang masih login: pasang lagi namanya setelah aplikasi dibuka ulang

function Routes() {
  const { pathname } = useLocation(); const nav = useNavigate()
  const parts = pathname.split('/').filter(Boolean)
  const inApp = parts[0] === 'app' && parts[1] === 'talent'
  // Sudah login → langsung Beranda; belum → halaman Masuk. Rute selain aplikasi karyawan diarahkan ulang.
  useEffect(() => {
    if (inApp && !hasSession()) nav('/')
    else if (!inApp && parts[0] !== 'masuk' && hasSession()) nav('/app/talent/beranda')
  }, [pathname])
  if (inApp && hasSession()) return <div className="ta"><AppShell page={parts[2]} sub={parts[3]} /></div>
  return <div className="ta"><TalentLogin /></div>
}

export default function AppKaryawan() {
  // Tombol kembali Android = kembali ke halaman sebelumnya (seperti tombol ← di aplikasi), bukan keluar.
  // Urutan: tutup dialog/pop-up yang terbuka → halaman sebelumnya → Beranda. Di Beranda/halaman Masuk aplikasi diperkecil (tetap jalan).
  useEffect(() => {
    const App = (CapApp && CapApp.addListener ? CapApp : null) || window.Capacitor?.Plugins?.App
    if (!App?.addListener) return
    const akar = () => { const h = location.hash.replace(/^#/, ''); return h === '' || h === '/' || /^\/app\/talent\/beranda\/?$/.test(h) || !hasSession() }
    const p = App.addListener('backButton', ({ canGoBack }) => {
      const dlg = document.querySelector('.modal-bg, .pop-bg') // klik latar = tutup dialog/pop-up
      if (dlg) { dlg.click(); return }
      if (akar()) { App.minimizeApp?.(); return }
      if (canGoBack && history.length > 1) history.back(); else location.hash = '#/app/talent/beranda'
    })
    return () => { Promise.resolve(p).then((h) => h?.remove?.()) }
  }, [])
  return <HashRouter><Routes /></HashRouter>
}
