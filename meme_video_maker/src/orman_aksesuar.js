// Orman: zemin, çam ağaçları, çalı, mantar, kütük, tavla ve zarlar.
import * as THREE from 'three';
import { mat, parca } from './karakter.js';
import { rastgele } from './aksesuar.js';

export function zeminYap() {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(160, 160, 48, 48).toNonIndexed();
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const r = Math.hypot(x, z);
    const n = Math.sin(x * 0.7 + z * 0.4) * Math.cos(z * 0.6 - x * 0.3);
    p.setY(i, r < 7 ? n * 0.03 : n * 0.25 * Math.min(1, (r - 7) / 6));
  }
  geo.computeVertexNormals();
  const z = new THREE.Mesh(geo, mat(0x557f3b));
  z.receiveShadow = true;
  g.add(z);
  // açıklık: daha açık çimen + toprak patika
  const acik = new THREE.Mesh(new THREE.CircleGeometry(6.5, 16), mat(0x86ad55));
  acik.rotation.x = -Math.PI / 2;
  acik.position.y = 0.015;
  acik.receiveShadow = true;
  g.add(acik);
  const toprak = new THREE.Mesh(new THREE.CircleGeometry(2.6, 12), mat(0x9b8158));
  toprak.rotation.x = -Math.PI / 2;
  toprak.scale.set(1.25, 0.8, 1);
  toprak.position.set(0.2, 0.02, 0.3);
  toprak.receiveShadow = true;
  g.add(toprak);
  return g;
}

export function camYap(boy = 1, tohum = 1) {
  const r = rastgele(tohum);
  const c = new THREE.Group();
  c.add(parca(new THREE.CylinderGeometry(0.16 * boy, 0.24 * boy, 1.4 * boy, 6), mat(0x5e3d26), 0, 0.7 * boy, 0));
  const tonlar = [0x2d6a3e, 0x357a47, 0x2a5f3a];
  for (let i = 0; i < 3; i++) {
    const kon = parca(new THREE.ConeGeometry((1.5 - i * 0.38) * boy, (1.9 - i * 0.25) * boy, 7), mat(tonlar[i]), 0, (1.6 + i * 1.05) * boy, 0);
    kon.rotation.y = r() * 3;
    c.add(kon);
  }
  return c;
}

export function ormanDoldur(sahne, korunan) {
  const r = rastgele(11);
  let n = 0;
  for (let i = 0; i < 400 && n < 70; i++) {
    const a = r() * Math.PI * 2, d = 7.5 + r() * 32;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (korunan(x, z)) continue;
    const c = camYap(0.8 + r() * 0.9, i + 3);
    c.position.set(x, 0, z);
    sahne.add(c);
    n++;
  }
  // çalılar, mantarlar, taşlar
  const mCali = [mat(0x3f7a3a), mat(0x4c8c43)];
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = 3.6 + r() * 6;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (korunan(x, z)) continue;
    const s = 0.35 + r() * 0.45;
    sahne.add(parca(new THREE.IcosahedronGeometry(s, 0), mCali[i % 2], x, s * 0.6, z));
  }
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, d = 2.8 + r() * 3.5;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (korunan(x, z)) continue;
    sahne.add(mantarYap(x, z, 0.7 + r() * 0.6));
  }
}

function mantarYap(x, z, s) {
  const m = new THREE.Group();
  m.add(parca(new THREE.CylinderGeometry(0.04, 0.05, 0.16, 5), mat(0xf1e6d0), 0, 0.08, 0));
  m.add(parca(new THREE.ConeGeometry(0.13, 0.1, 7), mat(0xc0392b), 0, 0.19, 0));
  m.position.set(x, 0, z);
  m.scale.setScalar(s);
  return m;
}

export function kutukYap() {
  const k = new THREE.Group();
  k.add(parca(new THREE.CylinderGeometry(0.58, 0.68, 0.72, 9), mat(0x6e4a2e), 0, 0.36, 0));
  k.add(parca(new THREE.CylinderGeometry(0.55, 0.55, 0.02, 9), mat(0xd2ad7a), 0, 0.725, 0));
  k.add(parca(new THREE.CylinderGeometry(0.3, 0.3, 0.022, 9), mat(0xc29a66), 0, 0.73, 0));
  k.ustY = 0.74;
  return k;
}

