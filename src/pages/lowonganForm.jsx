// Branch › Lowongan › Buat lowongan — halaman penuh (v1.3.6, bukan pop up).
// Pilihan tingkat, lokasi, tipe kerja, pendidikan, pengalaman, spesialisasi & keuntungan diambil dari Superadmin › Setup Lowongan.
// Pre-test memakai format yang sama dengan Superadmin › Pre-test (nama rangkaian + modul per kategori).
import React, { useState } from 'react'
import { useStore, api, getState } from '../services/store.js'
import { Btn, Card, Badge, Modal, Field, useToast, Icon, Note, PageHead } from '../components/ui.jsx'
import { ModulList, ModulCard, kata } from './pretest.jsx'
import { fmtDate } from './shared.jsx'

const MY = () => getState().myBranch || 'b1'
const digits = (v) => String(v || '').replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12)
const rp = (n) => (n ? 'Rp ' + Number(n).toLocaleString('id-ID') : '')
const plusDays = (d, n) => { const x = new Date(d + 'T00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10) }
const today = () => new Date().toISOString().slice(0, 10)
const STEPS = ['Detail lowongan', 'Pre-test', 'Pratinjau', 'Ajukan']

export function LowonganBaru({ go, draft }) {
  const s = useStore(); const [t, toast] = useToast()
  const M = (k) => (s.masters[k] || []).filter((m) => m.aktif).map((m) => m.name)
  const [step, setStep] = useState(0); const [tried, setTried] = useState(false); const [lihat, setLihat] = useState(null)
  const [f, setF] = useState(() => draft?.form ? structuredClone(draft.form) : ({ posisi: '', jenis: 'Kontrak', tingkat: '', kuota: 1, gajiMin: '', gajiMax: '', lokasi: '', tipe: '', pendidikan: [], pengalaman: '', spesialisasi: '', benefit: [], deskripsi: '', buka: today(), tutup: plusDays(today(), 30), pretestNama: '', pretest: [] }))
  const [step0] = useState(() => (draft?.form ? draft.step || 0 : 0))
  React.useEffect(() => { if (step0) setStep(step0) }, [])
  const set = (p) => setF({ ...f, ...p })
  const setMin = (v) => { const n = digits(v); set({ gajiMin: n, gajiMax: n ? String(Math.round(Number(n) * 1.2)) : '' }) }
  const tog = (k, v) => set({ [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] })
  const err = {
    posisi: !f.posisi.trim() && 'Wajib diisi', tingkat: !f.tingkat && 'Pilih tingkat', kuota: !(Number(f.kuota) >= 1) && 'Minimal 1 orang',
    gajiMin: !f.gajiMin ? 'Wajib diisi (angka saja)' : Number(f.gajiMin) < 100000 && 'Terlalu kecil, cek lagi', gajiMax: f.gajiMax && Number(f.gajiMax) < Number(f.gajiMin) && 'Tidak boleh lebih kecil dari gaji awal',
    lokasi: !f.lokasi && 'Pilih lokasi', tipe: !f.tipe && 'Pilih tipe kerja', pendidikan: !f.pendidikan.length && 'Pilih minimal satu', pengalaman: !f.pengalaman && 'Pilih pengalaman', spesialisasi: !f.spesialisasi && 'Pilih spesialisasi',
    deskripsi: kata(f.deskripsi) > 10000 && 'Maksimal 10.000 kata', tutup: f.tutup < f.buka && 'Harus setelah tanggal tayang',
  }
  const ok0 = !Object.values(err).some(Boolean)
  const ok1 = f.pretest.length > 0 && f.pretestNama.trim()
  const H = (k) => (tried && err[k] ? <span className="over">{err[k]}</span> : undefined)
  const next = () => { if (step === 0 && !ok0) { setTried(true); toast('Masih ada isian yang belum benar'); return } setStep(step + 1); window.scrollTo?.(0, 0) }
  const jobData = () => ({ branch: MY(), posisi: f.posisi.trim(), jenis: f.jenis, tingkat: f.tingkat, kuota: Number(f.kuota), gajiMin: Number(f.gajiMin), gajiMax: Number(f.gajiMax), gaji: `${rp(f.gajiMin)} – ${rp(f.gajiMax)}`, lokasi: `${f.lokasi} · ${f.tipe}`, lokasiKerja: f.lokasi, tipeKerja: f.tipe, pendidikan: f.pendidikan.join(', '), pengalaman: f.pengalaman, spesialisasi: f.spesialisasi, benefit: f.benefit.join(', '), deskripsi: f.deskripsi, posted: today(), buka: f.buka, tutup: f.tutup, pretestNama: f.pretestNama.trim(), pretest: f.pretest  })
  // Ajukan: draft lama diperbarui & dikirim (tidak membuat lowongan ganda)
  const ajukan = () => { const d = jobData(); if (draft) api.saveJob(draft.id, { ...d, status: 'Requested', approval: 'Waiting', form: undefined, step: undefined }); else api.createJob(d); toast('Lowongan diajukan ke admin untuk approval'); setTimeout(() => go('lowongan'), 600) }
  // Simpan sebagai draft: belum dikirim ke admin, masuk tab Draft
  const simpanDraft = () => { const d = jobData(); api.saveJob(draft?.id, { ...d, status: 'Draft', approval: 'Draft', posted: today(), form: structuredClone(f), step }); toast('Disimpan sebagai draft'); setTimeout(() => go('lowongan'), 600) }
  const sets = s.pretestSets || []
  return (
    <div className="lw">
      <nav className="crumb"><button className="lnk" onClick={() => go('lowongan')}>Lowongan</button><span>›</span>{draft ? 'Lanjutkan draft' : 'Buat lowongan'}</nav>
      <PageHead title={draft ? 'Lanjutkan draft lowongan' : 'Buat lowongan'} sub="Pilihan di form ini mengikuti Setup Lowongan dari Superadmin. Setelah diajukan, admin menyetujui dulu sebelum lowongan tayang." />
      {draft?.catatanLama && <Note><b>Catatan penolakan sebelumnya:</b> {draft.catatanLama}</Note>}
      <ol className="sx-steps four">{STEPS.map((n, i) => <li key={n} className={`${i === step ? 'on' : ''} ${i < step ? 'done' : ''}`}><button type="button" disabled={i > step} onClick={() => setStep(i)}><span className="n">{i < step ? <Icon name="check" size={13} /> : i + 1}</span><span className="l">{n}</span></button></li>)}</ol>

      {step === 0 && <>
        <Card title="Posisi">
          <div className="form two">
            <Field label="Nama posisi" hint={H('posisi')}><input value={f.posisi} placeholder="Contoh: Marketing Staff" onChange={(e) => set({ posisi: e.target.value })} /></Field>
            <Field label="Jenis kontrak"><select value={f.jenis} onChange={(e) => set({ jenis: e.target.value })}>{['Kontrak', 'Freelance', 'Magang', 'Probation'].map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Tingkat pekerjaan" hint={H('tingkat')}><select value={f.tingkat} onChange={(e) => set({ tingkat: e.target.value })}><option value="">Pilih tingkat</option>{M('Tingkat Pekerjaan').map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Spesialisasi pekerjaan" hint={H('spesialisasi')}><select value={f.spesialisasi} onChange={(e) => set({ spesialisasi: e.target.value })}><option value="">Pilih spesialisasi</option>{M('Spesialisasi Pekerjaan').map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Jumlah kandidat yang dibutuhkan (kuota)" hint={H('kuota')}><input inputMode="numeric" value={f.kuota} onChange={(e) => set({ kuota: digits(e.target.value) })} /></Field>
          </div>
        </Card>
        <Card title="Gaji per bulan">
          <div className="form two">
            <Field label="Gaji awal (Rp)" hint={H('gajiMin') || (f.gajiMin ? rp(f.gajiMin) : 'Angka saja, tanpa titik atau huruf')}><input inputMode="numeric" value={f.gajiMin} placeholder="Contoh: 6000000" onChange={(e) => setMin(e.target.value)} /></Field>
            <Field label="Gaji akhir (Rp) · otomatis +20%" hint={H('gajiMax') || (f.gajiMax ? `${rp(f.gajiMax)} · boleh diubah` : 'Terisi otomatis dari gaji awal')}><input inputMode="numeric" value={f.gajiMax} placeholder="Terisi otomatis" onChange={(e) => set({ gajiMax: digits(e.target.value) })} /></Field>
          </div>
        </Card>
        <Card title="Lokasi & tipe kerja">
          <div className="form two">
            <Field label="Lokasi kerja" hint={H('lokasi')}><select value={f.lokasi} onChange={(e) => set({ lokasi: e.target.value })}><option value="">Pilih lokasi</option>{M('Lokasi Kerja').map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Tipe kerja" hint={H('tipe')}><select value={f.tipe} onChange={(e) => set({ tipe: e.target.value })}><option value="">Pilih tipe</option>{M('Tipe Kerja').map((o) => <option key={o}>{o}</option>)}</select></Field>
          </div>
        </Card>
        <Card title="Kualifikasi">
          <div className="form two">
            <Field label="Pengalaman" hint={H('pengalaman')}><select value={f.pengalaman} onChange={(e) => set({ pengalaman: e.target.value })}><option value="">Pilih pengalaman</option>{M('Pengalaman').map((o) => <option key={o}>{o}</option>)}</select></Field>
            <div className="field"><span className="field-l">Pendidikan (bisa lebih dari satu)</span><div className="lw-checks">{M('Pendidikan').map((o) => <label key={o} className={`lw-chk ${f.pendidikan.includes(o) ? 'on' : ''}`}><input type="checkbox" className="chk" checked={f.pendidikan.includes(o)} onChange={() => tog('pendidikan', o)} />{o}</label>)}</div>{H('pendidikan') && <span className="err-t">{err.pendidikan}</span>}</div>
          </div>
        </Card>
        <Card title="Keuntungan dari perusahaan" action={<span className="muted sm">{f.benefit.length} dipilih</span>}>
          <div className="lw-checks">{M('Keuntungan dari Perusahaan').map((o) => <label key={o} className={`lw-chk ${f.benefit.includes(o) ? 'on' : ''}`}><input type="checkbox" className="chk" checked={f.benefit.includes(o)} onChange={() => tog('benefit', o)} />{o}</label>)}</div>
        </Card>
        <Card title="Deskripsi & periode tayang">
          <Field label="Deskripsi pekerjaan" hint={H('deskripsi') || `${kata(f.deskripsi).toLocaleString('id-ID')} / 10.000 kata`}><textarea rows={6} value={f.deskripsi} onChange={(e) => set({ deskripsi: e.target.value })} placeholder="Tanggung jawab, kualifikasi tambahan, dan hal lain yang perlu diketahui pelamar" /></Field>
          <div className="form two"><Field label="Tanggal tayang"><input type="date" value={f.buka} onChange={(e) => set({ buka: e.target.value })} /></Field><Field label="Tanggal tutup pendaftaran" hint={H('tutup')}><input type="date" min={f.buka} value={f.tutup} onChange={(e) => set({ tutup: e.target.value })} /></Field></div>
        </Card>
        <Note>Pilihan tingkat, lokasi, tipe kerja, pendidikan, pengalaman, spesialisasi, dan keuntungan diatur Superadmin di Setup Lowongan. Kalau pilihan yang kamu butuhkan belum ada, minta Superadmin menambahkannya.</Note>
      </>}

      {step === 1 && <Card title="Rangkaian pre-test">
        <p className="muted">Formatnya sama dengan Superadmin › Pre-test: satu rangkaian berisi maksimal 3 modul, dikelompokkan per kategori. Rangkaian ini hanya berlaku untuk lowongan ini.</p>
        {sets.length > 0 && <div className="lw-sets"><span className="field-l">Mulai dari rangkaian Superadmin (opsional)</span><div className="lw-set-list">{sets.map((x) => <div key={x.id} className="lw-set"><div className="grow"><b>{x.nama}</b>{x.aktif && <Badge t="ok">Aktif</Badge>}<div className="muted sm">{x.modul.length} modul · {x.modul.map((m) => m.judul).join(', ')}</div></div><Btn kind="ghost" icon="eye" onClick={() => setLihat(x)}>Rincian</Btn><Btn kind="ghost" onClick={() => { set({ pretestNama: `${x.nama} · ${f.posisi || 'lowongan baru'}`, pretest: structuredClone(x.modul).map((m, i) => ({ ...m, id: 'jm' + Date.now() + i })) }); toast('Modul disalin, silakan ubah sesuai kebutuhan') }}>Pakai</Btn></div>)}</div></div>}
        <Field label="Nama rangkaian soal"><input value={f.pretestNama} onChange={(e) => set({ pretestNama: e.target.value })} placeholder="Ketikkan nama rangkaian tes" /></Field>
        <ModulList modul={f.pretest} onChange={(pretest) => set({ pretest })} />
        {!ok1 && <p className="muted sm">Isi nama rangkaian dan minimal 1 modul untuk lanjut.</p>}
      </Card>}

      {step === 2 && <Card title="Pratinjau lowongan (seperti dilihat pelamar)">
        <div className="lw-prev">
          <h2>{f.posisi}</h2><p className="muted">{f.jenis} · {f.tingkat} · {f.spesialisasi}</p>
          <div className="lw-chips"><span><Icon name="pin" size={16} />{f.lokasi} · {f.tipe}</span><span><Icon name="wallet" size={16} />{rp(f.gajiMin)} – {rp(f.gajiMax)}</span><span><Icon name="users" size={16} />Butuh {f.kuota} orang</span><span><Icon name="calendar" size={16} />Tutup {fmtDate(f.tutup)}</span></div>
          <dl className="pf-g"><div className="pf-r"><dt>Pendidikan</dt><dd>{f.pendidikan.join(', ')}</dd></div><div className="pf-r"><dt>Pengalaman</dt><dd>{f.pengalaman}</dd></div></dl>
          {f.benefit.length > 0 && <><h4>Keuntungan</h4><ul className="lw-ben">{f.benefit.map((b) => <li key={b}><Icon name="check" size={15} />{b}</li>)}</ul></>}
          <h4>Deskripsi pekerjaan</h4><p className="prewrap">{f.deskripsi || <span className="muted">Belum ada deskripsi.</span>}</p>
          <h4>Pre-test · {f.pretestNama}</h4>{f.pretest.map((m) => <ModulCard key={m.id} m={m} />)}
        </div>
      </Card>}

      {step === 3 && <Card><div className="center"><Icon name="checkCircle" size={48} /><h3>Lowongan siap diajukan</h3><p className="muted">Setelah admin menyetujui, lowongan <b>{f.posisi}</b> tayang {fmtDate(f.buka)} dan link lamarannya bisa dibagikan.</p><p className="muted sm">Belum mau dikirim? Pilih <b>Simpan sebagai draft</b>, nanti bisa dilanjutkan dari tab Draft.</p></div></Card>}

      <div className="sx-aksi">
        <Btn kind="ghost" onClick={() => (step ? setStep(step - 1) : go('lowongan'))}>{step ? 'Kembali' : 'Batal'}</Btn>
        {step < 3 ? <Btn disabled={step === 1 && !ok1} onClick={next}>Lanjut</Btn> : <><Btn kind="ghost" icon="doc" onClick={simpanDraft}>Simpan sebagai draft</Btn><Btn icon="send" onClick={ajukan}>Ajukan approval</Btn></>}
      </div>
      <Modal wide open={!!lihat} title={lihat?.nama || ''} onClose={() => setLihat(null)} footer={<Btn kind="ghost" onClick={() => setLihat(null)}>Tutup</Btn>}>
        {lihat && lihat.modul.map((m) => <div key={m.id} className="kat"><ModulCard m={m} /><p>{m.instruksi}</p><ol className="soal-view">{m.soal.map((q, i) => <li key={i}>{q.q}</li>)}</ol></div>)}
      </Modal>{t}
    </div>
  )
}
