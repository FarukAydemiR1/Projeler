// Apartman koridoru, penguen ve küçük aksesuarlar.
import * as THREE from 'three';
import { mat, parca } from './karakter.js';

// ---------- Yazılı doku (tabela, paspas, mektup) ----------
export function yaziDokusu(satirlar, { gen = 512, yuk = 160, zemin = '#d9c27a', renk = '#2a2118', font = 'EB Garamond', boyut = 78, italik = false, cerceve = null } = {}) {
  const c = document.createElement('canvas');
  c.width = gen; c.height = yuk;
  const x = c.getContext('2d');
  x.fillStyle = zemin; x.fillRect(0, 0, gen, yuk);
  if (cerceve) { x.strokeStyle = cerceve; x.lineWidth = 10; x.strokeRect(12, 12, gen - 24, yuk - 24); }
  x.fillStyle = renk; x.textAlign = 'center'; x.textBaseline = 'middle';
  const satir = [].concat(satirlar);
  satir.forEach((s, i) => {
    x.font = `${italik ? 'italic ' : ''}500 ${boyut}px "${font}", serif`;
    x.fillText(s, gen / 2, yuk / 2 + (i - (satir.length - 1) / 2) * boyut * 1.05);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function damaDokusu() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    x.fillStyle = (i + j) % 2 ? '#bda98a' : '#ddd0b5';
    x.fillRect(i * 64, j * 64, 64, 64);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(18 / 2.4, 10 / 2.4);
  return t;
}

// ---------- Koridor ----------
export const DUVAR_Z = -1.6;
const KAPI_G = 1.6, KAPI_Y = 3.7, DUVAR_Y = 5.2;

export function koridorYap(kapiX) {
  const g = new THREE.Group();
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), new THREE.MeshStandardMaterial({ map: damaDokusu(), roughness: 0.6 }));
  zemin.rotation.x = -Math.PI / 2;
  zemin.position.set(0, 0, 3.4);
  zemin.receiveShadow = true;
  g.add(zemin);

  const mUst = mat(0xeee3c8), mAlt = mat(0x7fa38e), mSupurge = mat(0x5b4636);
  const kenarlar = kapiX.flatMap(x => [x - KAPI_G / 2, x + KAPI_G / 2]);
  const sinirlar = [-9, ...kenarlar, 9];
  for (let i = 0; i < sinirlar.length - 1; i++) {
    const a = sinirlar[i], b = sinirlar[i + 1], w = b - a, cx = (a + b) / 2;
    const kapiAraligi = i % 2 === 1;
    const y0 = kapiAraligi ? KAPI_Y : 0;
    g.add(parca(new THREE.BoxGeometry(w, DUVAR_Y - y0, 0.2), mUst, cx, (DUVAR_Y + y0) / 2, DUVAR_Z - 0.1));
    if (!kapiAraligi) {
      g.add(parca(new THREE.BoxGeometry(w, 1.5, 0.06), mAlt, cx, 0.75, DUVAR_Z + 0.03));
      g.add(parca(new THREE.BoxGeometry(w, 0.06, 0.1), mat(0x5f8270), cx, 1.5, DUVAR_Z + 0.05));
      g.add(parca(new THREE.BoxGeometry(w, 0.16, 0.08), mSupurge, cx, 0.08, DUVAR_Z + 0.06));
    }
  }
  // yan duvarlar
  [-9, 9].forEach(x => g.add(parca(new THREE.BoxGeometry(0.2, DUVAR_Y, 10), mUst, x, DUVAR_Y / 2, 3.4)));
  // tavan lambaları (sadece ışık hissi)
  for (const x of [-4.5, 0, 4.5]) {
    const lamba = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.08, 10), new THREE.MeshBasicMaterial({ color: 0xfff6df }));
    lamba.position.set(x, DUVAR_Y - 0.05, 0.5);
    g.add(lamba);
  }
  return g;
}