// Açık tavla: uzun kenarı Z boyunca, menteşe X ekseni (z=0) üzerinde.
// ac(0..1): 0 kapalı (kutu), 1 tamamen açık. puller(0..1): dizilmiş pulların oranı.
export function tavlaYap() {
  const t = new THREE.Group();
  const mKoyu = mat(0x5d3519), mAcik = mat(0xd8a66a), mKir = mat(0x8e1f1f), mKrem = mat(0xf2e4c4);
  const L = 0.56, W = 0.84;
  const yarilar = [-1, 1].map(s => {
    const pivot = new THREE.Group();
    t.add(pivot);
    const ic = new THREE.Group();
    ic.position.z = (s * L) / 2;
    pivot.add(ic);
    ic.add(parca(new THREE.BoxGeometry(W, 0.05, L), mKoyu, 0, 0.025, 0));
    ic.add(parca(new THREE.BoxGeometry(W - 0.07, 0.012, L - 0.06), mAcik, 0, 0.055, 0));
    // kenar çıtaları
    ic.add(parca(new THREE.BoxGeometry(W, 0.04, 0.03), mKoyu, 0, 0.07, (s * (L - 0.015)) / 2 * 1));
    // 12 hane: 6 yakın kenarda, 6 uzak kenarda, merkeze doğru sivri
    for (const kenar of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const sh = new THREE.Shape();
        const w = 0.068;
        sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, 0.3);
        const geo = new THREE.ShapeGeometry(sh);
        geo.rotateX(-Math.PI / 2);   // düz yat, uç -Z'ye
        const m = new THREE.Mesh(geo, (i + (kenar > 0 ? 1 : 0)) % 2 ? mKir : mKrem);
        m.receiveShadow = true;
        // kenar=-1: X'in eksi kenarı, uç +X'e baksın
        m.rotation.y = kenar < 0 ? -Math.PI / 2 : Math.PI / 2;
        m.position.set(kenar * (W / 2 - 0.045), 0.063, -L / 2 + 0.055 + i * 0.081);
        ic.add(m);
      }
    }
    pivot.ic = ic;
    return pivot;
  });
  // Pullar: başlangıç dizilişine yakın kümeler (sadece açıkken görünür)
  const pulGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.018, 10);
  const mBeyaz = mat(0xf7f1e6, { roughness: 0.5 }), mSiyah = mat(0x2a1a12, { roughness: 0.5 });
  const diz = [
    [-1, 0, 2, mBeyaz], [-1, 5, 5, mSiyah], [1, 0, 2, mSiyah], [1, 5, 5, mBeyaz],
    [-1, 9, 3, mSiyah], [1, 9, 3, mBeyaz], [-1, 11, 5, mBeyaz], [1, 11, 5, mSiyah],
  ];
  t.pullar = [];
  for (const [kenar, hane, adet, m] of diz) {
    for (let j = 0; j < adet; j++) {
      const p = parca(pulGeo, m);
      const z = hane < 6 ? -0.505 + hane * 0.081 : 0.055 + (hane - 6) * 0.081;
      p.hedef = new THREE.Vector3(kenar * (W / 2 - 0.07 - j * 0.07), 0.075, z);
      t.add(p);
      t.pullar.push(p);
    }
  }
  t.ac = (k, pulOran = 0) => {
    // sol yarı menteşe etrafında katlanır
    yarilar[0].rotation.x = -(1 - k) * Math.PI;
    yarilar[0].position.y = (1 - k) * 0.1;
    t.pullar.forEach((p, i) => {
      const e = Math.max(0, Math.min(1, pulOran * t.pullar.length - i));
      p.visible = k > 0.98 && e > 0;
      p.position.copy(p.hedef);
      p.position.y += (1 - e) * 0.25;
      p.scale.setScalar(0.4 + 0.6 * e);
    });
  };
  t.ac(1, 1);
  return t;
}

const PIP = {
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]],
};
export function zarYap(deger) {
  const z = new THREE.Group();
  const a = 0.085;
  z.add(parca(new THREE.BoxGeometry(a, a, a), mat(0xfbfaf5, { roughness: 0.4 })));
  const mNokta = mat(0x1a1a1a);
  for (const [x, y] of PIP[deger]) {
    const n = parca(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 8), mNokta, x * 0.022, a / 2 + 0.001, y * 0.022);
    z.add(n);
  }
  // yanlara da birkaç nokta (dönerken boş görünmesin)
  for (const [ax, ay, az, rx, rz] of [[a / 2, 0, 0, 0, Math.PI / 2], [0, 0, a / 2, Math.PI / 2, 0], [-a / 2, 0, 0, 0, Math.PI / 2]]) {
    const n = parca(new THREE.CylinderGeometry(0.01, 0.01, 0.004, 8), mNokta, ax * 1.02, ay, az * 1.02);
    n.rotation.set(rx, 0, rz);
    z.add(n);
  }
  return z;
}
