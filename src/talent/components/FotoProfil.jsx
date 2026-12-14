// Ganti foto profil (karyawan & talent): ambil dari kamera atau galeri, dipotong persegi di tengah, disimpan 320×320 JPEG.
import React, { useRef, useState } from 'react'
import { api } from '../../services/store.js'
import { Avatar, Icon, Modal, Btn } from './ui.jsx'

const MAKS_MB = 8
function kecilkan(file) {
  return new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = () => rej(new Error('baca'))
    r.onload = () => { const img = new Image(); img.onerror = () => rej(new Error('gambar')); img.onload = () => {
      const sisi = Math.min(img.width, img.height); const c = document.createElement('canvas'); c.width = c.height = 320
      c.getContext('2d').drawImage(img, (img.width - sisi) / 2, (img.height - sisi) / 2, sisi, sisi, 0, 0, 320, 320); res(c.toDataURL('image/jpeg', 0.85)) }; img.src = r.result }
    r.readAsDataURL(file)
  })
}

export function FotoProfil({ person, size = 64, toast = () => {} }) {
  const [open, setOpen] = useState(false); const [err, setErr] = useState(''); const kamera = useRef(null); const galeri = useRef(null)
  if (!person) return <Avatar name="?" size={size} />
  const pilih = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return
    if (!/^image\//.test(f.type)) return setErr('File harus berupa gambar (JPG/PNG).')
    if (f.size > MAKS_MB * 1024 * 1024) return setErr(`Ukuran foto maksimal ${MAKS_MB} MB.`)
    try { api.setFoto(person.id, await kecilkan(f)); setErr(''); setOpen(false); toast('Foto profil diperbarui') } catch { setErr('Foto tidak bisa dibaca. Coba foto lain.') }
  }
  return (
    <>
      <button type="button" className="foto-pf" style={{ width: size, height: size }} onClick={() => { setErr(''); setOpen(true) }} aria-label="Ganti foto profil">
        <Avatar name={person.name || '?'} size={size} src={person.foto || null} />
        <span className="foto-pf-cam" aria-hidden="true"><Icon name="camera" size={Math.max(12, Math.round(size * 0.22))} /></span>
      </button>
      <input ref={kamera} type="file" accept="image/*" capture="user" hidden onChange={pilih} />
      <input ref={galeri} type="file" accept="image/*" hidden onChange={pilih} />
      <Modal open={open} title="Foto profil" onClose={() => setOpen(false)}>
        <div className="foto-pf-sheet">
          <Avatar name={person.name || '?'} size={96} src={person.foto || null} />
          <p className="muted sm" style={{ margin: 0, textAlign: 'center' }}>Pakai foto wajah yang jelas. Foto dipotong persegi dan tampil di aplikasi & web Kirana.</p>
          <Btn icon="camera" onClick={() => kamera.current?.click()}>Ambil foto</Btn>
          <Btn kind="ghost" icon="upload" onClick={() => galeri.current?.click()}>Pilih dari galeri</Btn>
          {person.foto && <Btn kind="ghost" icon="trash" onClick={() => { api.setFoto(person.id, null); setOpen(false); toast('Foto profil dihapus') }}>Hapus foto</Btn>}
          {err && <p className="err-t" style={{ margin: 0 }}>{err}</p>}
        </div>
      </Modal>
    </>
  )
}
