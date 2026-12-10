// Low-poly boz ayı. Ayak tabanı orijinde, yüzü +Z'ye bakar.
// poz({ ayaga: 0..1 (dört ayak -> iki ayak), otur: 0..1, ... })
import * as THREE from 'three';
import { mat, parca } from './karakter.js';

export function ayiYap({ kurk = 0x7a4a2b, acik = 0xc79a6b } = {}) {
  const kok = new THREE.Group();
  const mKurk = mat(kurk), mAcik = mat(acik), mSiyah = mat(0x1a1412);

  // Arka bacaklar (köke bağlı; oturunca öne uzanır)
  const arkalar = [-1, 1].map(s => {
    const p = new THREE.Group();
    p.position.set(0.36 * s, 0.72, -0.55);
    p.add(parca(new THREE.CylinderGeometry(0.22, 0.2, 0.72, 6), mKurk, 0, -0.36, 0));
    p.add(parca(new THREE.IcosahedronGeometry(0.2, 0), mKurk, 0, -0.66, 0.08));
    kok.add(p);
    return p;
  });

  // Gövde: kalça pivotundan döner (ayağa kalkınca öne-yukarı)
  const govde = new THREE.Group();
  govde.position.set(0, 0.75, -0.6);
  kok.add(govde);
  const g = new THREE.IcosahedronGeometry(0.82, 1);
  g.scale(0.88, 0.82, 1.28);
  govde.add(parca(g, mKurk, 0, 0.12, 0.6));
  const gobek = new THREE.IcosahedronGeometry(0.62, 1);
  gobek.scale(0.75, 0.55, 1.1);
  govde.add(parca(gobek, mAcik, 0, -0.18, 0.72));
  // kambur
  govde.add(parca(new THREE.IcosahedronGeometry(0.42, 0), mKurk, 0, 0.62, 1.0));

  // Ön bacaklar (omuz pivotu gövdeye bağlı)
  const onler = [-1, 1].map(s => {
    const p = new THREE.Group();
    p.position.set(0.42 * s, 0.05, 1.25);
    p.add(parca(new THREE.CylinderGeometry(0.2, 0.18, 0.78, 6), mKurk, 0, -0.38, 0));
    p.add(parca(new THREE.IcosahedronGeometry(0.2, 0), mKurk, 0, -0.78, 0.06));
    const el = new THREE.Group();
    el.position.set(0, -0.8, 0.12);
    p.add(el);
    p.el = el;
    govde.add(p);
    return p;
  });

  // Kafa
  const kafa = new THREE.Group();
  kafa.position.set(0, 0.42, 1.68);
  govde.add(kafa);
  const k = new THREE.IcosahedronGeometry(0.52, 1);
  k.scale(1, 0.92, 0.95);
  kafa.add(parca(k, mKurk));
  const burunG = new THREE.IcosahedronGeometry(0.25, 1);
  burunG.scale(0.95, 0.75, 1.15);
  kafa.add(parca(burunG, mAcik, 0, -0.13, 0.42));
  kafa.add(parca(new THREE.IcosahedronGeometry(0.085, 0), mSiyah, 0, -0.04, 0.7));
  const gozler = [-1, 1].map(s => {
    const gz = parca(new THREE.SphereGeometry(0.06, 8, 6), mSiyah, 0.21 * s, 0.13, 0.42);
    kafa.add(gz);
    return gz;
  });
  const kaslar = [-1, 1].map(s => {
    const b = parca(new THREE.BoxGeometry(0.16, 0.04, 0.04), mat(0x4a2c18), 0.21 * s, 0.25, 0.44);
    kafa.add(b);
    return b;
  });
  const kulaklar = [-1, 1].map(s => {
    const kp = new THREE.Group();
    kp.position.set(0.36 * s, 0.38, -0.05);
    kp.add(parca(new THREE.IcosahedronGeometry(0.15, 0), mKurk, 0, 0.06, 0));
    kp.add(parca(new THREE.IcosahedronGeometry(0.08, 0), mAcik, 0, 0.06, 0.08));
    kafa.add(kp);
    return kp;
  });
  const agiz = parca(new THREE.SphereGeometry(0.1, 8, 6), mat(0x5a1f1f), 0, -0.3, 0.52);
  kafa.add(agiz);

  const KALK = 1.32;
  kok.poz = ({
    ayaga = 0, otur = 0, kafaX = 0, kafaY = 0, kafaZ = 0,
    agizAcik = 0.15, uzgun = 0, goz = 1,
    onKol = [0, 0], adim = 0, kolAc = 0,
  } = {}) => {
    const a = ayaga * KALK;
    govde.rotation.x = -a;
    govde.position.y = 0.75 - otur * 0.42;
    // kafa yere değil ileri baksın
    kafa.rotation.set(a * 0.85 + kafaX + uzgun * 0.55, kafaY, kafaZ);
    // ön kollar: ayaktayken aşağı sarkıt, sonra onKol kadar kaldır
    onler.forEach((p, i) => {
      p.rotation.x = a * 0.75 - onKol[i] + (i ? -1 : 1) * Math.sin(adim) * 0.5 * (1 - ayaga);
      p.rotation.z = (i ? -1 : 1) * -kolAc;
    });
    arkalar.forEach((p, i) => {
      p.rotation.x = -otur * 1.35 + (i ? 1 : -1) * Math.sin(adim) * 0.45 * (1 - ayaga);
      p.position.y = 0.72 - otur * 0.42;
    });
    agiz.scale.set(1.2, 0.25 + agizAcik * 1.6, 0.7);
    gozler.forEach(gz => gz.scale.set(1, Math.max(0.12, goz), 1));
    kaslar.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * uzgun * 0.5; b.position.y = 0.25 + uzgun * 0.02; });
    kulaklar.forEach((kp, i) => { kp.rotation.z = (i ? -1 : 1) * uzgun * 0.9; });
  };
  kok.kafa = kafa;
  kok.onler = onler;
  kok.poz();
  return kok;
}
