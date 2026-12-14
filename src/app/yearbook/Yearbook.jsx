// Kirana Yearbook 2026 — "My Year. My Era." · desain ulang 10 Des 2026 (latar "yearbook neww").
// Aturan desain: setiap teks, stiker, dan karakter hanya boleh berada di dalam area ungu (ZONES) tiap latar.
// <Z> mengecilkan isi zona otomatis (variabel --k) bila tidak muat, jadi tidak pernah keluar dari area.
// Tipografi: Bricolage Grotesque (judul, angka, persona) + Plus Jakarta Sans (label, caption, cerita). Hanya dua font ini.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../../services/store.js'
import { ME } from '../../talent/services/session.js'
import { appLayer, Icon } from '../../talent/components/ui.jsx'
import { useLang } from '../../services/i18n.js'
import { haptic } from '../../services/haptics.js'
import { BG, OBJ, CHAR, ZONES } from './assets.js'
import { computeYearbook, stories, PERSONAS, ybYear, quoteOf, fmtD, MON3, BLN_LIST, NOTE_OF } from './yearbookData.js'
import { drawCard, downloadCard, shareCard, loadFonts, TARGETS, statItems } from './shareCard.js'

const DUR = 7500
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const fmt = (n) => Number(n).toLocaleString('id-ID')

function useCount(to, on = true) {
  const [v, setV] = useState(reduced() || typeof to !== 'number' ? to : 0)
  useEffect(() => { if (typeof to !== 'number' || !on) return; if (reduced()) { setV(to); return } let raf; const t0 = performance.now(); const tick = (t) => { const k = Math.min(1, (t - t0) / 1200); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick) }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf) }, [to, on])
  return v
}

// Zona desain = kotak ungu. Isi otomatis diperkecil (--k) sampai muat, tidak pernah meluber.
let fontsReady = null
function Z({ bg, i, className = '', style, children, fit = true }) {
  const r = ZONES[bg][i]; const ref = useRef(null)
  useLayoutEffect(() => {
    if (!fit) return
    const el = ref.current; if (!el) return
    const run = () => {
      let k = 1; el.style.setProperty('--k', k)
      const zr = () => el.getBoundingClientRect()
      const over = () => { if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) return true; const r = zr(); return r.width > 0 && [...el.querySelectorAll('.y-nw')].some((n) => n.scrollWidth > n.clientWidth + 1) }
      while (over() && k > 0.5) { k = Math.round((k - 0.04) * 100) / 100; el.style.setProperty('--k', k) }
    }
    run(); (fontsReady || (fontsReady = loadFonts())).then(run)
    const ro = new ResizeObserver(run); ro.observe(el); document.fonts?.addEventListener?.('loadingdone', run); el.addEventListener('animationend', run); el.addEventListener('load', run, true)
    return () => { ro.disconnect(); document.fonts?.removeEventListener?.('loadingdone', run); el.removeEventListener('animationend', run); el.removeEventListener('load', run, true) }
  })
  // r = [pusatX, pusatY, lebar, tinggi, sudut]; zona miring diputar mengikuti sudut area ungu
  return <div ref={ref} className={`yb-z ${className}`} style={{ left: r[0] - r[2] / 2 + '%', top: r[1] - r[3] / 2 + '%', width: r[2] + '%', height: r[3] + '%', transform: r[4] ? `rotate(${r[4]}deg)` : undefined, ...style }}>{children}</div>
}
const Img = ({ src, cls, alt = '' }) => <img src={src} alt={alt} aria-hidden={alt ? undefined : true} className={cls} draggable="false" />
const Kick = ({ n, children, light }) => <p className={`yb-kick ${light ? 'y-light' : ''}`}><span>{n}</span><i className="y-nw">{children}</i></p>

