// Absen di aplikasi — 3 langkah (rombak 9 Des 2026, mengikuti referensi "Attendance experience"):
//   01 Validasi lokasi → 02 Verifikasi selfie (+ kondisi kesehatan) → 03 Absensi berhasil
// Setiap kondisi punya tampilan sendiri: GPS mencari, lokasi tidak sesuai (jarak + solusi), kamera tidak diizinkan (CTA izin),
// internet terputus (absen offline), belum tersinkron (menunggu sinkronisasi), terlambat (warning), berhasil (animasi + jam).
// Logika & aturan tetap dari useClockForm (sama dengan web) — hanya alur & tampilannya yang berubah.
import React, { useEffect, useRef, useState } from 'react'
import { Icon, appLayer } from '../../talent/components/ui.jsx'
import { useCamera } from '../../talent/components/Camera.jsx'
import { captureFrame } from '../../talent/services/camera.js'
import { useClockForm, sampleSelfie } from '../../talent/components/OfflineAbsen.jsx'
import { deviceClock, hhmm } from '../../services/deviceClock.js'
import { useOutbox } from '../../services/outbox.js'
import { haptic } from '../../services/haptics.js'
import { Sticker } from '../../talent/components/Sticker.jsx'
import { useStore } from '../../talent/services/store.js'
import { ME } from '../../talent/services/session.js'
import { faceOK, FACE_REAL } from '../../services/face.js'
import { FaceEnroll } from '../../talent/components/FaceEnroll.jsx'

