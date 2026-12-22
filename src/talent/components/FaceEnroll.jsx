// Rekam wajah sebelum absen pertama (revisi Noona 17 Des). Dipakai aplikasi (layar penuh) dan web Talent (pop-up).
// Alur: rekam foto acuan + setuju pemrosesan data biometrik → HR menyetujui di web Admin → baru bisa absen.
import React, { useEffect, useState } from 'react'
import { useStore, api } from '../services/store.js'
import { Btn, Modal, Icon, appLayer } from './ui.jsx'
import { SelfieCamera } from './Camera.jsx'
import { ME } from '../services/session.js'
import { faceOf, FACE_REAL, checkEnrollPhoto, prepareFace } from '../../services/face.js'
import { compressDataUrl } from '../../services/image.js'
import { sampleSelfie } from './OfflineAbsen.jsx'

function Isi({ me, foto, setFoto, ok, setOk, err }) {
  const s = useStore(); const f = faceOf(s, ME)
  if (f?.status === 'Menunggu') return (
    <div className="fe-wait">
      {f.foto ? <img src={f.foto} alt="Foto acuan wajahmu" className="fe-ref" /> : <span className="fe-ref ph"><Icon name="camera" size={30} /></span>}
      <h2>Menunggu persetujuan HR</h2>
      <p>Foto wajahmu sedang diperiksa HR. Kamu bisa absen setelah foto ini disetujui. Kabarnya masuk ke Inbox.</p>
      <small className="muted">Dikirim {String(f.diajukan).replace(' ', ' · ')}</small>
    </div>
  )
  return (
    <div className="fe-form">
      <p className="fe-lead">Sebelum absen pertama, rekam wajahmu sebagai <b>foto acuan</b>. Setelah HR menyetujui, setiap selfie absen dicocokkan dengan foto ini. Kalau tidak cocok, absen tidak bisa dilanjutkan.</p>
      {f?.status === 'Ditolak' && <p className="fe-rej" role="alert"><b>Foto sebelumnya ditolak HR.</b>{f.catatan ? ` Catatan: ${f.catatan}` : ''} Silakan rekam ulang.</p>}
      <ul className="fe-tips"><li>Wajah menghadap kamera dan terlihat penuh.</li><li>Cahaya cukup, tidak membelakangi lampu atau jendela.</li><li>Tanpa masker dan kacamata hitam.</li></ul>
      <SelfieCamera value={foto} onChange={setFoto} label="Foto acuan wajah" />
      {!foto && !FACE_REAL && !window.Capacitor?.isNativePlatform?.() && <button type="button" className="lnk" style={{ justifySelf: 'center' }} onClick={() => setFoto(sampleSelfie(me.name))}>Kamera tidak bisa dipakai di pratinjau? Pakai foto contoh</button>}
      {err && <p className="err-t" role="alert" style={{ margin: 0 }}>{err}</p>}
      <label className="fe-ok"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>Saya setuju Kirana memproses data biometrik wajah saya untuk verifikasi absen, sesuai Kebijakan Privasi.</span></label>
    </div>
  )
}

export function FaceEnroll({ me, onClose, app }) {
  const s = useStore(); const f = faceOf(s, ME)
  const [foto, setFoto] = useState(''); const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false)
  const wait = f?.status === 'Menunggu'
  const [err, setErr] = useState('')
  useEffect(() => { prepareFace() }, [])
  useEffect(() => { setErr('') }, [foto])
  // Mesin asli: foto acuan harus berisi tepat satu wajah yang terdeteksi sebelum dikirim ke HR
  const kirim = async () => { setBusy(true); setErr(''); try { const small = await compressDataUrl(foto, 480, 0.75); const c = await checkEnrollPhoto(small); if (!c.ok) { setErr(c.pesan); return } api.faceRegister(ME, small); setFoto(''); setOk(false) } finally { setBusy(false) } }
  const tombol = wait ? <Btn kind="ghost" onClick={onClose}>Tutup</Btn> : <Btn disabled={!foto || !ok || busy} onClick={kirim}>{busy ? 'Memeriksa wajah…' : 'Kirim ke HR'}</Btn>
  if (!app) return <Modal open title={wait ? 'Foto wajah' : 'Rekam wajah dulu'} onClose={onClose} footer={<>{!wait && <Btn kind="ghost" onClick={onClose}>Batal</Btn>}{tombol}</>}><Isi me={me} foto={foto} setFoto={setFoto} ok={ok} setOk={setOk} err={err} /></Modal>
  return appLayer(
    <div className="ac ac-form" role="dialog" aria-modal="true" aria-label={wait ? 'Menunggu persetujuan foto wajah' : 'Rekam wajah dulu'}>
      <header className="ac-top light">
        <button type="button" className="ac-x" onClick={onClose} aria-label="Tutup"><Icon name="x" size={22} /></button>
        <b>{wait ? 'Foto wajah' : 'Rekam wajah dulu'}</b><span />
      </header>
      <div className="ac-body fe-body"><Isi me={me} foto={foto} setFoto={setFoto} ok={ok} setOk={setOk} err={err} /></div>
      <footer className="ac-foot fe-foot">{tombol}</footer>
    </div>
  )
}