export function AppYearbook({ go }) {
  const s = useStore(); const lang = useLang(); const en = lang === 'en'
  const year = ybYear()
  const [who, setWho] = useState(ME)
  const st = useMemo(() => computeYearbook(s, who, year), [s, who, year])
  const samples = useMemo(() => {
    const seen = new Set([computeYearbook(s, ME, year)?.persona]); const out = []
    for (const e of s.employees) { if (e.id === ME || out.length >= 3) continue; const x = computeYearbook(s, e.id, year); if (x && !seen.has(x.persona)) { seen.add(x.persona); out.push([e.id, e.name]) } }
    return out
  }, [s, year])
  const pages = useMemo(() => (st ? stories(st, en) : []), [st, en])
  const [i, setI] = useState(0); const [paused, setPaused] = useState(false)
  const [share, setShare] = useState(false); const [k, setK] = useState(0); const [opening, setOpening] = useState(false)
  const L = (a, b) => (en ? b : a)
  const close = () => go('beranda')
  useEffect(() => { fontsReady = fontsReady || loadFonts() }, [])
  const last = pages.length - 1
  useEffect(() => { if (i === 0 || paused || share || i >= last) return; const t = setTimeout(() => setI((x) => Math.min(x + 1, last)), DUR); return () => clearTimeout(t) }, [i, paused, share, last, k])
  const nav = (d) => { haptic.tap(); setI((x) => Math.max(0, Math.min(last, x + d))) }
  const open = () => { haptic.success(); setOpening(true); setTimeout(() => { setOpening(false); setI(1) }, reduced() ? 0 : 700) }
  const replay = () => { setI(0); setPaused(false); setK((x) => x + 1) }
  useEffect(() => { const on = (e) => { if (share) return; if (e.key === 'ArrowRight') i === 0 ? open() : nav(1); if (e.key === 'ArrowLeft') nav(-1); if (e.key === 'Escape') close(); if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p) } }; window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on) })
  const sx = useRef(null)
  const onDown = (e) => { sx.current = [e.clientX, Date.now()]; if (i > 0) setPaused(true) }
  const onUp = (e) => {
    if (!sx.current) return; const [x0, t0] = sx.current; sx.current = null; setPaused(false)
    const dx = e.clientX - x0; if (Math.abs(dx) > 50) return dx < 0 ? (i === 0 ? open() : nav(1)) : nav(-1)
    if (Date.now() - t0 > 450 || e.target.closest('button, a, input, label')) return
    const r = e.currentTarget.getBoundingClientRect(); if (e.clientX - r.left < r.width * 0.3) nav(-1); else if (i === 0) open(); else nav(1)
  }
  if (!st) return appLayer(<div className="yb-root"><p className="yb-empty">{L('Yearbook tersedia untuk karyawan.', 'Yearbook is available for employees.')}</p></div>)
  const p = pages[i]
  const P = PERSONAS[st.persona]
  return appLayer(
    <div className="yb-root" data-noi18n role="dialog" aria-modal="true" aria-label={`Kirana Yearbook ${year}`}>
      <header className="yb-bar">
        <div className="yb-prog" aria-hidden="true">{pages.slice(1).map((_, j) => <span key={j} className={j + 1 < i ? 'y-done' : j + 1 === i ? 'y-on' : ''}><i key={`${i}-${k}`} style={j + 1 === i && !paused && !share && i < last ? { animationDuration: DUR + 'ms' } : undefined} /></span>)}</div>
        <div className="yb-ctl">
          <span className="yb-tag">Kirana Yearbook {year}</span>
          {i > 0 && i < last && <button type="button" onClick={() => setPaused((x) => !x)} aria-label={paused ? L('Lanjutkan', 'Play') : L('Jeda', 'Pause')}><Icon name={paused ? 'play' : 'pause'} size={18} /></button>}
          <button type="button" onClick={replay} aria-label={L('Putar ulang', 'Replay')}><Icon name="refresh" size={18} /></button>
          <button type="button" onClick={close} aria-label={L('Tutup', 'Close')}><Icon name="x" size={20} /></button>
        </div>
      </header>
      <div className="yb-wrap">
        <div className={`yb-stage ${opening ? 'y-opening' : ''}`} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { sx.current = null; setPaused(false) }} style={{ '--pc': P.color }}>
          {opening && <Page key="under" p={pages[1]} st={st} en={en} year={year} idx={1} total={pages.length} still />}
          <Page key={`${i}-${k}-${lang}-${who}`} p={p} st={st} en={en} year={year} idx={i} total={pages.length} onOpen={open} />
        </div>
      </div>
      <footer className="yb-foot">
        {i === 0 ? (samples.length > 0 && <div className="yb-proto"><small>{L('Prototipe · lihat sebagai', 'Prototype · view as')}</small>
          <div>{[[ME, L('Saya', 'Me')], ...samples].map(([id, n]) => <button key={id} type="button" className={who === id ? 'y-on' : ''} onClick={() => { setWho(id); setI(0) }}>{id === ME ? n : n.split(' ')[0]}</button>)}</div></div>)
          : i === last ? <div className="yb-actions">
            <button type="button" className="yb-act y-main" onClick={() => setShare(true)}><Icon name="share" size={18} />{L('Bagikan Yearbook-ku', 'Share My Yearbook')}</button>
            <button type="button" className="yb-act" onClick={() => setShare(true)}><Icon name="edit" size={16} />{L('Atur Story', 'Customize')}</button>
            <button type="button" className="yb-act" onClick={() => setShare(true)}><Icon name="download" size={16} />{L('Unduh', 'Download')}</button>
            <button type="button" className="yb-act" onClick={replay}><Icon name="refresh" size={16} />{L('Ulang', 'Replay')}</button>
          </div>
            : <div className="yb-navrow">
              <button type="button" onClick={() => nav(-1)} aria-label={L('Halaman sebelumnya', 'Previous page')}><Icon name="back" size={20} /></button>
              <span>{String(i + 1).padStart(2, '0')} / {String(pages.length).padStart(2, '0')}</span>
              <button type="button" onClick={() => nav(1)} aria-label={L('Halaman berikutnya', 'Next page')}><Icon name="arrowRight" size={20} /></button>
            </div>}
      </footer>
      <p className="yb-sr" aria-live="polite">{`${L('Halaman', 'Page')} ${i + 1} / ${pages.length}`}</p>
      {share && <ShareSheet st={st} en={en} year={year} onClose={() => setShare(false)} />}
    </div>
  )
}

