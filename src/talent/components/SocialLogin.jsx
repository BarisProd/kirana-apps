// Masuk / daftar dengan akun Google atau LinkedIn (prototipe, v1.3.2).
// PROTOTIPE: jendela izin di bawah ini SIMULASI. Versi rilis memakai OAuth/OpenID Connect resmi:
//  - Google (Google Identity Services, scope openid email profile) → nama, e-mail (terverifikasi), foto profil
//  - LinkedIn (Sign In with LinkedIn using OpenID Connect, scope openid profile email) → nama, e-mail, foto profil
// Riwayat kerja/pendidikan/keahlian TIDAK dibagikan oleh fitur masuk LinkedIn; kandidat tetap unggah CV/isi manual.
// Tombol asli wajib mengikuti pedoman merek Google & LinkedIn (logo resmi), di prototipe diganti ikon netral.
import React, { useState } from 'react'
import { Icon, Btn, Modal, Avatar } from './ui.jsx'
import './social.css'
import { akunByEmail } from '../services/akunBaru.js'

export const PROVIDERS = {
  google: { nama: 'Google', ic: 'mail', data: ['Nama lengkap', 'Alamat e-mail (sudah terverifikasi)', 'Foto profil'],
    akun: [{ name: 'Salsa Nabila', email: 'salsa.nabila@gmail.com', link: 'p2' }, { name: 'Dimas Prasetyo', email: 'dimas.prasetyo@gmail.com' }] },
  linkedin: { nama: 'LinkedIn', ic: 'briefcase', data: ['Nama lengkap', 'Alamat e-mail utama', 'Foto profil'],
    akun: [{ name: 'Rendi Firmansyah', email: 'rendi.firmansyah@outlook.com', link: 'p5' }, { name: 'Nadia Kusuma', email: 'nadia.kusuma@yahoo.com' }] },
}
const KEY = 'kirana.social'
export const getSocial = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null') } catch { return null } }
export const clearSocial = () => { try { sessionStorage.removeItem(KEY) } catch {} }

// onLinked(id): akun sudah terhubung ke Kirana → langsung masuk. Akun baru → ke halaman Daftar dengan data terisi.
export function SocialLogin({ onLinked, onNew, label = 'Masuk' }) {
  const [p, setP] = useState(''); const [pick, setPick] = useState(null); const [busy, setBusy] = useState(false)
  const pr = PROVIDERS[p]
  const close = () => { setP(''); setPick(null); setBusy(false) }
  const lanjut = async () => {
    setBusy(true); await new Promise((r) => setTimeout(r, 700))
    const data = { provider: pr.nama, name: pick.name, email: pick.email }
    close()
    const link = pick.link || akunByEmail(pick.email)?.id
    if (link) onLinked(link, data)
    else { try { sessionStorage.setItem(KEY, JSON.stringify(data)) } catch {} onNew(data) }
  }
  return (
    <>
      <div className="soc">
        <div className="soc-or"><span>atau {label.toLowerCase()} dengan</span></div>
        <div className="soc-btns">
          {Object.entries(PROVIDERS).map(([k, v]) => <button key={k} type="button" className={`soc-btn ${k}`} onClick={() => setP(k)}><Icon name={v.ic} size={18} />{v.nama}</button>)}
        </div>
      </div>
      <Modal open={!!pr} title={pr ? `${label} dengan ${pr.nama}` : ''} onClose={close}
        footer={pr && <><Btn kind="ghost" onClick={close}>Batal</Btn><Btn disabled={!pick || busy} onClick={lanjut}>{busy ? 'Menghubungkan…' : 'Izinkan & lanjut'}</Btn></>}>
        {pr && <div className="soc-m">
          <p className="soc-sim"><Icon name="lock" size={15} />Simulasi prototipe. Di versi asli, jendela ini dibuka langsung oleh {pr.nama} dan kamu masuk di sana, bukan di Kirana.</p>
          <div><b className="soc-h">1. Pilih akun {pr.nama}</b>
            <div className="soc-acc">{pr.akun.map((a) => (
              <button key={a.email} type="button" className={pick?.email === a.email ? 'on' : ''} aria-pressed={pick?.email === a.email} onClick={() => setPick(a)}>
                <Avatar name={a.name} size={38} /><span className="grow"><strong>{a.name}</strong><small>{a.email}</small></span>
                <small className={`soc-tag ${a.link || akunByEmail(a.email) ? 'ok' : ''}`}>{a.link || akunByEmail(a.email) ? 'Sudah terhubung' : 'Akun baru'}</small></button>))}</div></div>
          <div><b className="soc-h">2. Data yang dibagikan ke Kirana</b>
            <ul className="soc-data">{pr.data.map((d) => <li key={d}><Icon name="check" size={15} />{d}</li>)}</ul>
            <p className="muted sm soc-note">{pr.nama === 'LinkedIn' ? 'Riwayat kerja, pendidikan, dan keahlian tidak ikut dibagikan oleh LinkedIn. Setelah daftar, kamu tetap unggah CV atau isi sendiri.' : 'Kirana tidak bisa membaca isi e-mail, kontak, atau berkas Google-mu.'} Password {pr.nama}-mu tidak pernah disimpan Kirana.</p></div>
        </div>}
      </Modal>
    </>
  )
}
