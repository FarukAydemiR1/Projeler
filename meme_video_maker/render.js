#!/usr/bin/env node
// Kullanım:
//   node render.js                              -> cikti/issiz_ada.mp4 (1080x1920, 30fps, sesli)
//   node render.js --senaryo issiz_ada --cikti cikti/x.mp4
//   node render.js --onizleme                   -> yarım çözünürlük, hızlı
//   node render.js --kare 12.5                  -> tek kare PNG (kontrol için)
//   node render.js --canli                      -> tarayıcıda açılacak adresi yazar
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const KOK = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const args = process.argv.slice(2);
const arg = (ad, varsayilan) => {
  const i = args.indexOf('--' + ad);
  if (i < 0) return varsayilan;
  const v = args[i + 1];
  return v === undefined || v.startsWith('--') ? true : v;
};
const senaryo = arg('senaryo', 'issiz_ada');
const onizleme = !!arg('onizleme', false);
const kare = arg('kare', null);
const canli = !!arg('canli', false);
const cikti = path.resolve(KOK, arg('cikti', `cikti/${senaryo}${onizleme ? '_onizleme' : ''}.mp4`));

// ---- statik sunucu ----
const TIPLER = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const sunucu = http.createServer((req, res) => {
  const yol = path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  const dosya = path.join(KOK, yol);
  if (!dosya.startsWith(KOK) || !fs.existsSync(dosya) || fs.statSync(dosya).isDirectory()) {
    res.writeHead(404); return res.end('yok');
  }
  res.writeHead(200, { 'Content-Type': TIPLER[path.extname(dosya)] || 'application/octet-stream' });
  fs.createReadStream(dosya).pipe(res);
});
await new Promise(r => sunucu.listen(canli ? 5173 : 0, '127.0.0.1', r));
const port = sunucu.address().port;
const url = `http://127.0.0.1:${port}/src/index.html?senaryo=${senaryo}`;

if (canli) {
  console.log(`Önizleme: ${url}\n(Tıklayınca baştan başlar. Kapatmak için Ctrl+C)`);
  await new Promise(() => {});
}

// ---- tarayıcı ----
let chromium;
try { ({ chromium } = require('playwright')); } catch {
  console.error('Playwright bulunamadı: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}
const tarayici = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const sayfa = await tarayici.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: onizleme ? 1 : 2 });
sayfa.on('pageerror', e => console.error('Sayfa hatası:', e.message));
sayfa.on('console', m => m.type() === 'error' && console.error('Konsol:', m.text()));
await sayfa.goto(url + '&render=1');
await sayfa.waitForFunction(() => window.__meme?.hazir, null, { timeout: 60000 });
const { sure, fps, senaryo: meta } = await sayfa.evaluate(() => ({ sure: __meme.sure, fps: __meme.fps, senaryo: __meme.senaryo }));

fs.mkdirSync(path.dirname(cikti), { recursive: true });

if (kare !== null) {
  await sayfa.evaluate(t => __meme.setTime(t), parseFloat(kare));
  const png = cikti.replace(/\.mp4$/, `_t${kare}.png`);
  await sayfa.screenshot({ path: png });
  console.log(png);
  await tarayici.close(); sunucu.close();
  process.exit(0);
}

// ---- ses: kodla üretilir. Ortam sesi (senaryo.ambiyans) + her sahne geçişinde "tık"
// + sahnelerin "ses" alanındaki efektler (duduk, kukreme, zar, tada, utanc, pop, kapi) ----
const zarf = (a, d, giris = 8, cikis = 4) =>
  `between(t,${a},${a + d})*min(1,max(0,t-${a})*${giris})*min(1,max(0,${a + d}-t)*${cikis})`;
