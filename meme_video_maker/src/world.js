// Sahne kurulumu + "yönetmen": senaryodaki olay adlarına göre karakter pozlarını,
// aksesuarları ve kamera planlarını t'ye bağlı olarak hesaplar.
import * as THREE from 'three';
import { karakterYap, mat, parca } from './karakter.js';
import {
  denizYap, adaYap, palmiyeYap, caydanlikYap, buharYap,
  hindistanCeviziYap, bardakYap, gemiYap, gunesYap,
} from './aksesuar.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const kirp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const yumusak = x => { x = kirp(x); return x * x * (3 - 2 * x); };
const cikisYavas = x => 1 - Math.pow(1 - kirp(x), 3);
const geriTep = x => { x = kirp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const vl = (a, b, k) => a.clone().lerp(b, k);

// Sahne yerleşimi
const C0 = V(2.4, 0, 2.0);      // açılışta karakter
const S = V(0.3, 0, -0.3);      // palmiye gölgesi
const T = V(1.45, 0.36, 0.45);  // çaydanlığın konduğu kaya (taban yüksekliği)
const GUNES_YON = V(-9, 14, 2).normalize();
const GEMI_YOL = new THREE.CubicBezierCurve3(V(60, 0, -62), V(25, 0, -64), V(11, 0, -42), V(6.5, 0, -12));

export class Dunya {
  constructor(kok, W, H, olaylar) {
    this.olaylar = olaylar;
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }));
    r.setPixelRatio(devicePixelRatio);
    r.setSize(W, H, false);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    kok.insertBefore(r.domElement, kok.firstChild);

    const sc = (this.sahne = new THREE.Scene());
    sc.fog = new THREE.Fog(0xd6f1fb, 40, 150);
    this.kamera = new THREE.PerspectiveCamera(42, W / H, 0.1, 400);

    sc.add(new THREE.HemisphereLight(0xcfeaff, 0xe8d3a0, 1.5));
    const gunes = new THREE.DirectionalLight(0xfff0d2, 2.6);
    gunes.position.copy(GUNES_YON).multiplyScalar(30);
    gunes.castShadow = true;
    gunes.shadow.mapSize.set(2048, 2048);
    Object.assign(gunes.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 70 });
    gunes.shadow.bias = -0.0008;
    gunes.shadow.normalBias = 0.03;
    sc.add(gunes);

    this.gunesDisk = gunesYap();
    this.gunesDisk.position.copy(GUNES_YON).multiplyScalar(160);
    sc.add(this.gunesDisk);

    this.deniz = denizYap();
    sc.add(this.deniz);
    sc.add(adaYap());

    const palm = palmiyeYap();
    palm.position.set(-3.6, 0, 0.2);
    sc.add(palm);
    const palm2 = palmiyeYap();
    palm2.position.set(-3.2, 0, -4.4);
    palm2.scale.setScalar(0.75);
    palm2.rotation.y = 2.2;
    sc.add(palm2);

    const kaya = parca(new THREE.CylinderGeometry(0.42, 0.5, 0.36, 7), mat(0x9d978f), T.x, 0.18, T.z);
    sc.add(kaya);

    this.dayi = karakterYap();
    sc.add(this.dayi);

    this.caydanlik = caydanlikYap();
    sc.add(this.caydanlik);
    this.buhar = buharYap();
    sc.add(this.buhar);

    this.ceviz = hindistanCeviziYap();
    sc.add(this.ceviz);
    this.akis = parca(new THREE.CylinderGeometry(0.025, 0.035, 1, 5),
      mat(0xf4f0e0, { transparent: true, opacity: 0.85 }));
    sc.add(this.akis);

    this.bardak = bardakYap();
    this.bardak.scale.setScalar(1.7);
    sc.add(this.bardak);

    this.gemi = gemiYap();
    sc.add(this.gemi);
    this.kaptan = karakterYap({ kazak: 0x1f2d4d, cep: 0x172238, kasket: 0xf7f7f7, siper: 0x151515, kas: 0xd8d8d8, ten: 0xdfa47c });
    this.kaptan.scale.setScalar(0.42);
    this.kaptan.position.copy(this.gemi.guverte);
    this.kaptan.rotation.y = Math.PI / 2;   // yüzü pruvaya (+X) baksın
    this.gemi.add(this.kaptan);
    this.kaptanBardak = bardakYap();
    this.kaptanBardak.scale.setScalar(1.7 * 0.42 / 0.42);
    sc.add(this.kaptanBardak);

    this._v = new THREE.Vector3();
  }

  // olayın ilerlemesi: önce 0, sırasında 0..1, sonra 1
  f(ad, t) {
    const o = this.olaylar[ad];
    if (!o) return 0;
    return kirp((t - o.bas) / (o.son - o.bas));
  }
  var(ad, t) { const o = this.olaylar[ad]; return o && t >= o.bas; }

  gemiU(t) {
    if (!this.var('koku', t)) return -1;
    return lerp(0, 0.12, this.f('koku', t)) +
      lerp(0, 0.53, yumusak(this.f('rota', t))) +
      lerp(0, 0.35, cikisYavas(this.f('kaptan', t)));
  }

  elKonumu(kol) {
    this.dayi.updateMatrixWorld(true);
    return kol.el.getWorldPosition(new THREE.Vector3());
  }

  ciz(t, sahne, p) {
    const olay = (sahne.olaylar || [])[0];
    const d = this.dayi;
    this.deniz.guncelle(t);

    // ---------- Karakter konumu (birikimli) ----------
    const w = yumusak(this.f('golgeye_yuru', t) / 0.78);
    d.position.copy(vl(C0, S, w));
    const yuruyor = olay === 'golgeye_yuru' && w > 0 && w < 1;
    const yurumeYonu = Math.atan2(S.x - C0.x, S.z - C0.z);
    const kirpis = (Math.sin(t * 1.7) > 0.985 || Math.sin(t * 1.3 + 2) > 0.99) ? 0.1 : 1;

    // gemi
    const u = this.gemiU(t);
    this.gemi.visible = u >= 0;
    let gemiPos = GEMI_YOL.getPoint(Math.max(0, u));
    if (u >= 0) {
      const tan = GEMI_YOL.getTangent(Math.min(0.999, Math.max(0.001, u)));
      this.gemi.position.set(gemiPos.x, this.deniz.dalga(gemiPos.x, gemiPos.z, t) + 0.22, gemiPos.z);
      this.gemi.rotation.set(Math.sin(t * 1.6) * 0.04, Math.atan2(-tan.z, tan.x), Math.sin(t * 1.2) * 0.03);
    }
    const gemiYonu = Math.atan2(gemiPos.x - S.x, gemiPos.z - S.z);

    // ---------- Pozlar ----------
    let poz = { goz: kirpis };
    let yon = 0;
    switch (olay) {
      case 'acilis':
        poz = { ...poz, kafaY: Math.sin(t * 2.6) * 0.55, agizAcik: 0.45, solKol: [0, 0.35], sagKol: [0, 0.35], kasYukari: 0.05 };
        break;
      case 'dusunme':
        poz = { ...poz, sagKol: [-0.25, 2.8 + Math.sin(t * 22) * 0.07], solKol: [0, 0.15], kafaZ: 0.15, kasAci: -0.18, kasYukari: 0.06, agizAcik: 0.15 };
        break;
      case 'ciddi':
        poz = { ...poz, kasAci: 0.38, kafaY: Math.sin(p * Math.PI * 4) * 0.2 * (1 - p), solKol: [-1.9, 0.25], agizAcik: 0.05, goz: 1 };
        break;
      case 'golgeye_yuru': {
        const a = t * 11;
        poz = yuruyor
          ? { ...poz, adim: a, zipla: Math.abs(Math.sin(a)) * 0.07, solKol: [Math.sin(a) * 0.55, 0.12], sagKol: [-Math.sin(a) * 0.55, 0.12], agizAcik: 0.3 }
          : { ...poz, goz: 0.35, agizAcik: 0.35, solKol: [0, 0.2], sagKol: [0, 0.2] };
        yon = yuruyor ? yurumeYonu : lerp(yurumeYonu, 0, yumusak((this.f('golgeye_yuru', t) - 0.78) / 0.15));
        if (w <= 0) yon = 0;
        break;
      }
      case 'caydanlik_cikar':
        poz = { ...poz, sagKol: [-1.15, 0.25], solKol: [0, 0.3], agizAcik: p < 0.45 ? 0.9 : 0.4, kasYukari: p < 0.45 ? 0.09 : 0.03, goz: p < 0.45 ? 1 : 0.4 };
        break;
      case 'hindistan_cevizi':
        yon = Math.atan2(T.x - S.x, T.z - S.z) - 0.35;
        poz = { ...poz, sagKol: [-1.55, -0.05], solKol: [0, 0.2], kafaX: 0.3, agizAcik: 0.2, goz: 0.6 };
        break;
      case 'gunese_koy':
        yon = 0.5;
        poz = { ...poz, solKol: [0, 0.2], sagKol: [-0.9, 0.9], goz: 0.4, agizAcik: 0.3 };
        break;
      case 'koku':
        yon = gemiYonu;
        poz = { ...poz, kafaX: -0.15, goz: 0.2, agizAcik: 0.1 };
        break;
      case 'rota':
        yon = gemiYonu;
        poz = { ...poz, sagKol: [-0.2, 2.6 + Math.sin(t * 12) * 0.35], solKol: [0, 0.3], agizAcik: 0.8, kasYukari: 0.08, zipla: Math.abs(Math.sin(t * 6)) * 0.12 };
        break;
      case 'kaptan':
        yon = gemiYonu;
        poz = { ...poz, sagKol: [-1.2, 0.3], agizAcik: 0.3, goz: 0.5 };
        break;
      case 'final':
        poz = { ...poz, sagKol: [-1.25, 0.12], solKol: [0, 0.25], goz: 0.12, agizAcik: 0.35, kasYukari: 0.05, zipla: Math.abs(Math.sin(t * 4)) * 0.03 };
        break;
    }
    d.rotation.y = yon;
    d.poz(poz);

    // Kaptan
    this.kaptan.poz(olay === 'kaptan' || olay === 'final'
      ? { sagKol: [-1.35, 0.2], solKol: [0, 0.2], agizAcik: olay === 'kaptan' ? 0.7 : 0.5, goz: olay === 'final' ? 0.15 : kirpis, kasYukari: 0.06 }
      : { solKol: [0, 0.15], sagKol: [0, 0.15], goz: kirpis });

    // ---------- Çaydanlık ----------
    const c = this.caydanlik;
    c.visible = this.var('caydanlik_cikar', t);
    c.rotation.set(0, 0, 0);
    if (olay === 'caydanlik_cikar') {
      const el = this.elKonumu(d.kollar[1]);
      d.updateMatrixWorld(true);
      const cep = d.localToWorld(V(0, 0.95, 0.7));
      const k = geriTep(p / 0.32);
      c.position.copy(vl(cep, el.add(V(0.05, -0.5, 0.1)), yumusak(p / 0.32)));
      c.scale.setScalar(Math.max(0.01, k));
      c.rotation.y = -0.6 + Math.sin(t * 3) * 0.05;
    } else {
      c.position.copy(T);
      c.scale.setScalar(1);
      c.rotation.y = -0.5;
    }

    // Hindistan cevizi + akış
    this.ceviz.visible = this.akis.visible = olay === 'hindistan_cevizi';
    if (olay === 'hindistan_cevizi') {
      const el = this.elKonumu(d.kollar[1]);
      this.ceviz.position.copy(el);
      this.ceviz.rotation.set(0.4, 0, -1.5 - Math.sin(t * 2) * 0.1);
      const ust = c.localToWorld(V(0, 0.82, 0));
      const bas = el.clone().add(V(0, 0.05, 0));
      const orta = bas.clone().add(ust).multiplyScalar(0.5);
      this.akis.position.copy(orta);
      this.akis.scale.set(1, bas.distanceTo(ust) * yumusak(p / 0.15), 1);
      this.akis.lookAt(ust);
      this.akis.rotateX(Math.PI / 2);
      this.akis.visible = p > 0.05;
    }

    // Buhar
    const miktar = olay === 'final' ? 0.7 : yumusak(this.f('gunese_koy', t) * 1.6);
    const iz = olay === 'final' ? 0.15 : (this.var('koku', t) ? yumusak(this.f('koku', t) * 1.3) : 0);
    const kokuHedef = GEMI_YOL.getPoint(0.12);
    const kokuYon = V(kokuHedef.x - T.x, 0, kokuHedef.z - T.z).normalize();
    this.buhar.guncelle(t, c.localToWorld(c.agiz.clone()), miktar, iz, kokuYon);

    // Bardaklar
    this.bardak.visible = olay === 'final';
    if (olay === 'final') {
      this.bardak.position.copy(this.elKonumu(d.kollar[1]).add(V(0, 0.02, 0.05)));
    }
    this.kaptanBardak.visible = olay === 'final';
    if (olay === 'final') {
      this.gemi.updateMatrixWorld(true);
      this.kaptanBardak.position.copy(this.kaptan.kollar[1].el.getWorldPosition(V(0, 0, 0)));
      this.kaptanBardak.scale.setScalar(0.75);
    }

    // ---------- Kamera ----------
    const kam = this.kamera;
    const bak = (pos, hedef) => { kam.position.copy(pos); kam.lookAt(hedef); };
    const ch = d.position;
    const plan = sahne.plan;
    switch (plan) {
      case 'genis_hava':
        bak(vl(V(17, 13, 23), V(9.5, 6.2, 13), cikisYavas(p)), V(1, 1, 0));
        break;
      case 'orta_on':
        bak(vl(C0.clone().add(V(0.6, 2.2, 6.4)), C0.clone().add(V(0.4, 2.0, 5.5)), p), C0.clone().add(V(0, 1.75, 0)));
        break;
      case 'yakin_yuz':
        bak(vl(C0.clone().add(V(0.15, 2.6, 3.4)), C0.clone().add(V(0.1, 2.55, 2.9)), p), C0.clone().add(V(0, 2.45, 0)));
        break;
      case 'alcak_aci':
        bak(ch.clone().add(V(2.4, 0.5, 4.6)), ch.clone().add(V(0, 1.7, 0)));
        break;
      case 'orta_yakin':
        bak(vl(S.clone().add(V(1.3, 2.4, 5.6)), S.clone().add(V(1.0, 2.25, 4.8)), p), S.clone().add(V(0.6, 1.35, 0.3)));
        break;
      case 'hindistan': {
        const m = S.clone().add(T).multiplyScalar(0.5);
        const dik = V(-(T.z - S.z), 0, T.x - S.x).normalize();
        bak(m.clone().add(dik.multiplyScalar(lerp(5.8, 5.1, p))).add(V(0.3, 2.1, 0)), m.clone().add(V(0, 1.2, 0)));
        break;
      }
      case 'caydanlik_yakin':
        bak(vl(T.clone().add(V(1.1, 1.5, 3.0)), T.clone().add(V(0.9, 1.3, 2.4)), p), T.clone().add(V(-0.05, 0.75, 0)));
        break;
      case 'koku_takip': {
        const taban = T.clone().add(V(0, 1.1, 0));
        const yan = V(-kokuYon.z, 0, kokuYon.x);
        const pos = taban.clone().add(kokuYon.clone().multiplyScalar(-2.4 + p * 9)).add(yan.multiplyScalar(1.6)).add(V(0, 0.9 + p * 1.2, 0));
        bak(pos, taban.clone().add(kokuYon.clone().multiplyScalar(10 + p * 16)).add(V(0, 0.8, 0)));
        break;
      }
      case 'gemi_genis': {
        const yonV = V(gemiPos.x - S.x, 0, gemiPos.z - S.z).normalize();
        const pos = S.clone().add(yonV.clone().multiplyScalar(-3.6)).add(V(1.3, 2.7, 0));
        const hedef = vl(S.clone().add(V(0, 2.2, 0)), gemiPos.clone().add(V(0, 1.2, 0)), 0.55);
        bak(pos, hedef);
        break;
      }
      case 'gemi_yakin': {
        this.gemi.updateMatrixWorld(true);
        const kw = this.kaptan.kafa.getWorldPosition(V(0, 0, 0));
        const ileri = V(1, 0, 0).applyQuaternion(this.gemi.quaternion);
        const yan = V(0, 1, 0).cross(ileri);
        bak(kw.clone().add(ileri.clone().multiplyScalar(lerp(3.4, 2.9, p))).add(yan.multiplyScalar(-1.4)).add(V(0, 0.15, 0)), kw.clone().add(V(0, -0.35, 0)));
        break;
      }
      case 'final':
        bak(vl(S.clone().add(V(-1.0, 2.6, 7.6)), S.clone().add(V(-0.8, 2.4, 6.8)), cikisYavas(p)), S.clone().add(V(1.6, 1.6, -2)));
        break;
      default:
        bak(V(8, 6, 12), V(0, 1, 0));
    }
    this.gunesDisk.lookAt(kam.position);
    this.renderer.render(this.sahne, kam);
  }
}