function Page({ p, st, en, year, idx, total, onOpen, still }) {
  const L = (a, b) => (en ? b : a)
  const P = PERSONAS[st.persona]; const first = (st.e.name || '').split(' ')[0]
  const n2 = String(idx + 1).padStart(2, '0')
  const sec = (cls, kids) => <section className={`yb-pg yb-${cls} ${still ? '' : 'y-in'}`} style={{ backgroundImage: `url(${BG[p.bg]})` }}>{kids}</section>
  const bg = p.bg
  switch (p.k) {
    case 'cover': return sec('cover', <>
      <Z bg={bg} i={0} className="y-c-foil"><p className="y-foil y-nw">KIRANA <i>✦</i> YEARBOOK</p><p className="y-foil y-sm y-nw">VOL. {year} · {L('EDISI KARYAWAN', 'EMPLOYEE EDITION')}</p></Z>
      <Z bg={bg} i={1} className="y-c-main">
        <p className="y-c-hi">{L(`Hai, ${first}.`, `Hey, ${first}.`)}</p>
        <h1 className="y-c-title"><span className="y-nw">My Year.</span><span className="y-nw y-y">My Era.</span></h1>
        <div className="y-c-art"><b className="y-c-year y-nw" aria-hidden="true">{year}</b><Img src={CHAR.journey} cls="y-c-char y-ybp y-d2" /></div>
        <p className="y-c-sub y-bal">{L('Sebuah buku kecil tentang hari-harimu tahun ini.', 'A little book about your days this year.')}</p>
      </Z>
      <Z bg={bg} i={2} className="y-c-cta" fit={false}><button type="button" onClick={onOpen}><span>{L('Buka Yearbook-ku', 'Open My Yearbook')}</span><Icon name="arrowRight" size={18} /></button></Z>
    </>)

    case 'days': { const n = useCount(st.present); const max = Math.max(...st.perMonth, 1); const act = st.activeMonth
      return sec('days', <Z bg={bg} i={0} className="y-pad y-d-z">
        <Kick n={n2}>{L('Hari-hari yang kamu jalani', 'The days you showed up')}</Kick>
        <h2 className="y-hl">{st.hasAtt ? L('Kamu hadir, hari demi hari.', 'You showed up, one day at a time.') : L('Babakmu baru dimulai.', 'Your chapter has just begun.')}</h2>
        {st.hasAtt && <><div className="y-d-hero"><b className="y-hero y-x3d y-nw">{fmt(n)}</b><span className="y-pill">{L('hari kerja tercatat', 'workdays recorded')}</span></div>
          <div className="y-bars" role="img" aria-label={L('Hari tercatat per bulan', 'Recorded days per month')}>{st.perMonth.map((v, m) => <div key={m} className={act && act[0] === m ? 'y-hi' : ''}><i style={{ height: `${Math.max(4, (v / max) * 100)}%`, animationDelay: `${0.3 + m * 0.05}s` }} /><small>{MON3[m][en ? 1 : 0][0]}</small></div>)}</div>
          {act && <p className="y-cap">{L(`Paling ramai di ${BLN_LIST[act[0]][0]} · ${act[1]} hari`, `Busiest in ${BLN_LIST[act[0]][1]} · ${act[1]} days`)}</p>}</>}
        <div className="y-d-foot"><p className="y-stmt">{L('Setiap langkah kecil adalah bagian dari ceritamu.', 'Every little step was part of your story.')}</p><Img src={CHAR.steady} cls="y-d-char y-ybp y-d3" /></div>
      </Z>) }

    case 'rhythm': { const wd = st.weekdays.slice(0, st.weekdays[5] > 4 ? 6 : 5); const max = Math.max(...wd, 1); const D = en ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] : ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb']; const top = wd.indexOf(Math.max(...wd))
      return sec('rhythm', <>
        <Z bg={bg} i={0} className="y-r-top"><Kick n={n2} light>{L('Ritme kerja', 'Work rhythm')}</Kick><h2 className="y-hl y-light">{L('Harimu punya ritmenya sendiri.', 'Your workday had its own rhythm.')}</h2></Z>
        <Z bg={bg} i={1} className="y-pad y-r-win">
          <div className="y-lcd"><span className="y-lcd-l">{L('JAM MASUK FAVORITMU', 'YOUR USUAL CHECK-IN')}</span><b className="y-nw">{st.commonIn.from}</b><span className="y-lcd-r">{L(`biasanya antara ${st.commonIn.from}–${st.commonIn.to}`, `usually between ${st.commonIn.from}–${st.commonIn.to}`)}</span></div>
          <p className="y-lbl y-r-l">{L('Hari kerja tercatat per hari', 'Recorded workdays by weekday')}</p>
          <div className="y-wk" role="img" aria-label={L('Hari kerja tercatat per hari dalam seminggu', 'Recorded workdays per weekday')}>{wd.map((v, d) => <div key={d} className={d === top ? 'y-hi' : ''}><i style={{ height: `${Math.max(8, (v / max) * 100)}%`, animationDelay: `${0.35 + d * 0.06}s` }} /><b>{v}</b><small>{D[d]}</small></div>)}</div>
          <Img src={CHAR.rhythm} cls="y-r-char y-ybp y-d3" />
        </Z>
        <Z bg={bg} i={2} className="y-r-bot"><p className="y-lbl y-light y-nw">{L('Jadwalmu', 'Your schedule')}</p><p className="y-stmt y-light y-nw">{st.sh.nama} · {st.sh.masukDari.replace(':', '.')}–{st.sh.pulangDari.replace(':', '.')}</p></Z>
      </>) }

    case 'wins': { const n = useCount(p.v)
      const t = p.mode === 'streak' ? [L('Rekor pribadimu', 'Your personal best'), L('hari kerja berturut-turut tepat waktu', 'scheduled workdays in a row, on time'), L('Dihitung dari hari kerja terjadwal. Hari cuti tidak memutus rekor.', 'Counted on scheduled workdays. Leave days never break the streak.')]
        : p.mode === 'months' ? [L('Bulan-bulan rapi', 'Picture-perfect months'), L('bulan tepat waktu di setiap hari kerja', 'months on time every scheduled workday'), L(`Termasuk ${BLN_LIST[st.consistent[0]][0]}.`, `Including ${BLN_LIST[st.consistent[0]][1]}.`)]
          : [L('Bulan paling aktifmu', 'Your most active month'), L(`hari tercatat di ${BLN_LIST[st.activeMonth[0]][0]}`, `days recorded in ${BLN_LIST[st.activeMonth[0]][1]}`), L('Bulan dengan hari kerja tercatat terbanyak.', 'The month with the most recorded workdays.')]
      return sec('wins', <Z bg={bg} i={0} className="y-pad y-w-z">
        <Kick n={n2}>{L('Kemenangan kecil', 'Little wins')}</Kick>
        <h2 className="y-hl">{t[0]}</h2>
        <div className="y-w-hero"><Img src={OBJ.star} cls="y-w-st y-a y-ybp y-d2" /><b className="y-hero y-gold y-nw">{n}</b><Img src={OBJ.star} cls="y-w-st y-b y-ybp y-d3" /></div>
        <p className="y-w-lab">{t[1]}</p>
        {p.mode === 'streak'
          ? <div className="y-w-dots" role="img" aria-label={t[1]}>{Array.from({ length: Math.min(p.v, 120) }, (_, d) => <i key={d} style={{ animationDelay: `${0.4 + d * 0.006}s` }} />)}{p.v > 120 && <b>+{p.v - 120}</b>}</div>
          : <div className="y-w-months">{MON3.map((m, d) => <span key={d} className={(p.mode === 'months' ? st.consistent.includes(d) : st.activeMonth && st.activeMonth[0] === d) ? 'y-on' : ''}>{m[en ? 1 : 0]}</span>)}</div>}
        {p.mode === 'streak' && <p className="y-cap y-c">{L('1 titik = 1 hari kerja tepat waktu', '1 dot = 1 on-time workday')}</p>}
        <div className="y-w-foot"><div><span className="y-stamp y-ybp y-d3">{p.mode === 'streak' ? L('REKOR PRIBADI', 'PERSONAL BEST') : L('KEREN!', 'NICE!')}</span><p className="y-cap">{t[2]}</p></div><Img src={OBJ.trophy} cls="y-w-tro y-ybp y-d2" /></div>
      </Z>) }

    case 'leave': { const has = st.leaveDays > 0; const n = useCount(st.leaveDays)
      return sec('leave', <>
        <Z bg={bg} i={0} className="y-l-top"><Kick n={n2}>{L('Out of office', 'Out of office')}</Kick></Z>
        <Z bg={bg} i={1} className="y-l-photo">
          <div className="y-sun" aria-hidden="true" />
          <div className={`y-l-num ${has ? '' : 'y-l-plan'}`}>{has ? <><b className="y-hero y-nw">{n}</b><span>{L('hari', 'days')}</span></> : <><span>{L('jadwalkan jedamu di', 'plan your break in')}</span><b className="y-hero y-nw">{year + 1}</b></>}</div>
          <span className="y-l-tag y-ybp y-d3">{has ? 'OOO ✈︎' : L('me time ✈︎', 'me time ✈︎')}</span>
          <Img src={CHAR.balance} cls="y-l-char y-ybp y-d2" />
        </Z>
        <Z bg={bg} i={2} className="y-l-cap"><p className="y-hl y-sm y-nw">{has ? L(`${st.leaveDays} hari untuk recharge.`, `${st.leaveDays} days to recharge.`) : L('Waktu untuk dirimu.', 'Time for yourself.')}</p></Z>
        <Z bg={bg} i={3} className="y-l-note"><p className="y-cap">{has ? (st.longest >= 3 ? L(`Jeda terpanjangmu: ${st.longest} hari berturut-turut.`, `Your longest break: ${st.longest} days in a row.`) : L('Hal baik terjadi saat kamu memberi waktu untuk dirimu.', 'Good things happen when you make time for yourself.')) : L('Tahun depan, sisihkan waktu untuk istirahat, ya.', 'Next year, save some time to rest.')}</p></Z>
      </>) }

    case 'career': { const nj = st.newJoiner; const big = nj ? (en ? `${st.months || 1} mo` : `${st.months || 1} bln`) : st.yrs ? (en ? `${st.yrs} yr${st.yrs > 1 ? 's' : ''}` : `${st.yrs} tahun`) : (en ? `${st.months} mo` : `${st.months} bln`)
      return sec('career', <>
        <Z bg={bg} i={0} className="y-pad y-c2-z"><Kick n={n2}>{nj ? L('Babak pertama', 'First chapter') : L('Perjalanan karier', 'Career journey')}</Kick><b className="y-hero y-nw">{big}</b><p className="y-stmt">{nj ? L(`Bergabung ${fmtD(st.e.start, en)}. Selamat datang!`, `Joined ${fmtD(st.e.start, en)}. Welcome aboard!`) : L(`bersama sejak ${fmtD(st.e.start, en)}`, `with us since ${fmtD(st.e.start, en)}`)}</p></Z>
        <Z bg={bg} i={1} className="y-tl"><i className="y-dot" /><p><b className="y-nw">{fmtD(st.e.start, en).split(' ').slice(1).join(' ')}</b><span>{L('Hari pertamamu', 'Your first day')}</span></p></Z>
        <Z bg={bg} i={2} className="y-tl y-big"><i className="y-dot y-y" /><p>{st.anniv && !nj ? <><b className="y-nw">{fmtD(st.anniv, en).split(' ').slice(1).join(' ')}</b><span>{L(`Ulang tahun kerja ke-${st.yrs} 🎉`, `Work anniversary #${st.yrs} 🎉`)}</span></> : <><b className="y-nw">{year}</b><span>{L('Halaman-halaman pertamamu terisi', 'Your first pages, written')}</span></>}</p><Img src={nj ? CHAR.rising : CHAR.milestone} cls="y-tl-char y-ybp y-d2" /></Z>
        <Z bg={bg} i={3} className="y-tl"><i className="y-dot y-o" /><p><b className="y-nw">{year + 1}</b><span>{L('Babak berikutnya →', 'Next chapter →')}</span></p></Z>
      </>) }

    case 'facts': return sec('facts', <>
      <Z bg={bg} i={0} className="y-f-tab"><Kick n={n2}>{L('Momen kecil', 'Little moments')}</Kick></Z>
      <Z bg={bg} i={1} className="y-pad y-f-h"><h2 className="y-hl">{L('Hal-hal kecil yang bikin tahunmu terasa milikmu.', 'Small things that made this year yours.')}</h2></Z>
      <Z bg={bg} i={2} className="y-f-lbl"><span className="y-lbl y-nw">{L('FAKTA 01', 'FACT 01')}</span></Z>
      <Z bg={bg} i={3} className="y-f-fact y-f1"><b className="y-hero y-sm y-nw">{p.facts[0][0]}</b></Z>
      <Z bg={bg} i={4} className="y-f-fact y-f1l"><p className="y-stmt">{p.facts[0][1]}</p></Z>
      <Z bg={bg} i={5} className="y-f-lbl"><span className="y-lbl y-nw">{L('FAKTA 02', 'FACT 02')}</span></Z>
      <Z bg={bg} i={6} className="y-pad y-f-fact y-y"><div><b className="y-hero y-sm y-nw">{p.facts[1][0]}</b><p className="y-stmt">{p.facts[1][1]}</p></div><Img src={CHAR.strategist} cls="y-f-char y-ybp y-d2" /></Z>
      {p.facts[2] && <Z bg={bg} i={7} className="y-f-fact y-s"><span className="y-lbl">{L('FAKTA 03', 'FACT 03')}</span><b className="y-hero y-xs y-nw">{p.facts[2][0]}</b><p className="y-cap">{p.facts[2][1]}</p></Z>}
    </>)

    case 'persona': return sec('persona', <>
      <Z bg={bg} i={0} className="y-p-top"><p className="y-lbl y-nw">{L('PERSONA KERJA', 'WORK PERSONA')} {year}</p></Z>
      <Z bg={bg} i={1} className="y-pad y-p-z">
        <div className="y-p-art" style={{ '--pc': P.color }}><span className="y-burst" aria-hidden="true" /><Img src={CHAR[P.char]} cls="y-p-char y-ybp" alt={P.name} /></div>
        <h2 className="y-p-name y-ybp y-d2"><span className="y-the">The</span><span className="y-nm y-x3d y-nw">{P.name.replace(/^The /, '')}</span></h2>
        {!en && <p className="y-lbl y-c">{P.id}</p>}
        <p className="y-body y-c">{P.desc[en ? 1 : 0]}</p>
      </Z>
      <Z bg={bg} i={2} className="y-p-badge"><span className="y-b-ic" style={{ background: P.color }}><Img src={OBJ[P.badge]} /></span><p><b className="y-nw">{L('Badge koleksi', 'Collectible badge')}</b><span className="y-nw">#{P.name.replace(/^The /, '').replace(/\s/g, '')}</span></p></Z>
    </>)

    case 'note': return sec('note', <NotePage st={st} en={en} n2={n2} first={first} bg={bg} />)

    case 'summary': { const items = statItems(st, { days: true, ontime: true, leave: true, career: true }, en)
      return sec('summary', <>
        <Z bg={bg} i={0} className="y-pad y-s-z">
          <p className="y-lbl">{L(`${first.toUpperCase()} · ${year}`, `${first.toUpperCase()} · ${year}`)}</p>
          <h2 className="y-s-title y-nw">My Year at a Glance</h2>
          <div className="y-s-band" style={{ '--pc': P.color }}><Img src={CHAR[P.char]} /><div><span className="y-lbl">{L('Persona kerja', 'Work persona')}</span><b>{P.name}</b>{!en && <small>{P.id}</small>}</div></div>
          <ul className="y-s-stats">{items.map(([v, l]) => <li key={l}><b className="y-nw">{v}</b><span>{l}</span></li>)}</ul>
        </Z>
        <Z bg={bg} i={1} className="y-pad y-s-card"><p className="y-s-q">“{quoteOf(st, en)}”</p><p className="y-lbl y-nw">#KiranaYearbook · {L('dibuat dengan Kirana', 'made with Kirana')}</p></Z>
      </>) }
    default: return null
  }
}