const tik = (c, f, g) => `between(t,${c},${c + 0.12})*exp(-max(0,t-${c})*45)*sin(2*PI*${f}*(t-${c}))*${g}`;
const EFEKT = {
  duduk: b => `${zarf(b + 0.3, 1.6)}*(0.32*sin(2*PI*110*t)+0.2*sin(2*PI*165*t)+0.08*sin(2*PI*220*t))`,
  kukreme: b => `${zarf(b + 0.2, 1.4, 6, 3)}*(0.38*sin(2*PI*68*t+3*sin(2*PI*9*t))+0.22*sin(2*PI*102*t+2*sin(2*PI*13*t)))*(0.6+0.4*sin(2*PI*17*t))`,
  zar: b => [0, 0.09, 0.19, 0.26, 0.35, 0.41].map((o, i) => tik(b + 0.15 + o, i % 2 ? 1500 : 2400, 0.3)).join('+'),
  tada: b => `${zarf(b + 0.1, 0.16, 60, 20)}*0.25*sin(2*PI*523*t)+${zarf(b + 0.26, 0.7, 60, 2)}*0.28*(sin(2*PI*784*t)+0.3*sin(2*PI*1568*t))`,
  pop: b => `${zarf(b + 0.05, 0.14, 80, 20)}*0.25*sin(2*PI*(300*(t-${b})+1800*(t-${b})*(t-${b})))`,
  kapi: b => [0.3, 0.91, 1.52].map(o => `between(t,${b + o},${b + o + 0.15})*exp(-max(0,t-${b + o})*28)*(0.55*sin(2*PI*120*(t-${b + o}))+0.25*sin(2*PI*310*(t-${b + o})))`).join('+'),
  utanc: b => [392, 370, 349].map((f, i) => `${zarf(b + 0.2 + i * 0.38, 0.34, 30, 12)}*0.22*(sin(2*PI*${f}*t)+0.35*sin(2*PI*${2 * f}*t))`).join('+') +
    `+${zarf(b + 1.34, 1.0, 30, 2)}*0.22*(sin(2*PI*(330*t+1.2*sin(2*PI*6*t)))+0.35*sin(2*PI*(660*t+2.4*sin(2*PI*6*t))))`,
};
const AMBIYANS = {
  dalga: `anoisesrc=color=brown:amplitude=0.25:sample_rate=44100:duration=${sure},lowpass=f=500,volume='0.22+0.12*sin(2*PI*t/5.5)':eval=frame`,
  apartman: `anoisesrc=color=brown:amplitude=0.08:sample_rate=44100:duration=${sure},lowpass=f=250`,
  orman: `anoisesrc=color=pink:amplitude=0.06:sample_rate=44100:duration=${sure},lowpass=f=900,volume='0.5+0.3*sin(2*PI*t/7)':eval=frame`,
};
// ormanda ara ara kuş cıvıltısı
const kuslar = meta.ambiyans === 'orman'
  ? [1.1, 4.6, 9.3, 14.1, 19.7, 24.4].filter(c => c < sure - 1).map(c =>
      [0, 0.16].map(o => `${zarf(c + o, 0.11, 60, 30)}*0.07*sin(2*PI*(3300*t+40*sin(2*PI*14*t)))`).join('+')).join('+')
  : '';

let bas = 0;
const baslar = meta.sahneler.map(s => { const b = bas; bas += s.sure; return { b, s }; });
const parcalar = baslar.slice(1).map(({ b }) => tik(b, 720, 0.22));
for (const { b, s } of baslar) {
  for (const ad of [].concat(s.ses || [])) {
    if (!EFEKT[ad]) { console.warn(`Bilinmeyen ses efekti: ${ad}`); continue; }
    parcalar.push(EFEKT[ad](b));
  }
}
if (kuslar) parcalar.push(kuslar);
const sesFiltre =
  `${AMBIYANS[meta.ambiyans] || AMBIYANS.dalga}[ortam];` +
  `aevalsrc='${parcalar.join('+')}':s=44100:d=${sure}[efekt];` +
  `[ortam][efekt]amix=inputs=2:normalize=0,afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, sure - 0.6)}:d=0.6,alimiter=limit=0.9[ses]`;

const ffmpeg = spawn('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo',
  '-filter_complex', sesFiltre,
  '-map', '0:v', '-map', '[ses]',
  '-c:v', 'libx264', '-preset', onizleme ? 'veryfast' : 'medium', '-crf', onizleme ? '26' : '18',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  '-c:a', 'aac', '-b:a', '160k', '-shortest', '-t', String(sure),
  cikti,
], { stdio: ['pipe', 'inherit', 'inherit'] });

const toplam = Math.round(sure * fps);
const t0 = Date.now();
for (let i = 0; i < toplam; i++) {
  await sayfa.evaluate(t => __meme.setTime(t), i / fps);
  const jpg = await sayfa.screenshot({ type: 'jpeg', quality: 93 });
  if (!ffmpeg.stdin.write(jpg)) await new Promise(r => ffmpeg.stdin.once('drain', r));
  if (i % 30 === 0 || i === toplam - 1) {
    const gecen = (Date.now() - t0) / 1000;
    process.stdout.write(`\rKare ${i + 1}/${toplam}  (${gecen.toFixed(0)} sn, kalan ~${((gecen / (i + 1)) * (toplam - i - 1)).toFixed(0)} sn)   `);
  }
}
ffmpeg.stdin.end();
const kod = await new Promise(r => ffmpeg.on('close', r));
await tarayici.close();
sunucu.close();
console.log(kod === 0 ? `\nHazır: ${cikti}` : `\nffmpeg hata kodu: ${kod}`);
process.exit(kod);
