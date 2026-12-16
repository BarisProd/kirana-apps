// Web Admin: pengaturan Guidebook & Survey (tab di Setup Aktivitas) dan menu Feedback (Aktivitas Karyawan). Permintaan Noona 16 Des.
import React, { useMemo, useRef, useState } from 'react'
import { useStore, api, getState } from '../services/store.js'
import { Btn, Card, Badge, Table, Modal, Field, Tabs, useToast, Avatar, PageHead, Note, Icon, usePerm } from '../components/ui.jsx'
import { useLookup } from './shared.jsx'
import { INFO_ICONS, FB_KATEGORI, GB_ACCEPT, GB_MAX, fileType, fmtSize, okLink, putBlob, blobOf, fmtWaktu } from '../services/infoHR.js'

const KIND = {
  guidebooks: { nama: 'Guidebook', sub: 'Panduan dan dokumen dari HR yang tampil di menu Guidebook aplikasi & web karyawan. Dokumen: Word (.doc/.docx) atau PDF, maks. 10 MB.', ikon: 'doc' },
  surveys: { nama: 'Survey', sub: 'Tautan survei atau voting (mis. Google Form) yang tampil di menu Survey aplikasi & web karyawan. Tautan dibuka di browser karyawan.', ikon: 'star' },
}

function IconPick({ value, onChange }) {
  return <div className="ico-pick" role="radiogroup" aria-label="Pilih ikon">{INFO_ICONS.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={value === k} aria-label={`Ikon ${l}`} title={l} className={value === k ? 'on' : ''} onClick={() => onChange(k)}><Icon name={k} size={20} /></button>)}</div>
}