// Halaman 09: surat di kertas bergaris. Setiap baris teks duduk tepat di atas garis buku (jarak garis 5,662cqw),
// diukur ulang setelah font siap. Isinya dirangkai dari data terverifikasi supaya halaman terisi penuh & terasa personal.
const PITCH = 5.783; const RULE0 = -0.02 // garis buku p10 (template asli): jarak 5,783cqw, garis pertama tepat di tepi atas zona
function NotePage({ st, en, n2, first, bg }) {
  const L = (a, b) => (en ? b : a)
  const ref = useRef(null)
  const recap = st.newJoiner
    ? L(`Sejak bergabung ${fmtD(st.e.start, en)}, kamu sudah mencatat ${fmt(st.present)} hari kerja. Halaman-halaman pertamamu sudah terisi, dan masih banyak yang menunggu.`, `Since joining on ${fmtD(st.e.start, en)}, you've recorded ${fmt(st.present)} workdays. Your first pages are written, and many more are waiting.`)
    : L(`Tahun ini ada ${fmt(st.present)} hari kerja yang kamu jalani${st.leaveDays ? `, ${st.leaveDays} hari untuk recharge` : ''}, dan ${st.yrs ? `${st.yrs} tahun` : `${st.months} bulan`} perjalanan bersama kami.`, `This year you showed up for ${fmt(st.present)} workdays${st.leaveDays ? `, took ${st.leaveDays} days to recharge` : ''}, and shared ${st.yrs ? `${st.yrs} year${st.yrs > 1 ? 's' : ''}` : `${st.months} months`} of the journey with us.`)
  const ps = st.streak >= 10 ? L(`Rekor ${st.streak} hari kerja tepat waktu berturut-turut itu keren banget.`, `That ${st.streak}-workday on-time streak? Seriously impressive.`) : L('Terima kasih sudah jadi bagian dari cerita tahun ini.', "Thank you for being part of this year's story.")
  useLayoutEffect(() => {
    const z = ref.current; if (!z) return
    const align = () => {
      const blocks = [...z.querySelectorAll('.y-ln')]; blocks.forEach((b) => { b.style.marginTop = '' })
      // pakai offsetTop (tidak terpengaruh animasi transform halaman)
      const zone = z.closest('.yb-z'); const cq = zone.parentElement.offsetWidth / 100; if (!cq) return
      blocks.forEach((b) => {
        const m = b.querySelector('.y-bl'); if (!m) return
        let top = 0; let el = m; while (el && el !== zone) { top += el.offsetTop; el = el.offsetParent }
        const base = top / cq // posisi baseline baris pertama (cqw)
        const k = Math.round((base - RULE0) / PITCH + 0.12) // garis terdekat
        const target = RULE0 + k * PITCH - PITCH * 0.12 // baseline sedikit di atas garis
        b.style.marginTop = `calc(${getComputedStyle(b).marginTop} + ${(target - base).toFixed(3)}cqw)`
      })
    }
    align(); (fontsReady || (fontsReady = loadFonts())).then(align)
    document.fonts?.addEventListener?.('loadingdone', align); return () => document.fonts?.removeEventListener?.('loadingdone', align)
  })
  const Bl = () => <span className="y-bl" aria-hidden="true" />
  return <Z bg={bg} i={0} className="y-n-z" fit={false}><div ref={ref} className="y-n-in">
    <div className="y-ln y-n-k"><Bl /><Kick n={n2}>{L('Catatan kecil untukmu', 'A little note for you')}</Kick></div>
    <p className="y-ln y-n-dear"><Bl />Dear {first},</p>
    <p className="y-ln y-n-body"><Bl />{NOTE_OF(st, en)}</p>
    <p className="y-ln y-n-body"><Bl />{recap}</p>
    <p className="y-ln y-n-ps"><Bl /><b>P.S.</b> {ps}</p>
    <p className="y-ln y-n-sign"><Bl />{L('Dengan hangat,', 'Warmly,')}</p>
    <p className="y-ln y-n-sign2"><Bl /><b>{L('Tim Kirana', 'The Kirana team')}</b> <span aria-hidden="true">♥</span></p>
    <p className="y-ln y-n-date"><Bl />{L(`Desember ${ybYear()}`, `December ${ybYear()}`)}</p>
  </div></Z>
}