export function kapiYap(numara) {
  const k = new THREE.Group();
  const mCerceve = mat(0x4a3424);
  k.add(parca(new THREE.BoxGeometry(0.14, KAPI_Y + 0.14, 0.26), mCerceve, -KAPI_G / 2 - 0.05, KAPI_Y / 2, 0));
  k.add(parca(new THREE.BoxGeometry(0.14, KAPI_Y + 0.14, 0.26), mCerceve, KAPI_G / 2 + 0.05, KAPI_Y / 2, 0));
  k.add(parca(new THREE.BoxGeometry(KAPI_G + 0.24, 0.14, 0.26), mCerceve, 0, KAPI_Y + 0.05, 0));
  // içerisi (kapı açılınca görünen oda)
  const oda = new THREE.Mesh(new THREE.BoxGeometry(KAPI_G + 0.6, KAPI_Y + 0.4, 2.4), new THREE.MeshStandardMaterial({ color: 0x6b5442, side: THREE.BackSide, roughness: 1 }));
  oda.position.set(0, KAPI_Y / 2, -1.35);
  k.add(oda);
  k.oda = oda;
  // kanat (sol menteşe)
  const kanat = new THREE.Group();
  kanat.position.set(-KAPI_G / 2, 0, -0.02);
  k.add(kanat);
  const mKapi = mat(0x8a5a35);
  kanat.add(parca(new THREE.BoxGeometry(KAPI_G, KAPI_Y, 0.1), mKapi, KAPI_G / 2, KAPI_Y / 2, 0));
  for (const y of [1.1, 2.6]) kanat.add(parca(new THREE.BoxGeometry(KAPI_G - 0.4, 1.0, 0.03), mat(0x7a4d2c), KAPI_G / 2, y, 0.06));
  kanat.add(parca(new THREE.IcosahedronGeometry(0.08, 0), mat(0xd4af37, { metalness: 0.7, roughness: 0.3 }), KAPI_G - 0.18, 1.75, 0.1));
  const durbun = parca(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 8), mat(0x111111), KAPI_G / 2, 2.95, 0.06);
  durbun.rotation.x = Math.PI / 2;
  kanat.add(durbun);
  // numara
  k.numaraMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  k.numaraMesh.position.set(KAPI_G / 2, 3.3, 0.065);
  kanat.add(k.numaraMesh);
  // isim tabelası
  k.tabela = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.2 }));
  k.tabela.position.set(KAPI_G / 2 + 0.72, 2.5, 0.02);   // duvarda, kapının sağında
  k.add(k.tabela);
  // paspas
  k.paspas = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.03, 0.7), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }));
  k.paspas.position.set(0, 0.015, 0.55);
  k.paspas.receiveShadow = true;
  k.add(k.paspas);
  k.kanat = kanat;
  k.numara = numara;
  k.ac = a => { kanat.rotation.y = a * 1.5; };
  return k;
}

export function ayakkabilikYap() {
  const a = new THREE.Group();
  a.add(parca(new THREE.BoxGeometry(1.1, 0.9, 0.42), mat(0xe9e2d2), 0, 0.45, 0));
  a.add(parca(new THREE.BoxGeometry(1.1, 0.04, 0.44), mat(0x9b8b74), 0, 0.92, 0));
  const renk = [0x2b2b2b, 0x7a2b2b, 0x2b4a7a];
  [[-0.3, 0], [0.05, 1], [0.38, 2]].forEach(([x, i]) => {
    a.add(parca(new THREE.BoxGeometry(0.16, 0.12, 0.34), mat(renk[i]), x, 1.0, 0.02));
    a.add(parca(new THREE.BoxGeometry(0.16, 0.12, 0.34), mat(renk[i]), x + 0.17, 1.0, 0.02));
  });
  // kapı önünde terlik
  a.add(parca(new THREE.BoxGeometry(0.18, 0.05, 0.38), mat(0x3f6fb0), 0.8, 0.025, 0.5));
  a.add(parca(new THREE.BoxGeometry(0.18, 0.05, 0.38), mat(0x3f6fb0), 1.02, 0.025, 0.55));
  return a;
}

export function saksiYap() {
  const s = new THREE.Group();
  s.add(parca(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 8), mat(0xb5562f), 0, 0.27, 0));
  for (let i = 0; i < 6; i++) {
    const y = parca(new THREE.ConeGeometry(0.12, 1.1, 4), mat(i % 2 ? 0x3f8a43 : 0x4fa052), 0, 0.95, 0);
    y.rotation.set(Math.sin(i * 2.1) * 0.45, i, Math.cos(i * 1.7) * 0.45);
    s.add(y);
  }
  return s;
}