const dot = (x) => String(x || '').replace(':', '.')
const mins = (x) => { const [h, m] = String(x || '0:0').split(':').map(Number); return h * 60 + m }
export const zona = () => { const o = -new Date().getTimezoneOffset() / 60; return o === 8 ? 'WITA' : o === 9 ? 'WIT' : 'WIB' }
// Menit terlambat dari batas masuk shift (0 = tepat waktu)
export const lamaTelat = (m) => (m < 60 ? `${m} menit` : `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} menit` : ''}`)
export const telatMenit = (jam, sh) => (sh?.masukSampai ? Math.max(0, mins(jam) - mins(sh.masukSampai)) : 0)

export function Stepper({ at, dark }) {
  const L = ['Lokasi', 'Selfie', 'Selesai']
  return (
    <ol className={`ac-steps ${dark ? 'dark' : ''}`} aria-label={`Langkah ${at} dari 3`}>
      {L.map((l, i) => <li key={l} className={i + 1 < at ? 'done' : i + 1 === at ? 'on' : ''} aria-current={i + 1 === at ? 'step' : undefined}>
        <span>{i + 1 < at ? <Icon name="check" size={14} /> : String(i + 1).padStart(2, '0')}</span>{l}</li>)}
    </ol>
  )
}

export function AppClock({ kind, me, sh, onClose, onDone }) {
  const f = useClockForm(kind, me, onDone)
  const [step, setStep] = useState(1)
  const judul = kind === 'in' ? 'Absen masuk' : 'Absen pulang'
  const late = kind === 'in' ? telatMenit(hhmm(deviceClock.deviceNow()), sh) : 0
  const st = useStore()
  // Verifikasi wajah (17 Des): belum punya foto acuan yang disetujui HR → rekam wajah dulu
  if (!faceOK(st, ME)) return <FaceEnroll me={me} onClose={onClose} app />
  if (step === 1) return appLayer(<Lokasi f={f} judul={judul} late={late} sh={sh} onClose={onClose} onNext={() => { haptic.tap(); setStep(2) }} />)
  return appLayer(f.foto ? <Cek f={f} kind={kind} judul={judul} late={late} sh={sh} onClose={onClose} /> : <Selfie f={f} judul={judul} me={me} onBack={() => setStep(1)} onClose={onClose} />)
}

// ── 01 Validasi lokasi ──────────────────────────────────────────────
function Lokasi({ f, judul, late, sh, onClose, onNext }) {
  const { busy, gps, gErr, near, inRadius, blockedRadius, blockedOffline, wajibLokasi, gpsLemah, noGps, setNoGps, locate, online, off, mode } = f
  const ok = !busy && !blockedOffline && ((gps && !blockedRadius) || (noGps && !wajibLokasi))
  let st
  if (busy) st = { tone: 'load', ic: 'pin', t: 'Mencari lokasimu…', d: 'GPS tetap bekerja walau tanpa sinyal data. Tunggu sebentar, ya.' }
  else if (gErr && !noGps) st = { tone: 'bad', ic: 'pin', t: 'Lokasi belum bisa dibaca', d: gErr.text }
  else if (blockedRadius) st = { tone: 'bad', ic: 'pin', t: 'Lokasi tidak sesuai', d: `Kamu ${near.jarak.toLocaleString('id-ID')} m dari ${near.nama}. Batas absen ${near.radius || 200} m dari titik kantor.` }
  else if (noGps) st = { tone: 'warn', ic: 'pin', t: 'Absen tanpa lokasi', d: 'Absen tetap tersimpan dan akan dicek HR.' }
  else if (near && inRadius) st = { tone: 'ok', ic: 'check', t: 'Lokasi terverifikasi', d: `Lokasi sesuai area kantor · ${near.nama}` }
  else st = { tone: 'ok', ic: 'check', t: 'Lokasi tercatat', d: near ? `${near.jarak.toLocaleString('id-ID')} m dari ${near.nama} · tercatat sebagai WFA` : 'Absen dari mana saja (WFA) diizinkan di Branch-mu.' }
  return (
    <div className="ac ac-form" role="dialog" aria-modal="true" aria-label={`${judul} · validasi lokasi`}>
      <header className="ac-top light">
        <button type="button" className="ac-x" onClick={onClose} aria-label="Tutup"><Icon name="x" size={22} /></button>
        <b>{judul}</b><span />
      </header>
      <Stepper at={1} />
      <div className="ac-body">
        <section className={`ac-hero ${st.tone}`} aria-live="polite">
          <div className="ac-hero-art">{st.tone === 'load' && <><i className="ac-pulse" /><i className="ac-pulse d2" /></>}<span className="ac-hero-ic"><Icon name={st.ic} size={34} /></span></div>
          <h2>{st.t}</h2>
          <p>{st.d}</p>
          {gps && near && !busy && <small className="ac-meta">Akurasi GPS ±{gps.acc} m{gps.demo ? ' · lokasi demo (prototipe)' : ''}</small>}
        </section>

        {blockedRadius && <section className="ac-tips" aria-label="Solusi">
          <b>Coba ini dulu</b>
          <ul>
            <li>Pastikan kamu sudah berada di area {near.nama}.</li>
            <li>{gpsLemah ? `Sinyal GPS lemah (±${gps.acc} m). ` : ''}Pindah ke dekat jendela atau luar gedung, lalu ketuk <b>Cek ulang lokasi</b>.</li>
            <li>Nyalakan mode lokasi <b>akurasi tinggi</b> di pengaturan HP.</li>
            <li>Sedang tugas luar kantor? Hubungi atasan atau HR agar absenmu bisa dicatat.</li>
          </ul>
        </section>}
        {gErr && !noGps && !busy && <section className="ac-tips"><b>Cara mengaktifkan</b><ul><li>Nyalakan GPS / Lokasi di HP.</li><li>Izinkan Kirana memakai lokasi (Pengaturan › Aplikasi › Kirana › Izin › Lokasi).</li><li>Lalu ketuk <b>Coba lagi</b>.</li></ul>
          {wajibLokasi && <p className="err-t" style={{ margin: '6px 0 0' }}>Absen di Branch ini wajib memakai lokasi.</p>}</section>}

        {!online && <section className={`ac-info ${blockedOffline ? 'bad' : 'off'}`}><Icon name="wifiOff" size={20} /><div><b>Internet terputus</b>
          <small>{blockedOffline ? 'Branch-mu belum mengizinkan absen offline. Cari sinyal dulu, lalu coba lagi.' : `Tenang, absen tetap bisa. Data disimpan di HP dan dikirim otomatis saat sinyal kembali (batas ${off.batasJam} jam).`}</small></div></section>}
        {late > 0 && <section className="ac-info warn"><Icon name="clock" size={20} /><div><b>Kamu terlambat {lamaTelat(late)}</b>
          <small>Batas masuk {sh?.nama || 'shift'} pukul {dot(sh?.masukSampai)}. Absen tetap bisa dan akan tercatat <b>terlambat</b> di rekap.</small></div></section>}
        {!mode.WFO && mode.WFA && !busy && <p className="muted sm" style={{ margin: 0, textAlign: 'center' }}>Branch-mu memakai mode WFA: lokasi hanya dicatat.</p>}
      </div>
      <footer className="ac-foot">
        {ok ? <button type="button" className="btn btn-primary" onClick={onNext}>Lanjutkan<Icon name="arrowRight" size={18} /></button>
          : busy ? <button type="button" className="btn btn-primary" disabled><span className="ac-spin" aria-hidden="true" />Mencari lokasi…</button>
            : <button type="button" className="btn btn-primary" disabled={blockedOffline && !gErr && !blockedRadius} onClick={() => { haptic.tap(); locate() }}><Icon name="refresh" size={18} />{blockedRadius ? 'Cek ulang lokasi' : 'Coba lagi'}</button>}
        {gErr && !busy && !noGps && !wajibLokasi && <button type="button" className="ac-link" onClick={() => setNoGps(true)}>Lanjut tanpa lokasi (dicek HR)</button>}
      </footer>
    </div>
  )
}

// ── 02 Verifikasi selfie ────────────────────────────────────────────
function Selfie({ f, judul, me, onBack, onClose }) {
  const cam = useCamera({ enabled: true })
  const view = useRef(null); const [flash, setFlash] = useState(false)
  const shoot = () => {
    const v = cam.videoRef.current; if (!v || cam.state !== 'ready') return
    const r = view.current.getBoundingClientRect()
    haptic.tap(); setFlash(true)
    const img = captureFrame(v, { aspect: r.width / r.height })
    setTimeout(() => { setFlash(false); f.setFoto(img) }, 160)
  }
  const ditolak = cam.state === 'error' && /izin/i.test(cam.err?.title || '')
  const web = !window.Capacitor?.isNativePlatform?.()
  return (
    <div className="ac ac-cam" role="dialog" aria-modal="true" aria-label={`${judul} · verifikasi selfie`}>
      <header className="ac-top">
        <button type="button" className="ac-x" onClick={onBack} aria-label="Kembali ke validasi lokasi"><Icon name="back" size={22} /></button>
        <b>{judul}</b>
        <button type="button" className="ac-x" onClick={onClose} aria-label="Batalkan absen"><Icon name="x" size={22} /></button>
      </header>
      <Stepper at={2} dark />
      <div ref={view} className={`ac-view ${flash ? 'flash' : ''}`}>
        {cam.state === 'error' ? (
          <div className="ac-camerr" role="alert">
            <span className="ac-hero-ic bad"><Icon name="camera" size={30} /></span>
            <b>{ditolak ? 'Kamera tidak diizinkan' : cam.err.title}</b>
            <p>{ditolak ? 'Kirana butuh kamera untuk foto selfie absen. Izinkan akses kamera, lalu coba lagi.' : cam.err.text}</p>
            {ditolak && <small>Di HP: Pengaturan › Aplikasi › Kirana › Izin › Kamera › Izinkan.</small>}
            <button type="button" className="btn btn-yellow" onClick={cam.retry}><Icon name="camera" size={18} />{ditolak ? 'Aktifkan izin' : 'Coba lagi'}</button>
          </div>
        ) : <>
          <video ref={cam.videoRef} className="mirror" playsInline muted autoPlay aria-label="Pratinjau kamera" />
          {cam.state === 'loading' && <span className="ac-load"><span className="ac-spin" aria-hidden="true" />Menyalakan kamera…</span>}
          <span className="ac-oval" aria-hidden="true" />
        </>}
      </div>
      <div className="ac-bottom">
        {!f.online && <p className="ac-off"><Icon name="wifiOff" size={14} />Offline · absen tetap tersimpan di HP</p>}
        <p className="ac-tip"><b>Posisikan wajah</b><span>Pastikan wajah terlihat jelas di dalam oval</span></p>
        <button type="button" className="ac-shutter" disabled={cam.state !== 'ready'} onClick={shoot} aria-label="Ambil foto"><span /></button>
        <small className="ac-shutter-l">Ambil foto</small>
        {cam.state !== 'ready' && web && !FACE_REAL && <button type="button" className="ac-sample" onClick={() => f.setFoto(sampleSelfie(me.name))}>Kamera tidak bisa dipakai? Pakai foto contoh</button>}
      </div>
    </div>
  )
}

// 02 (lanjutan): cek foto + kondisi kesehatan → konfirmasi
function Cek({ f, kind, judul, late, sh, onClose }) {
  const hint = f.blockedOffline ? 'Butuh sinyal untuk absen di Branch ini' : f.needKes && !f.kes ? 'Pilih kondisi kesehatan dulu' : ''
  const lok = f.noGps ? 'Tanpa lokasi · dicek HR' : f.near ? (f.inRadius ? f.near.nama : `${f.near.jarak} m dari ${f.near.nama} · WFA`) : 'Lokasi tercatat'
  return (
    <div className="ac ac-form" role="dialog" aria-modal="true" aria-label={`${judul} · konfirmasi`}>
      <header className="ac-top light">
        <button type="button" className="ac-x" onClick={() => f.setFoto('')} aria-label="Ambil ulang foto"><Icon name="back" size={22} /></button>
        <b>{judul}</b>
        <button type="button" className="ac-x" onClick={onClose} aria-label="Batalkan absen"><Icon name="x" size={22} /></button>
      </header>
      <Stepper at={2} />
      <div className="ac-body">
        <section className="ac-photo">
          <img src={f.foto} alt="Foto selfie yang diambil" />
          <div className="grow"><b>Wajah terlihat jelas?</b><small>Foto ini dikirim bersama absenmu.</small>
            <button type="button" className="ac-retake" onClick={() => f.setFoto('')}><Icon name="camera" size={16} />Ulangi foto</button></div>
        </section>
        <div className="ac-chip ok"><Icon name="pin" size={16} /><span className="grow">{lok}</span><Icon name="checkCircle" size={16} /></div>
        {f.needKes && <fieldset className="kes-pick"><legend className="field-l">Kondisi kesehatan hari ini</legend><div className="chips">{f.sehat.map((x) => <button key={x.id} type="button" className={`chip ${f.kes === x.nama ? 'on' : ''}`} aria-pressed={f.kes === x.nama} onClick={() => { haptic.tap(); f.setKes(x.nama) }}>{x.nama}</button>)}</div></fieldset>}
        {late > 0 && <section className="ac-info warn"><Icon name="clock" size={20} /><div><b>Akan tercatat terlambat {lamaTelat(late)}</b><small>Batas masuk pukul {dot(sh?.masukSampai)}.</small></div></section>}
        {!f.online && !f.blockedOffline && <section className="ac-info off"><Icon name="wifiOff" size={20} /><div><b>Absensi offline</b><small>Disimpan di HP, dikirim otomatis saat sinyal kembali.</small></div></section>}
        {f.err && <p className="err-t" role="alert" style={{ margin: 0 }}>{f.err}</p>}
        <p className="muted sm" style={{ margin: 0 }}>Jam absen {dot(hhmm(deviceClock.deviceNow()))} {zona()} di HP ini. Server mencocokkan ulang jam & lokasi saat data terkirim.</p>
      </div>
      <footer className="ac-foot">
        {hint && <small>{hint}</small>}
        <button type="button" className="btn btn-primary" disabled={!f.can} onClick={f.save}>{f.saving ? <><span className="ac-spin" aria-hidden="true" />Mencocokkan wajah…</> : `Konfirmasi ${kind === 'in' ? 'masuk' : 'pulang'}`}</button>
      </footer>
    </div>
  )
}

// ── 03 Absensi berhasil (termasuk varian terlambat & menunggu sinkronisasi) ──
export function AbsenHasil({ rec, sh, onClose }) {
  const ob = useOutbox(); const live = ob.find((r) => r.id === rec.id) || rec
  const masuk = rec.jenis === 'in'
  const late = masuk ? telatMenit(rec.jam, sh) : 0
  const sync = live.status === 'sent' ? (live.result?.perluHR ? 'hr' : 'ok') : live.status === 'failed' ? 'bad' : 'wait'
  useEffect(() => { if (late) haptic.warn?.(); if (late) return; const t = setTimeout(onClose, 7000); return () => clearTimeout(t) }, [])
  const SY = { wait: ['refresh', rec.offline ? 'Menunggu sinkronisasi · tersimpan di HP' : 'Menyinkronkan ke server…'], ok: ['checkCircle', 'Tersinkron ke server'], hr: ['checkCircle', 'Tersinkron · dicek HR'], bad: ['x', 'Gagal terkirim · cek antrean absen'] }
  return appLayer(
    <div className={`ac ac-done ${late ? 'late' : ''} ${rec.offline ? 'off' : ''}`} role="alertdialog" aria-modal="true" aria-label={late ? 'Absensi terlambat' : 'Absensi berhasil'}>
      <Stepper at={3} dark />
      <div className="ac-done-b">
        <div className="ac-done-art">
          <Sticker name={late ? 'telat' : 'sukses'} size={168} className="ac-done-stk" />
          {!late && <svg className="ac-burst" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" /><path d="M24 41l11 11 21-23" /></svg>}
        </div>
        <h2>{late ? `Absen masuk tercatat, tapi kamu terlambat ${lamaTelat(late)}` : 'Absensi berhasil'}</h2>
        <div className="ac-time">{dot(rec.jam)} <small>{zona()}</small></div>
        <p>{masuk ? 'Absensi masuk tercatat' : 'Absensi pulang tercatat'}{rec.kantor ? ` · ${rec.kantor.nama}` : ''}{rec.kesehatan ? ` · ${rec.kesehatan}` : ''}</p>
        {late > 0 && <div className="ac-late-box"><Icon name="clock" size={18} /><span>Batas masuk {sh?.nama || 'shift'} pukul <b>{dot(sh?.masukSampai)}</b>. Keterlambatan masuk rekap absensi bulan ini. Ada kendala di jalan? Kabari atasan atau HR lewat Inbox, ya.</span></div>}
        <span className={`ac-sync ${sync}`} role="status"><Icon name={SY[sync][0]} size={15} />{SY[sync][1]}</span>
        {!late && <p className="ac-done-sub">{masuk ? 'Selamat bekerja! 💪' : 'Terima kasih untuk hari ini! 🌙'}</p>}
      </div>
      <div className="ac-done-f"><button type="button" className="btn btn-yellow" onClick={onClose}>Kembali</button></div>
    </div>
  )
}
