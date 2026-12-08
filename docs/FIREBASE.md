# Menyambungkan Kirana ke Firebase (Cloud Firestore)

Tujuannya: Admin, Public (Branch/Talent/Mitra), dan aplikasi karyawan (APK/PWA) memakai **data yang sama**.
Contohnya, cuti yang diajukan dari aplikasi langsung muncul di approval Admin, dan data tidak hilang saat halaman dimuat ulang.

> Penting
> - Sinkron hanya jalan di versi yang di-*hosting*: APK, PWA di GitHub Pages, dan portal web di GitHub Pages (`/admin/`, `/web/`).
>   **Artefak di claude.ai tetap mode demo**, karena artefak tidak bisa menghubungi server luar.
> - Ini masih tahap prototipe: semua pengguna masuk anonim ke Firebase. Jadi **pakai data contoh saja**.
>   Login per role dan aturan akses di server menyusul sebelum dipakai dengan data asli.

## 1. Buat proyek Firebase (sekali, ±10 menit)
1. Buka https://console.firebase.google.com → **Add project** → beri nama, misalnya `kirana-demo`. Google Analytics tidak wajib.
2. Menu **Build › Firestore Database** → **Create database** → lokasi `asia-southeast2 (Jakarta)` → mode **production**.
3. Tab **Rules** di Firestore → hapus isinya → tempel isi file `firestore.rules` dari repo → **Publish**.
4. Menu **Build › Authentication** → **Get started** → tab **Sign-in method** → aktifkan **Anonymous**.
5. **Project settings** (ikon gerigi) → **Your apps** → ikon **Web `</>`** → beri nama `kirana-web` → **Register app**.
   Muncul `firebaseConfig` berisi 6 nilai (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
   Nilai ini memang dipakai di aplikasi web/APK dan bukan password; keamanan diatur lewat Rules di langkah 3.
6. **Authentication › Settings › Authorized domains** → **Add domain** → `<akun-github>.github.io`.

## 2. Masukkan konfigurasi ke GitHub (sekali)
Repo di GitHub → **Settings › Secrets and variables › Actions** → tab **Variables** → **New repository variable**. Isi satu per satu:

| Nama | Isi |
|---|---|
| `VITE_DATA_SOURCE` | `firestore` |
| `VITE_KIRANA_TENANT` | `demo` (beda nama = ruang data terpisah) |
| `VITE_FIREBASE_API_KEY` | nilai `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | nilai `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | nilai `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | nilai `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | nilai `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | nilai `appId` |

## 3. Bangun ulang
Push ke `main` (atau tab **Actions** → jalankan ulang workflow). Hasilnya:
- **APK**: workflow *Android APK*.
- **PWA + portal web** (workflow *PWA (GitHub Pages)*):
  - aplikasi karyawan: `https://<akun>.github.io/<repo>/`
  - portal Admin: `https://<akun>.github.io/<repo>/admin/`
  - portal Public: `https://<akun>.github.io/<repo>/web/`

Saat pertama kali dibuka dan Firestore masih kosong, aplikasi mengunggah data contoh sebagai data awal.
Setelah itu semua perangkat membaca dan menulis data yang sama.

## Cara kerjanya (untuk developer)
- `src/services/cloud.js`: tiap koleksi state (jobs, leaves, events, …) disimpan di `kirana/{tenant}/state/{nama}`.
  Isinya JSON, dipotong per ±900 KB bila besar. Perubahan lokal dikirim tiap 800 ms, dan perubahan dari perangkat lain masuk lewat `onSnapshot`.
- Pilihan tampilan per perangkat (`myBranch`, simulasi talent) tidak ikut disinkron.
- Mode demo (default, `VITE_DATA_SOURCE=mock`) tidak berubah sama sekali.
- Mengosongkan data: hapus koleksi `kirana/{tenant}/state` di Firestore, lalu buka aplikasi lagi.
- Batas prototipe: kalau dua orang mengubah koleksi yang sama di detik yang sama, perubahan terakhir yang menang.
