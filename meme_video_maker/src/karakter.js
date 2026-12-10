// Low-poly "Dayı": kasket, yuvarlak gözlük, gür kaş, yeşil kazak.
// Ayak tabanı orijinde, yüzü +Z yönüne bakar.
import * as THREE from 'three';

export const mat = (renk, ek = {}) =>
  new THREE.MeshStandardMaterial({ color: renk, flatShading: true, roughness: 0.85, metalness: 0, ...ek });

export function parca(geo, m, x = 0, y = 0, z = 0) {
  const p = new THREE.Mesh(geo, m);
  p.position.set(x, y, z);
  p.castShadow = true;
  p.receiveShadow = true;
  return p;
}

export function karakterYap({
  kazak = 0x2f7d62, cep = 0x245f4b, ten = 0xe9b38c, kasket = 0x5b4a3b,
  siper = null, pantolon = 0x3a3f52, kas = 0x3b2f2a,
} = {}) {
  const kok = new THREE.Group();
  const govde = new THREE.Group();     // zıplama/sallanma için
  kok.add(govde);

  const mTen = mat(ten), mKazak = mat(kazak), mSiyah = mat(0x1d1a1a);

  // Bacaklar (kalça pivotu)
  const bacaklar = [-1, 1].map(s => {
    const pivot = new THREE.Group();
    pivot.position.set(0.24 * s, 0.55, 0);
    pivot.add(parca(new THREE.CylinderGeometry(0.17, 0.19, 0.5, 6), mat(pantolon), 0, -0.25, 0));
    pivot.add(parca(new THREE.BoxGeometry(0.3, 0.14, 0.42), mat(0x2a2220), 0, -0.5, 0.07));
    govde.add(pivot);
    return pivot;
  });

  // Gövde
  const g = new THREE.IcosahedronGeometry(0.78, 1);
  g.scale(1, 1.12, 0.86);
  govde.add(parca(g, mKazak, 0, 1.2, 0));
  // Cep (çaydanlık buradan çıkıyor)
  govde.add(parca(new THREE.BoxGeometry(0.46, 0.3, 0.08), mat(cep), 0, 0.95, 0.63));
  // Yaka
  govde.add(parca(new THREE.CylinderGeometry(0.34, 0.42, 0.16, 8), mat(cep), 0, 1.98, 0));

  // Kafa
  const kafa = new THREE.Group();
  kafa.position.set(0, 2.5, 0);
  govde.add(kafa);
  kafa.add(parca(new THREE.IcosahedronGeometry(0.62, 2), mTen));
  kafa.add(parca(new THREE.IcosahedronGeometry(0.15, 0), mat(0xd99a73), 0, -0.06, 0.6));     // burun
  [-1, 1].forEach(s => kafa.add(parca(new THREE.IcosahedronGeometry(0.13, 0), mTen, 0.61 * s, 0, 0))); // kulak

  const gozler = [-1, 1].map(s => {
    const goz = parca(new THREE.SphereGeometry(0.075, 8, 6), mSiyah, 0.23 * s, 0.12, 0.55);
    kafa.add(goz);
    const gozluk = parca(new THREE.TorusGeometry(0.16, 0.028, 5, 12), mSiyah, 0.23 * s, 0.12, 0.6);
    kafa.add(gozluk);
    return goz;
  });
  kafa.add(parca(new THREE.BoxGeometry(0.16, 0.03, 0.03), mSiyah, 0, 0.14, 0.64)); // köprü

  const kaslar = [-1, 1].map(s => {
    const k = parca(new THREE.BoxGeometry(0.3, 0.085, 0.08), mat(kas), 0.23 * s, 0.36, 0.55);
    kafa.add(k);
    return k;
  });

  const agiz = parca(new THREE.SphereGeometry(0.1, 8, 6), mat(0x5a1f1f), 0, -0.3, 0.55);
  kafa.add(agiz);

  // Kasket (veya kaptan şapkası)
  const sapka = new THREE.Group();
  sapka.position.set(0, 0.47, 0.02);
  sapka.rotation.x = -0.1;
  const tepe = new THREE.CylinderGeometry(0.62, 0.66, 0.34, 10);
  tepe.scale(1, 1, 1.05);
  sapka.add(parca(tepe, mat(kasket)));
  sapka.add(parca(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 10, 1, false, -Math.PI / 2, Math.PI),
    mat(siper ?? kasket), 0, -0.15, 0.5));
  kafa.add(sapka);

  // Kollar (omuz pivotu). Dinlenme: aşağı sarkar. rotation.x = -PI/2 -> ileri.
  const kollar = [-1, 1].map(s => {
    const pivot = new THREE.Group();
    pivot.position.set(0.74 * s, 1.65, 0);
    pivot.add(parca(new THREE.CylinderGeometry(0.14, 0.13, 0.78, 6), mKazak, 0, -0.38, 0));
    pivot.add(parca(new THREE.IcosahedronGeometry(0.17, 0), mTen, 0, -0.82, 0));
    const el = new THREE.Group();
    el.position.set(0, -0.84, 0.05);
    pivot.add(el);
    pivot.el = el;
    govde.add(pivot);
    return pivot;
  });

  // Poz/ifade API'si
  kok.poz = ({
    // Kol: [ileri, dışa] radyan. ileri=-PI/2 kolu öne uzatır (negatif = öne),
    // dışa>0 kolu gövdeden yana açar. "sol" ekranda solda kalan koldur (-X).
    solKol = [0, 0.12], sagKol = [0, 0.12],
    kafaY = 0, kafaX = 0, kafaZ = 0,
    agizAcik = 0.25, kasAci = 0, kasYukari = 0,
    goz = 1, zipla = 0, adim = 0, egil = 0,
  } = {}) => {
    kollar[0].rotation.set(solKol[0], 0, -solKol[1]);
    kollar[1].rotation.set(sagKol[0], 0, sagKol[1]);
    kafa.rotation.set(kafaX, kafaY, kafaZ);
    agiz.scale.set(1.3, 0.25 + agizAcik * 1.3, 0.6);
    kaslar[0].rotation.z = -kasAci; kaslar[1].rotation.z = kasAci;
    kaslar.forEach(k => (k.position.y = 0.36 + kasYukari));
    gozler.forEach(gz => gz.scale.set(1, Math.max(0.12, goz), 1));
    govde.position.y = zipla;
    govde.rotation.x = egil;
    bacaklar[0].rotation.x = Math.sin(adim) * 0.55;
    bacaklar[1].rotation.x = -Math.sin(adim) * 0.55;
  };
  kok.kollar = kollar;
  kok.kafa = kafa;
  kok.sapka = sapka;
  kok.poz();
  return kok;
}
