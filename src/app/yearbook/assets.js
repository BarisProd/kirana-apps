// Aset Kirana Yearbook dari Noona. Latar p1–p13 = gambar template asli 'yearbook neww/asset' (534×971) diperbesar seragam 2× (tanpa distorsi,
// tanpa digabung dengan gambar guide). Rasio panggung mengikuti template: 534:971. Area desain = kotak ungu di folder guide (lihat ZONES).
export const BG_W = 534; export const BG_H = 971
import c_balance from './assets/c-balance.webp'
import c_early from './assets/c-early.webp'
import c_journey from './assets/c-journey.webp'
import c_milestone from './assets/c-milestone.webp'
import c_navigator from './assets/c-navigator.webp'
import c_rhythm from './assets/c-rhythm.webp'
import c_rising from './assets/c-rising.webp'
import c_steady from './assets/c-steady.webp'
import c_hijab from './assets/c-hijab.webp'
import c_hijab2 from './assets/c-hijab2.webp'
import c_strategist from './assets/c-strategist.webp'
import o_camera from './assets/o-camera.webp'
import o_cassette from './assets/o-cassette.webp'
import o_cd from './assets/o-cd.webp'
import o_clip from './assets/o-clip.webp'
import o_clock from './assets/o-clock.webp'
import o_floppy from './assets/o-floppy.webp'
import o_orbit from './assets/o-orbit.webp'
import o_pin from './assets/o-pin.webp'
import o_rings from './assets/o-rings.webp'
import o_star from './assets/o-star.webp'
import o_sticky from './assets/o-sticky.webp'
import o_torn from './assets/o-torn.webp'
import o_trophy from './assets/o-trophy.webp'
import o_washi from './assets/o-washi.webp'
import o_window from './assets/o-window.webp'
import p1 from './assets/p1.webp'
import p10 from './assets/p10.webp'
import p11 from './assets/p11.webp'
import p12 from './assets/p12.webp'
import p13 from './assets/p13.webp'
import p2 from './assets/p2.webp'
import p3 from './assets/p3.webp'
import p4 from './assets/p4.webp'
import p5 from './assets/p5.webp'
import p6 from './assets/p6.webp'
import p7 from './assets/p7.webp'
import p8 from './assets/p8.webp'
import p9 from './assets/p9.webp'
export const BG = { p1: p1, p10: p10, p11: p11, p12: p12, p13: p13, p2: p2, p3: p3, p4: p4, p5: p5, p6: p6, p7: p7, p8: p8, p9: p9 }
export const OBJ = { 'camera': o_camera, 'cassette': o_cassette, 'cd': o_cd, 'clip': o_clip, 'clock': o_clock, 'floppy': o_floppy, 'orbit': o_orbit, 'pin': o_pin, 'rings': o_rings, 'star': o_star, 'sticky': o_sticky, 'torn': o_torn, 'trophy': o_trophy, 'washi': o_washi, 'window': o_window }
export const CHAR = { 'balance': c_balance, 'early': c_early, 'journey': c_journey, 'milestone': c_milestone, 'navigator': c_navigator, 'rhythm': c_rhythm, 'rising': c_rising, 'steady': c_steady, 'strategist': c_strategist, 'hijab': c_hijab, 'hijab2': c_hijab2 } // hijab & hijab2: karakter perempuan berhijab (hanya pilihan di kartu Story)
// Area ungu per latar: [pusatX, pusatY, lebar, tinggi, sudut°] — X & lebar dalam % lebar template, Y & tinggi dalam % tinggi template.
// Diukur dari guide 1800×3200 (minAreaRect). Sudut ≠ 0 berarti area ungu miring → isi zona ikut diputar dengan sudut yang sama.
// Area berbentuk tangga/L (p12) dipecah jadi beberapa persegi panjang yang tidak saling tumpang.
// Semua teks, stiker, dan karakter WAJIB berada di dalam area ini.
export const ZONES = {
  p1: [[49.33, 37.0, 69.67, 43.06, 0], [49.81, 77.5, 54.88, 11.63, -9.3]],
  p2: [[44.17, 31.0, 56.79, 23.1, -8.3], [60.28, 59.55, 63.56, 9.53, 0], [53.94, 74.2, 76.11, 17.03, 0], [68.11, 88.8, 47.89, 9.47, 0]],
  p3: [[50.0, 46.86, 63.44, 69.35, -1.6]],
  p4: [[29.81, 13.06, 33.28, 3.78, -9.5], [52.17, 22.08, 77.3, 8.64, -9.5], [75.28, 28.56, 25.83, 4.14, -7.1], [51.06, 41.81, 83.28, 6.95, -8.6], [73.17, 48.7, 42.35, 8.11, -8.5], [30.39, 53.69, 25.85, 4.13, 9.9], [48.47, 68.45, 84.53, 19.12, 8.3], [41.56, 87.58, 39.25, 17.21, 8.6]],
  p5: [[52.64, 52.89, 78.06, 49.91, 0]],
  p6: [[56.47, 51.48, 75.83, 79.41, 0]],
  p7: [[46.6, 8.06, 68.89, 9.05, 0], [49.97, 50.67, 75.83, 52.66, 0], [65.17, 89.83, 59.44, 8.78, 0]],
  p8: [[49.97, 50.7, 75.83, 70.84, 0]],
  p9: [[53.39, 10.93, 43.67, 8.11, 0], [53.82, 48.34, 69.03, 64.93, 0], [53.15, 86.14, 41.64, 7.5, 0]],
  p10: [[53.97, 51.97, 67.83, 82.62, 0]],
  p11: [[50.94, 8.56, 55.0, 5.94, 0], [51.69, 48.55, 75.94, 52.34, 0], [51.53, 82.78, 76.06, 7.81, 0], [51.69, 92.66, 76.06, 5.94, 0]],
  p12: [[51.53, 20.41, 60.94, 8.12, 0], [46.44, 28.22, 50.78, 7.5, 0], [38.17, 35.81, 34.33, 7.69, 0], [77.99, 57.95, 27.56, 32.19, -10], [64.38, 79.13, 59.44, 5.62, -10], [39.72, 62.02, 39.0, 21.88, -8.5]],
  p13: [[49.39, 14.5, 33.67, 5.87, 0], [50.0, 50.97, 61.0, 47.0, 0], [51.36, 90.17, 41.94, 11.53, 0]],
}
