// Senaryoyu yükler, zaman çizelgesini kurar ve her kareyi t (saniye) değerine göre
// deterministik olarak çizer. Render modunda Playwright window.__meme.setTime(t) çağırır;
// tarayıcıda açınca gerçek zamanlı oynar (tıkla: baştan başlat).
import { Katman } from './overlay.js';

const W = 540, H = 960;
const params = new URLSearchParams(location.search);
const senaryoAdi = params.get('senaryo') || 'issiz_ada';
const renderModu = params.has('render');

const senaryo = await (await fetch(`/senaryolar/${senaryoAdi}.json`)).json();

// Zaman çizelgesi: her sahnenin başlangıç/bitişi; olay adı -> {bas, son}
let t0 = 0;
const sahneler = senaryo.sahneler.map((s, i) => {
  const x = { ...s, i, bas: t0, son: t0 + s.sure };
  t0 += s.sure;
  return x;
});
const sure = t0 + (senaryo.son_bekleme || 0);
const olaylar = {};
for (const s of sahneler) for (const o of s.olaylar || []) olaylar[o] = { bas: s.bas, son: s.son };

const sahneEl = document.getElementById('sahne');
const olcekle = () => {
  const k = renderModu ? 1 : Math.min(innerWidth / W, innerHeight / H);
  sahneEl.style.transform = `translate(${-W * k / 2}px, ${-H * k / 2}px) scale(${k})`;
};
olcekle();
addEventListener('resize', olcekle);

const { Dunya } = await import(`./dunyalar/${senaryo.dunya || 'ada'}.js`);
const dunya = new Dunya(sahneEl, W, H, olaylar);
const katman = new Katman(sahneEl);

function setTime(t) {
  let s = sahneler.find(x => t >= x.bas && t < x.son) || sahneler[sahneler.length - 1];
  const p = Math.min(1, (t - s.bas) / s.sure);
  dunya.ciz(t, s, p);
  katman.guncelle(t, s, sahneler);
}

await document.fonts.ready;
setTime(0);

window.__meme = { sure, fps: senaryo.fps || 30, setTime, senaryo, hazir: true };

if (!renderModu) {
  let bas = performance.now();
  sahneEl.addEventListener('click', () => (bas = performance.now()));
  const dongu = () => {
    const t = ((performance.now() - bas) / 1000) % sure;
    setTime(t);
    requestAnimationFrame(dongu);
  };
  dongu();
}
