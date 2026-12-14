import { setAlias } from '../talent/services/session.js'
import React, { useState } from 'react'
import { LangToggle } from '../components/LangToggle.jsx'
import { useNavigate } from '../lib/router.jsx'
import { Icon, Btn } from '../components/ui.jsx'
import { Sticker } from '../components/Sticker.jsx'
import { Logo } from './Landing.jsx'
import { signInAny, validEmail, PORTAL, roleAllowed, setPeran } from '../services/auth.js'
import { setMe } from '../talent/services/session.js'
import { SocialLogin } from '../talent/components/SocialLogin.jsx'

// Halaman Masuk (v1.3.3, 7 Des): cukup e-mail + password, peran dibaca dari akunnya.
// Ada 2 artifact: Admin (Root, Superadmin, Admin) dan Public (Branch, Talent, Mitra). Akun dari portal lain ditolak.
const ADMIN = PORTAL === 'admin'
const ROUTE = { talent: '/app/talent/beranda' }
export default function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [show, setShow] = useState(false)
  const [tried, setTried] = useState(false); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [forgot, setForgot] = useState(false)
  const eErr = !email.trim() ? 'E-mail wajib diisi' : !validEmail(email) ? 'Format e-mail belum benar' : ''
  const pErr = !pw ? 'Password wajib diisi' : ''
  const submit = async (e) => {
    e.preventDefault(); setTried(true); setErr('')
    if (eErr || pErr) return
    setBusy(true); const r = await signInAny(email, pw); setBusy(false)
    if (!r.ok) return setErr(r.error)
    if (!roleAllowed(r.user.role)) return setErr(ADMIN ? 'Akun ini tidak bisa masuk di sini. Silakan masuk lewat web Kirana.' : 'Akun ini masuk lewat portal Admin Kirana, bukan di sini.')
    if (r.user.role === 'talent') { setMe(r.user.id); setAlias(r.user.pilot ? r.user.nama : '') } // nama tampilan akun uji coba (mis. Rizki)
    setPeran(r.user.role)
    nav(ROUTE[r.user.role] || `/app/${r.user.role}/dashboard`)
  }
  return (
    <div className="login">
      <LangToggle className="lang-fixed" />
      <div className="login-wrap">
        <aside className="login-art" aria-hidden="true">
          {ADMIN ? <span className="brand"><Logo /></span> : <a href="#/" className="brand"><Logo /></a>}
          <div className="login-art-c">
            <Sticker name={ADMIN ? 'role_superadmin' : 'tim'} size={ADMIN ? 260 : 220} className="login-stk" />
            <h2>{ADMIN ? 'Kirana Admin' : 'Selamat datang di Kirana'}</h2>
            <p>{ADMIN ? 'Kelola perusahaan, Branch, akun, izin, master data, dan remunerasi.' : 'Lowongan, seleksi, kontrak, absensi, sampai gaji. Satu akun untuk semuanya.'}</p>
          </div>
        </aside>
        <form className="login-card" onSubmit={submit} noValidate>
          {ADMIN ? <span className="brand dark login-logo-m"><Logo /></span> : <a href="#/" className="brand dark login-logo-m"><Logo /></a>}
          <div><h1>Masuk</h1><p className="muted">{ADMIN ? 'Khusus tim pengelola Kirana dan perusahaan.' : 'Masuk dengan e-mail dan password akunmu.'}</p></div>
          <div className="login-fields">
            <label className="field"><span className="field-l">E-mail</span><input type="email" autoComplete="username" inputMode="email" value={email} aria-invalid={tried && !!eErr} placeholder="nama@email.com" onChange={(e) => { setEmail(e.target.value); setErr('') }} />{tried && eErr && <span className="err-t">{eErr}</span>}</label>
            <label className="field"><span className="field-l">Password</span><span className="pw"><input type={show ? 'text' : 'password'} autoComplete="current-password" value={pw} aria-invalid={tried && !!pErr} onChange={(e) => { setPw(e.target.value); setErr('') }} /><button type="button" className="icon-btn" aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShow(!show)}><Icon name="eye" size={18} /></button></span>{tried && pErr && <span className="err-t">{pErr}</span>}</label>
            <div className="login-row">
              <button type="button" className="lnk" onClick={() => { setForgot(!forgot); setErr('') }}>Lupa password?</button>
              {!ADMIN && <a className="lnk" href="#/daftar">Belum punya akun? Daftar</a>}
            </div>
          </div>
          <div className="login-slot" aria-live="polite">
            {err ? <div className="err" role="alert"><Icon name="x" size={16} /><div><b>Belum bisa masuk</b><p>{err}</p></div></div>
              : forgot ? <p className="note-s">{ADMIN ? 'Hubungi pengelola akun Kirana di perusahaanmu untuk mengatur ulang password.' : 'Karyawan & Branch: hubungi admin/HR perusahaanmu. Pelamar & mitra: hubungi tim Kirana.'} Setelah itu, admin mengirim tautan reset ke e-mail terdaftarmu (prototipe: e-mail belum benar-benar terkirim).</p>
              : ADMIN ? <p className="note-s">Halaman ini hanya untuk akun pengelola. Karyawan, Branch, pelamar, dan mitra masuk lewat web Kirana.</p>
              : <p className="note-s">Pelamar baru? <a className="lnk" href="#/daftar">Buat akun</a> dengan e-mail pribadi, Google, atau LinkedIn. Mau lihat lowongan dulu? <a className="lnk" href="#/lowongan">Lihat lowongan</a></p>}
          </div>
          <Btn className="full" type="submit" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</Btn>
          {!ADMIN && <div className="ta-soc"><SocialLogin onLinked={(id) => { setMe(id); nav('/app/talent/beranda') }} onNew={() => nav('/daftar')} /></div>}
        </form>
      </div>
    </div>
  )
}