// ---------- Penguen ----------
export function penguenYap() {
  const p = new THREE.Group();
  const govde = new THREE.Group();
  p.add(govde);
  const mSiyah = mat(0x1d2129), mBeyaz = mat(0xf3f1ea), mTuruncu = mat(0xf08a1c);
  const g = new THREE.IcosahedronGeometry(0.56, 1);
  g.scale(0.95, 1.3, 0.85);
  govde.add(parca(g, mSiyah, 0, 0.82, 0));
  const gb = new THREE.IcosahedronGeometry(0.46, 1);
  gb.scale(0.85, 1.15, 0.6);
  govde.add(parca(gb, mBeyaz, 0, 0.76, 0.2));
  [-1, 1].forEach(s => govde.add(parca(new THREE.BoxGeometry(0.26, 0.08, 0.4), mTuruncu, 0.2 * s, 0.04, 0.12)));

  const kafa = new THREE.Group();
  kafa.position.set(0, 1.62, 0);
  govde.add(kafa);
  kafa.add(parca(new THREE.IcosahedronGeometry(0.4, 1), mSiyah));
  const yuz = new THREE.IcosahedronGeometry(0.3, 1);
  yuz.scale(1.1, 0.85, 0.6);
  kafa.add(parca(yuz, mBeyaz, 0, -0.04, 0.2));
  const gaga = new THREE.Group();
  gaga.position.set(0, -0.06, 0.36);
  kafa.add(gaga);
  const ust = parca(new THREE.ConeGeometry(0.09, 0.26, 4), mTuruncu, 0, 0.02, 0.1);
  ust.rotation.x = Math.PI / 2;
  gaga.add(ust);
  const alt = parca(new THREE.ConeGeometry(0.07, 0.2, 4), mat(0xd9731a), 0, -0.04, 0.07);
  alt.rotation.x = Math.PI / 2;
  gaga.add(alt);
  const gozler = [-1, 1].map(s => {
    const gz = parca(new THREE.SphereGeometry(0.05, 8, 6), mat(0x111111), 0.14 * s, 0.08, 0.33);
    kafa.add(gz);
    return gz;
  });

  const kanatlar = [-1, 1].map(s => {
    const pv = new THREE.Group();
    pv.position.set(0.5 * s, 1.18, 0);
    const k = new THREE.IcosahedronGeometry(0.3, 0);
    k.scale(0.3, 1.25, 0.6);
    pv.add(parca(k, mSiyah, 0.03 * s, -0.33, 0));
    const el = new THREE.Group();
    el.position.set(0.05 * s, -0.62, 0.08);
    pv.add(el);
    pv.el = el;
    govde.add(pv);
    return pv;
  });

  const kravat = new THREE.Group();
  kravat.position.set(0, 1.25, 0.47);
  kravat.add(parca(new THREE.BoxGeometry(0.14, 0.1, 0.06), mat(0xb3202a)));
  const ucG = new THREE.ConeGeometry(0.1, 0.45, 4);
  ucG.rotateZ(Math.PI);
  ucG.scale(1, 1, 0.3);
  kravat.add(parca(ucG, mat(0xc4262f), 0, -0.26, 0));
  govde.add(kravat);
  p.kravat = kravat;

  p.poz = ({ kanat = [0.15, 0.15], zipla = 0, sallan = 0, kafaY = 0, kafaX = 0, gagaAcik = 0, goz = 1, egil = 0 } = {}) => {
    kanatlar[0].rotation.set(0, 0, -kanat[0]);
    kanatlar[1].rotation.set(0, 0, kanat[1]);
    govde.position.y = zipla;
    govde.rotation.set(egil, 0, sallan);
    kafa.rotation.set(kafaX, kafaY, 0);
    alt.position.y = -0.04 - gagaAcik * 0.08;
    alt.rotation.x = Math.PI / 2 + gagaAcik * 0.5;
    gozler.forEach(gz => gz.scale.set(1, Math.max(0.12, goz), 1));
  };
  p.kanatlar = kanatlar;
  p.kafa = kafa;
  p.poz();
  return p;
}

// ---------- Küçük aksesuarlar ----------
export function koliYap(s = 1) {
  const k = new THREE.Group();
  k.add(parca(new THREE.BoxGeometry(0.9 * s, 0.7 * s, 0.7 * s), mat(0xc49a63), 0, 0.35 * s, 0));
  k.add(parca(new THREE.BoxGeometry(0.92 * s, 0.03, 0.16 * s), mat(0xd8c28f), 0, 0.705 * s, 0));
  return k;
}

export function balikYap() {
  const b = new THREE.Group();
  const g = new THREE.IcosahedronGeometry(0.2, 1);
  g.scale(1.5, 0.7, 0.45);
  b.add(parca(g, mat(0x9fb6c4, { metalness: 0.4, roughness: 0.35 })));
  const kuyruk = parca(new THREE.ConeGeometry(0.15, 0.22, 4), mat(0x7e98a8), -0.36, 0, 0);
  kuyruk.rotation.z = -Math.PI / 2;
  kuyruk.scale.z = 0.3;
  b.add(kuyruk);
  b.add(parca(new THREE.SphereGeometry(0.03, 6, 4), mat(0x111111), 0.2, 0.04, 0.07));
  return b;
}

export function bavulYap() {
  const b = new THREE.Group();
  b.add(parca(new THREE.BoxGeometry(0.75, 0.55, 0.28), mat(0x2f5d8a), 0, 0, 0));
  b.add(parca(new THREE.BoxGeometry(0.3, 0.06, 0.06), mat(0x222222), 0, 0.31, 0));
  b.add(parca(new THREE.BoxGeometry(0.76, 0.05, 0.29), mat(0xf2c84b), 0, 0.05, 0));
  return b;
}

export function hasirSapkaYap() {
  const h = new THREE.Group();
  h.add(parca(new THREE.CylinderGeometry(1.0, 1.0, 0.05, 14), mat(0xe8cf86)));
  h.add(parca(new THREE.CylinderGeometry(0.55, 0.62, 0.38, 12), mat(0xe8cf86), 0, 0.2, 0));
  h.add(parca(new THREE.CylinderGeometry(0.625, 0.625, 0.1, 12), mat(0xd9463a), 0, 0.07, 0));
  return h;
}

export function mektupYap(doku) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshStandardMaterial({ map: doku, side: THREE.DoubleSide, roughness: 0.9 }));
  m.castShadow = true;
  return m;
}