// ── Atur & bagikan Story ─────────────────────────────────────────────
const TPL = [['persona', 'Persona'], ['scrapbook', 'Scrapbook'], ['stats', 'Stats']]
function ShareSheet({ st, en, year, onClose }) {
  const L = (a, b) => (en ? b : a)
  const [tpl, setTpl] = useState('persona')
  const [tg, setTg] = useState({ name: true, days: false, ontime: false, leave: false, career: false, persona: true, quote: true })
  const [char, setChar] = useState(PERSONAS[st.persona].char)
  const [busy, setBusy] = useState(''); const [msg, setMsg] = useState('')
  const cv = useRef(null)
  useEffect(() => { let live = true; setBusy('draw'); drawCard(cv.current, { st, tpl, tg, char, en, year }).then(() => live && setBusy('')); return () => { live = false } }, [tpl, tg, char, en])
  const name = `kirana-yearbook-${year}-${(st.e.name || 'saya').split(' ')[0].toLowerCase()}`
  const pickTpl = (t) => { setTpl(t); if (t === 'stats' && !tg.days && !tg.ontime && !tg.leave && !tg.career) setTg((x) => ({ ...x, days: true, career: true })) }
  const run = async (fn, label) => { setBusy(label); setMsg(''); try { const r = await fn(); if (r?.ok) setMsg(r.via === 'download' || r.where ? (r.where && r.where !== 'download' ? L(`Tersimpan di ${r.where}.`, `Saved to ${r.where}.`) : L('Gambar diunduh. Unggah dari galeri ke Story pilihanmu.', 'Image downloaded. Upload it from your gallery to your Story.')) : L('Siap dibagikan! 🎉', 'Ready to share! 🎉')); else if (!r?.cancel) setMsg(L('Belum berhasil. Coba unduh gambarnya.', "That didn't work. Try downloading the image.")) } finally { setBusy('') } }
  const TG = [['name', L('Nama depan', 'First name')], ['persona', L('Persona', 'Persona')], ['quote', L('Kutipan apresiasi', 'Appreciation quote')], ['days', L('Jumlah hari kerja', 'Workday count')], ['ontime', L('Absen tepat waktu', 'On-time attendance'), st.onTimePct < 0.9], ['leave', L('Cuti yang dipakai', 'Annual leave used'), !st.leaveDays], ['career', L('Milestone karier', 'Career milestone')]]
  return (
    <div className="yb-sheet-bg" role="presentation" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="yb-sheet" role="dialog" aria-modal="true" aria-label={L('Atur & bagikan Story', 'Customize & share Story')}>
        <header><b>{L('Atur Story-ku', 'Customize My Story')}</b><button type="button" onClick={onClose} aria-label={L('Tutup', 'Close')}><Icon name="x" size={20} /></button></header>
        <div className="yb-sheet-b">
          <div className="yb-prev"><canvas ref={cv} width="1080" height="1920" aria-label={L('Pratinjau kartu Story', 'Story card preview')} />{busy === 'draw' && <span className="yb-spin" />}</div>
          <div className="yb-opts">
            <p className="yb-lbl">{L('Template', 'Template')}</p>
            <div className="yb-seg">{TPL.map(([k, l]) => <button key={k} type="button" className={tpl === k ? 'y-on' : ''} aria-pressed={tpl === k} onClick={() => pickTpl(k)}>{l}</button>)}</div>
            <p className="yb-lbl">{L('Tampilkan di Story', 'Show on Story')}</p>
            <div className="yb-tgs">{TG.map(([k, l, dis]) => <label key={k} className={dis ? 'y-dis' : ''}><input type="checkbox" checked={!!tg[k] && !dis} disabled={dis} onChange={(e) => setTg((x) => ({ ...x, [k]: e.target.checked }))} /><span>{l}</span></label>)}</div>
            <p className="yb-lbl">{L('Karakter', 'Character')}</p>
            <div className="yb-chars">{Object.keys(CHAR).map((c) => <button key={c} type="button" className={char === c ? 'y-on' : ''} aria-pressed={char === c} onClick={() => setChar(c)} aria-label={c}><img src={CHAR[c]} alt="" /></button>)}</div>
            <p className="yb-privacy"><Icon name="lock" size={14} />{L('Berbagi itu pilihanmu. ID karyawan, gaji, data kesehatan, lokasi persis, dan data keterlambatan tidak pernah dimasukkan.', 'Sharing is your choice. Employee ID, salary, health data, exact locations, and lateness are never included.')}</p>
          </div>
        </div>
        <footer>
          <div className="yb-targets">{TARGETS.map(([k, l]) => <button key={k} type="button" className={`y-t-${k}`} disabled={!!busy} onClick={() => run(() => shareCard(cv.current, name, k, en), k)}>{busy === k ? <span className="yb-spin y-sm" /> : <span className="yb-tic" aria-hidden="true">{k === 'instagram' ? 'IG' : k === 'facebook' ? 'f' : k === 'whatsapp' ? 'WA' : '♪'}</span>}<small>{l}</small></button>)}</div>
          <div className="yb-foot-row">
            <button type="button" className="yb-btn y-ghost" disabled={!!busy} onClick={() => run(() => downloadCard(cv.current, name), 'dl')}><Icon name="download" size={18} />{L('Unduh gambar', 'Download image')}</button>
            <button type="button" className="yb-btn" disabled={!!busy} onClick={() => run(() => shareCard(cv.current, name, null, en), 'more')}><Icon name="share" size={18} />{L('Bagikan lainnya', 'More options')}</button>
          </div>
          <small className="yb-msg" role="status">{msg || L('PNG 1080 × 1920 · Pilih aplikasinya (Instagram › Story, WhatsApp › Status, dst.) di menu bagikan HP.', "PNG 1080 × 1920 · Pick the app (Instagram › Story, WhatsApp › Status, etc.) in your phone's share menu.")}</small>
        </footer>
      </div>
    </div>
  )
}
