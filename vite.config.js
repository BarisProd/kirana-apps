import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static build (tanpa SSR). base './' agar bisa dibungkus WebView Android/iOS & di-hosting di mana saja.
export default defineConfig({
  plugins: [react()],
  base: './',
  // KIRANA_PORTAL=admin → hanya Root/Superadmin/Admin; =public → Branch/Talent/Mitra; kosong → semua
  define: { __PORTAL__: JSON.stringify(process.env.KIRANA_PORTAL || 'all') },
  build: { outDir: 'dist', sourcemap: false }
})
