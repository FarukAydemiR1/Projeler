// Ada, deniz, palmiye, çaydanlık, buhar, hindistan cevizi, ince belli bardak, gemi.
import * as THREE from 'three';
import { mat, parca } from './karakter.js';

// Basit deterministik rastgele
export function rastgele(tohum) {
  let s = tohum >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function denizYap() {
  const geo = new THREE.PlaneGeometry(320, 320, 70, 70).toNonIndexed();
  geo.rotateX(-Math.PI / 2);
  const taban = geo.attributes.position.array.slice();
  const deniz = new THREE.Mesh(geo, mat(0x2a9fc7, { roughness: 0.45, metalness: 0.05 }));
  deniz.receiveShadow = true;
  deniz.dalga = (x, z, t) =>
    0.16 * Math.sin(x * 0.28 + t * 1.3) + 0.12 * Math.cos(z * 0.33 + t * 1.0) +
    0.05 * Math.sin((x + z) * 0.9 + t * 2.1) - 0.5;
  deniz.guncelle = t => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) p[i + 1] = deniz.dalga(taban[i], taban[i + 2], t);
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return deniz;
}

export function adaYap() {
  const ada = new THREE.Group();
  const r = rastgele(7);
  const kum = new THREE.CylinderGeometry(6.2, 8.2, 1.4, 14, 2);
  const p = kum.attributes.position;
  for (let i = 0; i < p.count; i++) {
    // Aynı konumdaki köşeler aynı yere gitsin diye gürültü konuma bağlı (yoksa çatlak oluşur)
    const x = p.getX(i), z = p.getZ(i);
    const n = Math.sin(x * 3.1 + z * 1.7) * Math.cos(z * 2.3 - x * 0.9);
    if (p.getY(i) > 0.6) p.setY(i, 0.7 + n * 0.06);
    else if (p.getY(i) > -0.6) { p.setX(i, x * (1 + n * 0.05)); p.setZ(i, z * (1 + n * 0.05)); }
  }
  kum.computeVertexNormals();
  ada.add(parca(kum, mat(0xf1d9a2), 0, -0.7, 0));
  // sığ su halkası
  const sig = new THREE.Mesh(new THREE.CircleGeometry(11.5, 18), mat(0x63d6d2, { transparent: true, opacity: 0.75 }));
  sig.rotation.x = -Math.PI / 2;
  sig.position.y = -0.16;
  ada.add(sig);
  // kayalar
  const mKaya = mat(0x9a9590);
  [[3.6, -2.4, 0.55], [-4.2, 1.8, 0.4], [4.6, 2.6, 0.35], [-0.6, -4.6, 0.5]].forEach(([x, z, s]) => {
    const k = parca(new THREE.IcosahedronGeometry(s, 0), mKaya, x, s * 0.4, z);
    k.rotation.set(r() * 3, r() * 3, 0);
    ada.add(k);
  });
  return ada;
}

export function palmiyeYap() {
  const palm = new THREE.Group();
  const mGovde = mat(0x8a6240), mYaprak = mat(0x3f9a3a), mYaprak2 = mat(0x4fb246);
  let tepe = palm;
  for (let i = 0; i < 7; i++) {
    const seg = new THREE.Group();
    seg.position.y = i === 0 ? 0 : 0.62;
    seg.rotation.z = -0.07;
    seg.add(parca(new THREE.CylinderGeometry(0.17 - i * 0.012, 0.22 - i * 0.012, 0.66, 6), i % 2 ? mGovde : mat(0x7a5536), 0, 0.33, 0));
    tepe.add(seg);
    tepe = seg;
  }
  const tac = new THREE.Group();
  tac.position.y = 0.66;
  tepe.add(tac);
  for (let i = 0; i < 8; i++) {
    const g = new THREE.ConeGeometry(0.42, 2.8, 4);
    g.translate(0, 1.4, 0);
    g.scale(1, 1, 0.18);
    const y = parca(g, i % 2 ? mYaprak : mYaprak2);
    y.rotation.order = 'YXZ';
    y.rotation.y = (i / 8) * Math.PI * 2;
    y.rotation.x = 1.25 + (i % 3) * 0.12;
    tac.add(y);
  }
  [[0.2, 0, 0.1], [-0.15, 0, 0.18], [0, 0, -0.2]].forEach(([x, , z]) =>
    tac.add(parca(new THREE.IcosahedronGeometry(0.17, 0), mat(0x6b4423), x, -0.1, z)));
  return palm;
}

