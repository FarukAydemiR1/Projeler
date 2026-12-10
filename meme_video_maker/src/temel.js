// Her dünya modülünün ortak tabanı: renderer, ışıklar, sis, gökyüzü + yardımcı fonksiyonlar.
// Bir dünya modülü (src/dunyalar/*.js) TemelDunya'dan türeyip yonet(t, sahne, p) yazar;
// yonet kamerayı ve sahneyi ayarlar, çizimi taban yapar.
import * as THREE from 'three';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const kirp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const yumusak = x => { x = kirp(x); return x * x * (3 - 2 * x); };
export const cikisYavas = x => 1 - Math.pow(1 - kirp(x), 3);
export const geriTep = x => { x = kirp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const vl = (a, b, k) => a.clone().lerp(b, k);

export class TemelDunya {
  constructor(kok, W, H, olaylar, {
    gokyuzu = 'linear-gradient(#4fa6e3 0%, #8fd0f2 45%, #d6f1fb 62%, #d6f1fb 100%)',
    sis = [0xd6f1fb, 40, 150],
    hemi = [0xcfeaff, 0xe8d3a0, 1.5],
    gunesYon = V(-9, 14, 2), gunesRenk = 0xfff0d2, gunesGuc = 2.6, golgeAlan = 12,
    pozlama = 1.05,
  } = {}) {
    this.olaylar = olaylar;
    kok.style.background = gokyuzu;
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }));
    r.setPixelRatio(devicePixelRatio);
    r.setSize(W, H, false);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = pozlama;
    kok.insertBefore(r.domElement, kok.firstChild);

    const sc = (this.sahne = new THREE.Scene());
    sc.fog = new THREE.Fog(...sis);
    this.kamera = new THREE.PerspectiveCamera(42, W / H, 0.1, 400);
    sc.add(new THREE.HemisphereLight(...hemi));
    this.gunesYon = gunesYon.clone().normalize();
    const gunes = (this.gunes = new THREE.DirectionalLight(gunesRenk, gunesGuc));
    gunes.position.copy(this.gunesYon).multiplyScalar(30);
    gunes.castShadow = true;
    gunes.shadow.mapSize.set(2048, 2048);
    const a = golgeAlan;
    Object.assign(gunes.shadow.camera, { left: -a, right: a, top: a, bottom: -a, near: 1, far: 70 });
    gunes.shadow.bias = -0.0008;
    gunes.shadow.normalBias = 0.03;
    sc.add(gunes);
  }

  // olayın ilerlemesi: önce 0, sırasında 0..1, sonra 1
  f(ad, t) {
    const o = this.olaylar[ad];
    if (!o) return 0;
    return kirp((t - o.bas) / (o.son - o.bas));
  }
  var(ad, t) { const o = this.olaylar[ad]; return !!o && t >= o.bas; }

  // karakterin elinin dünya konumu (kol: karakter.kollar[i])
  elKonumu(karakter, kol) {
    karakter.updateMatrixWorld(true);
    return kol.el.getWorldPosition(new THREE.Vector3());
  }

  bak(pos, hedef) { this.kamera.position.copy(pos); this.kamera.lookAt(hedef); }

  ciz(t, sahne, p) {
    this.yonet(t, sahne, p);
    this.renderer.render(this.sahne, this.kamera);
  }
}