// Satu tab Setup Aktivitas: daftar + tambah/edit/hapus. kind = 'guidebooks' | 'surveys'
export function InfoSetup({ kind }) {
  const s = useStore(); const K = KIND[kind]; const list = s[kind] || []; const gb = kind === 'guidebooks'
  const pc = usePerm(); const canC = !pc || pc.can('c')
  const [t, toast] = useToast(); const [f, setF] = useState(null); const [del, setDel] = useState(null); const [err, setErr] = useState(''); const fileRef = useRef(null)
  const set = (k, v) => setF({ ...f, [k]: v })
  const blank = () => ({ id: null, judul: '', deskripsi: '', ikon: K.ikon, ...(gb ? { file: null, _blob: null } : { link: '' }) })
  const pickFile = (e) => {
    const x = e.target.files?.[0]; e.target.value = ''; if (!x) return
    if (!fileType(x.name)) return setErr('Format harus PDF atau Word (.doc/.docx).')
    if (x.size > GB_MAX) return setErr(`Ukuran ${fmtSize(x.size)} melebihi batas 10 MB.`)
    setErr(''); setF({ ...f, file: { nama: x.name, tipe: fileType(x.name), ukuran: x.size }, _blob: x })
  }
  const valid = f && f.judul.trim() && (gb ? !!f.file : okLink(f.link))
  const save = () => {
    const { _blob, ...item } = f; item.judul = item.judul.trim(); item.deskripsi = item.deskripsi.trim(); if (!gb) item.link = item.link.trim()
    if (!item.id) delete item.id
    api.saveInfo(kind, item)
    if (_blob) { const id = item.id || (getLast(kind)); if (id) putBlob(id, _blob) }
    toast(`${K.nama} "${item.judul}" disimpan`); setF(null)
  }
  return (
    <>
      <Card title={K.nama} action={<Btn icon="plus" disabled={!canC} onClick={() => { setErr(''); setF(blank()) }}>Tambah {K.nama}</Btn>}>
        <p className="muted sm" style={{ marginTop: 0 }}>{K.sub}</p>
        {list.length ? <div className="type-list">{list.map((x) => (
          <div key={x.id} className="type-row"><span className="info-ic"><Icon name={x.ikon || K.ikon} size={20} /></span>
            <div className="grow"><strong>{x.judul}</strong>{x.deskripsi && <div className="muted sm">{x.deskripsi}</div>}
              <div className="muted sm info-meta">{gb ? (x.file ? <><Icon name="doc" size={14} /> {x.file.nama} · {fmtSize(x.file.ukuran)}{blobOf(x.id) && <> · <a href={blobOf(x.id)} target="_blank" rel="noopener noreferrer">Lihat</a></>}</> : 'Belum ada dokumen')
                : <><Icon name="share" size={14} /> <a href={x.link} target="_blank" rel="noopener noreferrer" className="info-link">{x.link}</a></>}</div></div>
            <div className="row-act"><button className="icon-btn" title="Edit" aria-label={'Edit ' + x.judul} onClick={() => { setErr(''); setF({ ...x, _blob: null }) }}><Icon name="edit" size={18} /></button>
              <button className="icon-btn" title="Hapus" aria-label={'Hapus ' + x.judul} onClick={() => setDel(x)}><Icon name="trash" size={18} /></button></div></div>))}</div>
          : <p className="muted">Belum ada {K.nama.toLowerCase()}. Tekan Tambah {K.nama} untuk membuat yang pertama.</p>}
        {gb && <Note>Prototipe: dokumen yang diunggah baru bisa dibuka di browser admin yang mengunggahnya (selama halaman terbuka). Agar karyawan bisa membukanya di aplikasi, perlu penyimpanan file (Firebase Storage).</Note>}
      </Card>
      <Modal open={!!f} title={f?.id ? `Edit ${K.nama}` : `Tambah ${K.nama}`} onClose={() => setF(null)} footer={<><Btn kind="ghost" onClick={() => setF(null)}>Batal</Btn><Btn disabled={!valid} onClick={save}>Simpan</Btn></>}>
        {f && <div className="form">
          <Field label="Judul" hint={`${f.judul.length}/80`}><input value={f.judul} maxLength={80} onChange={(e) => set('judul', e.target.value)} placeholder={gb ? 'Contoh: Panduan karyawan baru' : 'Contoh: Survei kepuasan karyawan 2026'} /></Field>
          <Field label="Deskripsi" hint={`${f.deskripsi.length}/160`}><textarea rows={3} maxLength={160} value={f.deskripsi} onChange={(e) => set('deskripsi', e.target.value)} placeholder="Satu-dua kalimat singkat tentang isinya" /></Field>
          <Field label="Ikon"><IconPick value={f.ikon} onChange={(v) => set('ikon', v)} /></Field>
          {gb ? <Field label="Dokumen" hint="Word (.doc/.docx) atau PDF, maks. 10 MB">
            <div className="info-up">{f.file ? <span className="grow"><Icon name="doc" size={16} /> <b>{f.file.nama}</b> <span className="muted">· {fmtSize(f.file.ukuran)}</span></span> : <span className="grow muted">Belum ada dokumen</span>}
              <Btn kind="ghost" icon="upload" onClick={() => fileRef.current?.click()}>{f.file ? 'Ganti dokumen' : 'Unggah dokumen'}</Btn>
              <input ref={fileRef} type="file" accept={GB_ACCEPT} hidden onChange={pickFile} aria-label="Unggah dokumen guidebook" /></div>
            {err && <span className="err-t">{err}</span>}</Field>
            : <Field label="Link survey" hint="Mis. tautan Google Form atau halaman voting. Harus diawali https://"><input type="url" inputMode="url" value={f.link} onChange={(e) => set('link', e.target.value)} placeholder="https://forms.gle/…" />
              {f.link.trim() && !okLink(f.link) && <span className="err-t">Link belum valid. Contoh: https://forms.gle/abc123</span>}</Field>}
        </div>}
      </Modal>
      <Modal open={!!del} title={`Hapus ${K.nama.toLowerCase()}?`} onClose={() => setDel(null)} footer={<><Btn kind="ghost" onClick={() => setDel(null)}>Batal</Btn><Btn kind="danger" onClick={() => { api.delInfo(kind, del.id); toast(`"${del.judul}" dihapus`); setDel(null) }}>Hapus</Btn></>}>
        <p style={{ margin: 0 }}>"{del?.judul}" tidak akan tampil lagi di menu {K.nama} karyawan.</p>
      </Modal>
      {t}
    </>
  )
}
// id item terakhir yang baru ditambahkan (saveInfo menaruhnya di akhir daftar)
const getLast = (kind) => { const l = getState()[kind] || []; return l[l.length - 1]?.id }

// Menu Feedback (Aktivitas Karyawan): baca feedback per kategori
export function FeedbackAdmin() {
  const s = useStore(); const { branch } = useLookup()
  const [tab, setTab] = useState('Semua'); const [who, setWho] = useState('semua'); const [sort, setSort] = useState('baru')
  const empOf = (id) => id ? s.employees.find((e) => e.id === id) : null
  const all = s.feedbacks || []
  const count = (k) => all.filter((x) => k === 'Semua' || x.kategori === k).length
  const rows = useMemo(() => {
    const nm = (x) => empOf(x.emp)?.name || ''
    const r = all.filter((x) => (tab === 'Semua' || x.kategori === tab) && (who === 'semua' || (who === 'nama' ? !!x.emp : !x.emp)))
    const byTime = (a, b) => String(b.waktu).localeCompare(String(a.waktu))
    return [...r].sort(sort === 'baru' ? byTime : sort === 'lama' ? (a, b) => byTime(b, a)
      : (a, b) => { const A = nm(a), B = nm(b); if (!A !== !B) return A ? -1 : 1; return (sort === 'az' ? 1 : -1) * A.localeCompare(B, 'id') || byTime(a, b) })
  }, [all, tab, who, sort, s.employees]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <PageHead title="Feedback" sub="Masukan dari karyawan lewat aplikasi & web. Feedback tanpa nama tidak menyimpan identitas pengirim." />
      <Tabs tabs={['Semua', ...FB_KATEGORI].map((k) => ({ v: k, l: `${k} (${count(k)})` }))} value={tab} onChange={setTab} />
      <div className="filters fb-filters">
        <label className="fsel"><span>Pengirim</span><select value={who} onChange={(e) => setWho(e.target.value)}><option value="semua">Semua pengirim</option><option value="nama">Dengan nama</option><option value="anonim">Tanpa nama</option></select></label>
        <label className="fsel"><span>Urutkan</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="baru">Tanggal terbaru</option><option value="lama">Tanggal terlama</option><option value="az">Nama A–Z</option><option value="za">Nama Z–A</option></select></label>
      </div>
      <Card pad={false}><Table rows={rows} empty="Belum ada feedback untuk filter ini." cols={[
        { h: 'Tanggal tercatat', r: (x) => { const w = fmtWaktu(x.waktu); return <div className="fb-when"><b>{w.tgl}</b><small className="muted">{w.jam}{w.rel ? ' · ' + w.rel : ''}</small></div> } },
        { h: 'Pengirim', r: (x) => { const e = empOf(x.emp); return e ? <div className="who fb-who"><Avatar name={e.name} size={30} /><div><strong>{e.name}</strong><small className="muted">{e.role} · {branch(e.branch)}</small></div></div> : <Badge t="neutral">Tanpa nama</Badge> } },
        { h: 'Kategori', r: (x) => <Badge t="info">{x.kategori}</Badge> },
        { h: 'Masukan', r: (x) => <p className="fb-isi">{x.isi}</p> },
      ]} /></Card>
    </>
  )
}