// Türk usulü iki katlı çaydanlık
export function caydanlikYap() {
  const c = new THREE.Group();
  const celik = mat(0xc9ced4, { metalness: 0.65, roughness: 0.3 });
  const koyu = mat(0x2a2a2e);
  const profil = [[0, 0], [0.3, 0], [0.38, 0.08], [0.41, 0.26], [0.37, 0.42], [0.28, 0.5], [0.24, 0.52]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const alt = parca(new THREE.LatheGeometry(profil, 10), celik);
  c.add(alt);
  const ust = parca(new THREE.LatheGeometry(profil, 10), mat(0xf4f1ea, { roughness: 0.4 }));
  ust.scale.setScalar(0.66);
  ust.position.y = 0.5;
  c.add(ust);
  c.add(parca(new THREE.CylinderGeometry(0.17, 0.2, 0.05, 10), mat(0xb22b2b), 0, 0.71, 0)); // desen bandı
  c.add(parca(new THREE.IcosahedronGeometry(0.05, 0), koyu, 0, 0.86, 0));                    // kapak topuzu
  const emzik = (y, s) => {
    const e = parca(new THREE.CylinderGeometry(0.035 * s, 0.07 * s, 0.38 * s, 6), celik, 0.42 * s, y, 0);
    e.rotation.z = -0.9;
    c.add(e);
  };
  emzik(0.22, 1); emzik(0.62, 0.66);
  const kulp = parca(new THREE.TorusGeometry(0.16, 0.03, 4, 8, Math.PI), koyu, -0.4, 0.3, 0);
  kulp.rotation.z = Math.PI / 2;
  c.add(kulp);
  c.agiz = new THREE.Vector3(0.12, 0.9, 0);   // buhar çıkış noktası (yerel)
  return c;
}

export function buharYap(adet = 34) {
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(0.1, 0);
  g.puflar = [];
  const r = rastgele(42);
  for (let i = 0; i < adet; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: 0xffffff, flatShading: true, transparent: true, opacity: 0, roughness: 1, depthWrite: false,
    }));
    m.faz = i / adet;
    m.sapma = [r() - 0.5, r() - 0.5, r()];
    g.add(m);
    g.puflar.push(m);
  }
  // kaynak: dünya koordinatı; yon: koku izi yönü; miktar 0..1; iz 0..1 (denize uzanan koku)
  g.guncelle = (t, kaynak, miktar, iz, yon) => {
    for (const m of g.puflar) {
      const f = (t * (0.55 - iz * 0.25) + m.faz) % 1;
      const [a, b, c] = m.sapma;
      const yuk = f * (1.5 + iz * 2.2);
      const uzak = f * iz * 34;
      const salin = Math.sin(t * 2 + m.faz * 20) * 0.12 * f;
      m.position.set(
        kaynak.x + yon.x * uzak + a * f * 0.6 + salin,
        kaynak.y + yuk + c * 0.1,
        kaynak.z + yon.z * uzak + b * f * 0.6,
      );
      const s = (0.6 + f * 2.2) * (1 + iz * 2.5);
      m.scale.setScalar(s);
      m.material.opacity = Math.sin(f * Math.PI) * 0.75 * miktar * (1 - iz * 0.25);
      m.visible = miktar > 0.001;
    }
  };
  return g;
}

export function hindistanCeviziYap() {
  const h = new THREE.Group();
  const kabuk = parca(new THREE.IcosahedronGeometry(0.28, 1), mat(0x6b4423));
  kabuk.scale.set(1, 0.9, 1);
  h.add(kabuk);
  const delik = parca(new THREE.CircleGeometry(0.1, 6), mat(0xf3efe2), 0, 0.26, 0);
  delik.rotation.x = -Math.PI / 2;
  h.add(delik);
  return h;
}

export function bardakYap() {
  const b = new THREE.Group();
  const prof = [[0, 0], [0.1, 0], [0.112, 0.025], [0.09, 0.1], [0.064, 0.18], [0.072, 0.24], [0.1, 0.32], [0.108, 0.35]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const cam = new THREE.Mesh(new THREE.LatheGeometry(prof, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1, side: THREE.DoubleSide }));
  b.add(cam);
  const icProf = prof.slice(0, 7).map(v => new THREE.Vector2(v.x * 0.88, Math.max(0.02, v.y)));
  b.add(parca(new THREE.LatheGeometry(icProf, 12), mat(0xb23a17, { transparent: true, opacity: 0.92, roughness: 0.3 })));
  b.add(parca(new THREE.CylinderGeometry(0.2, 0.16, 0.025, 12), mat(0xf6f6f6), 0, -0.012, 0));
  b.add(parca(new THREE.CylinderGeometry(0.205, 0.205, 0.012, 12), mat(0xc0392b), 0, 0.005, 0));
  return b;
}

export function gemiYap() {
  const g = new THREE.Group();
  // Gövde: kutunun ön (+X) ucunu sivrilt
  const govde = new THREE.BoxGeometry(5, 1.1, 1.8, 4, 1, 1);
  const p = govde.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    if (x > 1.2) p.setZ(i, p.getZ(i) * Math.max(0.05, 1 - (x - 1.2) / 1.4));
    if (p.getY(i) < 0) p.setZ(i, p.getZ(i) * 0.75);
  }
  govde.computeVertexNormals();
  g.add(parca(govde, mat(0xc0392b), 0, 0.2, 0));
  const ust = govde.clone();
  ust.scale(1.01, 0.3, 1.02);
  g.add(parca(ust, mat(0xf5f5f0), 0, 0.72, 0));
  g.add(parca(new THREE.BoxGeometry(1.5, 0.9, 1.2), mat(0xf5f5f0), -1.1, 1.3, 0));     // kamara
  for (let i = 0; i < 3; i++) g.add(parca(new THREE.BoxGeometry(0.22, 0.2, 1.22), mat(0x23394d), -1.6 + i * 0.45, 1.42, 0));
  g.add(parca(new THREE.CylinderGeometry(0.22, 0.26, 0.8, 8), mat(0xd9452b), -1.25, 2.1, 0)); // baca
  g.add(parca(new THREE.CylinderGeometry(0.23, 0.23, 0.15, 8), mat(0x222222), -1.25, 2.52, 0));
  g.add(parca(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 5), mat(0x555555), 0.8, 1.7, 0));   // direk
  const bayrak = parca(new THREE.BoxGeometry(0.5, 0.32, 0.02), mat(0xe30a17), 1.06, 2.42, 0);
  g.add(bayrak);
  g.guverte = new THREE.Vector3(0.9, 0.82, 0);
  return g;
}

export function gunesYap() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CircleGeometry(7, 20), new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false })));
  const hale = new THREE.Mesh(new THREE.CircleGeometry(14, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0.3, fog: false, depthWrite: false }));
  hale.position.z = -0.1;
  g.add(hale);
  return g;
}
