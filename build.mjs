import { build } from '/opt/npm-tools/node_modules/esbuild/lib/main.js';
import fs from 'fs';
// node build.mjs        → web lengkap (dist/index.html)
// node build.mjs --app  → aplikasi karyawan (dist-app/index.html). Font @fontsource diganti Google Fonts di pratinjau.
const APP = process.argv.includes('--app')
// node build.mjs --portal=admin  → artifact Admin (Root, Superadmin, Admin) → dist-admin/
// node build.mjs --portal=public → artifact Public (Branch, Talent, Mitra) → dist-public/
const PORTAL = (process.argv.find((a) => a.startsWith('--portal=')) || '--portal=all').split('=')[1]
const stubFonts = { name:'stub-fontsource', setup(b){ b.onResolve({filter:/^@fontsource\//},()=>({path:'fs',namespace:'stub'})); b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'',loader:'css'})) } }
// Plugin native Capacitor tidak terpasang di lingkungan pratinjau → diganti modul kosong (fitur native otomatis nonaktif)
const stubNative = { name:'stub-native', setup(b){ b.onResolve({filter:/^(@capacitor\/(haptics|local-notifications|share|filesystem|app)|@aparajita\/capacitor-biometric-auth)$/},(a)=>({path:a.path,namespace:'capstub'})); b.onLoad({filter:/.*/,namespace:'capstub'},()=>({contents:'export const App=undefined, Haptics=undefined, ImpactStyle={}, NotificationType={}, LocalNotifications=undefined, BiometricAuth=undefined, Share=undefined, Filesystem=undefined, Directory={}; export default {}',loader:'js'})) } }
// Konten .md diimpor sebagai teks: `import x from './a.md?raw'` (Vite mendukung ?raw bawaan; ini padanannya untuk esbuild)
// Library pencocokan wajah tidak dibundel ke pratinjau satu-berkas (mesin 'prototipe' dipakai di sana)
const stubFace = { name:'stub-face', setup(b){ b.onResolve({filter:/^@vladmandic\/human$/},(a)=>({path:a.path,namespace:'facestub'})); b.onLoad({filter:/.*/,namespace:'facestub'},()=>({contents:'export default undefined',loader:'js'})) } }
const rawText = { name:'raw-text', setup(b){ b.onResolve({filter:/\?raw$/},(a)=>({path:new URL(a.path.replace(/\?raw$/,''),'file://'+a.resolveDir+'/').pathname,namespace:'raw'})); b.onLoad({filter:/.*/,namespace:'raw'},(a)=>({contents:fs.readFileSync(a.path,'utf8'),loader:'text'})) } }
const r = await build({ entryPoints:[APP ? 'src/app/main.jsx' : 'src/main.jsx'], plugins:[stubFonts, stubNative, stubFace, rawText], bundle:true, write:false, outdir:'dist', jsx:'automatic', minify:true, format:'iife', target:'es2020',
  nodePaths:['/opt/npm-tools/node_modules'], loader:{'.css':'css','.png':'dataurl','.webp':'dataurl'},
  define:{'import.meta.env':'{"VITE_DATA_SOURCE":"mock","VITE_FACE_ENGINE":"prototipe","MODE":"production"}','process.env.NODE_ENV':'"production"','__PORTAL__':JSON.stringify(APP ? 'all' : PORTAL)}, external:['firebase/*'], logLevel:'warning'});
let js='',css='';for(const f of r.outputFiles){if(f.path.endsWith('.js'))js=f.text;if(f.path.endsWith('.css'))css=f.text;}
const html=`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0a5950"><link rel="icon" type="image/png" href="data:image/png;base64,${fs.readFileSync('public/favicon.png').toString('base64')}"><link rel="apple-touch-icon" href="data:image/png;base64,${fs.readFileSync('public/apple-touch-icon.png').toString('base64')}"><title>${process.env.KIRANA_TITLE || (APP ? "Kirana Karyawan" : PORTAL === 'admin' ? "Kirana Admin" : "Kirana HRIS")}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body>${APP ? (fs.readFileSync('app.html','utf8').match(/<!--splash-->([\s\S]*?)<!--\/splash-->/) || ['',''])[1] : ''}<div id="root"></div><script>${js.replace(/<\/script/g,'<\\/script')}</script></body></html>`;
const OUT = APP ? 'dist-app' : PORTAL === 'all' ? 'dist' : 'dist-' + PORTAL;fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(OUT+'/index.html',html);console.log('ok',(html.length/1024).toFixed(0)+'KB');
