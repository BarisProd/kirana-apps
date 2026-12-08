// Tahap seleksi yang dilihat TALENT, diturunkan dari Seleksi 9 tahap milik Branch (s.seleksi).
// Disetujui Noona 8 Des 2026:
//   1. Pre-test & berkas        ← Branch tahap 1 (saat melamar)
//   2. Pilih jadwal wawancara   ← Branch tahap 3–4 (lolos tahap 1 + undangan sudah di-blast)
//   3. Wawancara                ← Branch tahap 5 (jadwal disetujui Branch)
//   4. Pengumuman               ← Branch tahap 6 (Branch sedang memilih talent)
//   5. Tawaran kontrak          ← Branch tahap 7–9 (terpilih, kontrak diatur)
//   + status akhir: "Tidak lolos" (otomatis kembali ke Talent Pool) atau "Diterima"
// Tahap 2 (Atur Penilaian) & 8 (Tutup Lowongan) Branch adalah kerja internal, tidak ditampilkan ke talent.
export const TAHAP_TALENT = ['Pre-test & berkas', 'Pilih jadwal wawancara', 'Wawancara', 'Pengumuman', 'Tawaran kontrak']

const tgl = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '')
const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID')

export function statusLamaran(s, c) {
  const x = s.seleksi?.[c.job]; const k = x?.kandidat?.find((q) => q.id === c.id)
  if (!x || !k) {
    // data seleksi belum ada (mis. aplikasi mode demo tanpa portal Branch): pakai tahap lama, dipetakan kasar
    const t = Math.min(5, Math.max(1, c.tahap === 1 || c.tahap === 2 ? 1 : c.tahap === 3 ? 2 : c.tahap === 4 ? 3 : 4))
    return { tahap: t, akhir: null, pesan: 'Lamaranmu sedang diproses Branch.', aksi: t === 2 ? 'jadwal' : null }
  }
  const slots = x.jadwal?.slots || []; const minta = slots.find((z) => z.req?.includes(k.id)); const slot = slots.find((z) => z.id === k.slot)
  const gagal = (tahap, pesan) => ({ tahap, akhir: 'gagal', pesan: pesan + ' Profilmu tetap ada di Talent Pool untuk lowongan berikutnya.', aksi: null, x, k })
  if (k.dipilih) {
    const kt = k.kontrak
    if (x.closed || x.stage >= 9) return { tahap: 5, akhir: 'lolos', pesan: kt ? `Selamat, kamu diterima! Kontrak mulai ${tgl(kt.mulai)}, THP ${rp(kt.thp)}. Offering letter & PKWT dikirim lewat menu Kontrak.` : 'Selamat, kamu diterima! Offering letter dikirim lewat menu Kontrak.', aksi: 'kontrak', x, k }
    return { tahap: 5, akhir: null, pesan: kt ? `Kamu terpilih! Branch sedang menyiapkan kontrak (mulai ${tgl(kt.mulai)}).` : 'Kamu terpilih! Branch sedang menyiapkan tawaran kontrak.', aksi: null, x, k }
  }
  if (x.stage >= 7 || x.closed) return gagal(k.slot ? 4 : k.lolos1 ? 2 : 1, 'Terima kasih sudah ikut seleksi. Kali ini kamu belum terpilih.')
  if (k.slot) {
    const sudahWawancara = (k.grades || []).length > 0 || k.abstain || (slot && slot.tgl < new Date().toISOString().slice(0, 10))
    if (x.stage >= 6 && sudahWawancara) return k.abstain ? gagal(3, 'Kamu tercatat tidak hadir di wawancara.') : { tahap: 4, akhir: null, pesan: 'Wawancara selesai. Branch sedang memilih talent — hasilnya diumumkan di sini.', aksi: null, x, k }
    return { tahap: 3, akhir: null, pesan: `Wawancara ${tgl(slot?.tgl)} pukul ${slot?.jam || '—'} WIB.${x.jadwal.link ? ' Link meeting sudah tersedia.' : ''}`, aksi: 'jadwal', link: x.jadwal.link, slot, x, k }
  }
  if (k.lolos1) {
    if (!x.blast) return { tahap: 1, akhir: null, pesan: 'Kamu lolos pre-test & berkas 🎉 Tunggu undangan jadwal wawancara dari Branch.', aksi: null, x, k }
    if (minta) return { tahap: 2, akhir: null, pesan: `Pilihan jadwalmu (${tgl(minta.tgl)} ${minta.jam}) menunggu persetujuan Branch.`, aksi: 'jadwal', minta, x, k }
    return { tahap: 2, akhir: null, pesan: `Pilih jadwal wawancara${x.jadwal.akhir ? ' paling lambat ' + tgl(x.jadwal.akhir) : ''}.`, aksi: 'jadwal', x, k }
  }
  if (x.stage >= 2 && !k.telat) return gagal(1, 'Hasil pre-test & berkasmu belum memenuhi untuk lanjut ke wawancara.')
  if (k.telat) return { tahap: 1, akhir: null, pesan: 'Lamaranmu masuk saat Branch sudah memulai wawancara. Pre-test & berkasmu tetap ditinjau Branch.', aksi: k.pretest ? null : 'pretest', x, k }
  return { tahap: 1, akhir: null, pesan: k.pretest ? 'Pre-test & berkasmu sedang dinilai Branch.' : 'Selesaikan pre-test dan lengkapi berkas di Biodata supaya bisa dinilai Branch.', aksi: k.pretest ? null : 'pretest', x, k }
}
