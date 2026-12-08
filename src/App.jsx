import React from 'react'
import { HashRouter, useLocation } from './lib/router.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Shell from './pages/Shell.jsx'
import { TalentLogin, TalentShell, PublicJobs, PublicJob, Register, PublicPretest } from './talent/TalentApp.jsx'
import { FileViewer } from './pages/penilaian.jsx'
import { PORTAL, PORTAL_ROLES, getPeran } from './services/auth.js'
import { hasSession } from './talent/services/session.js'
import { NilaiPewawancara, KandidatPage } from './pages/seleksi.jsx'

function Routes() {
  const { pathname } = useLocation()
  const parts = pathname.split('/').filter(Boolean)
  // Dua artifact terpisah. Admin: hanya Masuk + area Root/Superadmin/Admin (tanpa landing & halaman publik).
  // Public: landing, lowongan, daftar, dan area Branch/Talent/Mitra. Halaman di luar portal → halaman Masuk.
  // Link form penilaian untuk pewawancara (dari e-mail undangan) — bisa dibuka tanpa login
  if (parts[0] === 'nilai') return <NilaiPewawancara jobId={parts[1]} kid={parts[2]} />
  if (parts[0] === 'kandidat') return <KandidatPage jobId={parts[1]} kid={parts[2]} />
  if (PORTAL === 'admin' && !(parts[0] === 'berkas' || (parts[0] === 'app' && PORTAL_ROLES.admin.includes(parts[1])))) return <Login />
  if (PORTAL === 'public' && parts[0] === 'app' && parts[1] && !PORTAL_ROLES.public.includes(parts[1])) return <Login />
  // Wajib login: area /app/<peran> hanya untuk peran yang sedang login (sebelumnya bisa dibuka langsung lewat URL)
  if (PORTAL !== 'all' && parts[0] === 'app' && parts[1] && (parts[1] === 'talent' ? !hasSession() : getPeran() !== parts[1])) return <Login />
  if (parts[0] === 'login') return <Login />
  if (PORTAL !== 'all' && parts[0] === 'talent') return <Login />
  // Role Talent (aplikasi Talent terbaru, gaya sendiri di dalam .ta)
  if (parts[0] === 'talent') return <div className="ta"><TalentLogin /></div>
  if (parts[0] === 'app' && parts[1] === 'talent') return <div className="ta"><TalentShell page={parts[2]} sub={parts[3]} /></div>
  if (parts[0] === 'lowongan') return <div className="ta">{parts[1] ? <PublicJob id={parts[1]} /> : <PublicJobs />}</div>
  if (parts[0] === 'daftar') return <div className="ta"><Register jobId={parts[1]} /></div>
  if (parts[0] === 'pretest') return <div className="ta"><PublicPretest jobId={parts[1]} /></div>
  if (parts[0] === 'berkas') return <FileViewer pid={parts[1]} mid={parts[2]} qi={parts[3]} fi={parts[4]} />
  if (parts[0] === 'app' && parts[1]) return <Shell role={parts[1]} page={parts[2]} sub={parts.slice(3).join('/') || undefined} />
  return <Landing />
}

export default function App() {
  return <HashRouter><Routes /></HashRouter>
}
