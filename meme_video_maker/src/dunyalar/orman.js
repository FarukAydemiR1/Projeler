// Orman dünyası: Dayı ayıyla karşılaşır, kaçmaz, tavla açar.
import * as THREE from 'three';
import { karakterYap } from '../karakter.js';
import { ayiYap } from '../ayi.js';
import { zeminYap, ormanDoldur, kutukYap, tavlaYap, zarYap } from '../orman_aksesuar.js';
import { TemelDunya, V, kirp, yumusak, cikisYavas, geriTep, lerp, vl } from '../temel.js';

const K = V(0.2, 0, 0.3);          // kütük (masa)
const D = V(-1.35, 0, 0.3);        // Dayı
const A0 = V(6.5, 0, -6.0);        // ayı ilk görüldüğü yer
const A1 = V(3.6, 0, -2.6);        // ayının durduğu yer
const A = V(1.95, 0, 0.3);         // ayı masada
const A_CIKIS = V(7.5, 0, -10.5);  // ayı ormana dönüyor
const AYI_OLCEK = 1.3;

const yonu = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
// ön kamera alanı ve masa çevresinde ağaç olmasın
const korunan = (x, z) => Math.hypot(x - 1, z) < 6.8 || (z > 0 && Math.abs(x) < 9) || (x > 1 && z < -1 && Math.abs((z + 1) - (x - 1) * -1.05) < 2.6);

export class Dunya extends TemelDunya {
  constructor(kok, W, H, olaylar) {
    super(kok, W, H, olaylar, {
      gokyuzu: 'linear-gradient(#8fc3d9 0%, #bfdcd6 45%, #d9e6cf 62%, #d9e6cf 100%)',
      sis: [0xcfe0cd, 16, 60],
      hemi: [0xd6ecff, 0x5d7a3a, 1.35],
      gunesYon: V(-6, 12, 7), gunesRenk: 0xffe6bf, gunesGuc: 2.8, golgeAlan: 11,
    });
    const sc = this.sahne;
    sc.add(zeminYap());
    ormanDoldur(sc, korunan);

    this.kutuk = kutukYap();
    this.kutuk.position.copy(K);
    sc.add(this.kutuk);

    this.dayi = karakterYap();
    sc.add(this.dayi);
    this.ayi = ayiYap();
    this.ayi.scale.setScalar(AYI_OLCEK);
    sc.add(this.ayi);

    this.tavla = tavlaYap();
    sc.add(this.tavla);
    this.zarlar = [zarYap(6), zarYap(5)];
    this.zarlar.forEach(z => sc.add(z));
  }

  yonet(t, sahne, p) {
    const olay = (sahne.olaylar || [])[0];
    const d = this.dayi, a = this.ayi;
    const kirpis = (Math.sin(t * 1.7) > 0.985 || Math.sin(t * 1.3 + 2) > 0.99) ? 0.1 : 1;

    // ---------- Ayı konumu ----------
    const masada = this.var('tavla_cikar', t) && !this.var('gidis', t);
    let ayiPoz = { goz: kirpis };
    if (olay === 'gidis' || olay === 'final') {
      const g = olay === 'final' ? 1 : yumusak(p * 1.05);
      const yol = new THREE.QuadraticBezierCurve3(A, V(4.2, 0, 0.8), A_CIKIS);
      const u = Math.max(0.001, Math.min(0.999, g));
      a.position.copy(yol.getPoint(u));
      const tan = yol.getTangent(u);
      a.rotation.y = olay === 'final' ? yonu(A, A_CIKIS) : lerp(-Math.PI / 2, Math.atan2(tan.x, tan.z), yumusak(p / 0.25));
      const ad = t * 7;
      ayiPoz = { ...ayiPoz, ayaga: lerp(0.6, 0, yumusak(p / 0.25)), adim: ad, uzgun: 1, agizAcik: 0.05, goz: 0.5 };
      a.position.y = Math.abs(Math.sin(ad)) * 0.05;
    } else if (masada) {
      a.position.copy(A);
      a.rotation.y = -Math.PI / 2;
    } else {
      const w = cikisYavas(this.f('karsilasma', t) / 0.85);
      a.position.copy(vl(A0, A1, w));
      a.rotation.y = yonu(a.position, D);
      if (olay === 'karsilasma' && w < 1) ayiPoz = { ...ayiPoz, adim: t * 6, kafaY: Math.sin(t * 2) * 0.2 };
    }

    // ---------- Pozlar ----------
    let poz = { goz: kirpis };
    d.position.copy(D);
    d.rotation.y = yonu(D, A1);
    d.scale.set(1, 1, 1);
    switch (olay) {
      case 'karsilasma':
        poz = { ...poz, agizAcik: 0.25 + yumusak(p * 2) * 0.6, kasYukari: 0.09, solKol: [0, 0.4], sagKol: [0, 0.4], egil: -0.08 * yumusak(p * 2) };
        ayiPoz = { ...ayiPoz, agizAcik: 0.2 };
        break;
      case 'panik': {
        const ad = t * 30;
        poz = { ...poz, adim: ad, zipla: Math.abs(Math.sin(ad)) * 0.1, solKol: [Math.sin(ad) * 0.9, 0.5], sagKol: [-Math.sin(ad) * 0.9, 0.5], agizAcik: 0.95, kasYukari: 0.1, goz: 1 };
        ayiPoz = { ...ayiPoz, kafaZ: 0.25, agizAcik: 0.1 };
        break;
      }
      case 'ciddi':
        poz = { ...poz, kasAci: 0.38, kafaY: Math.sin(p * Math.PI * 4) * 0.2 * (1 - p), solKol: [-1.9, 0.25], agizAcik: 0.05, goz: 1 };
        break;
      case 'buyuk_gorun': {
        const k = yumusak(p / 0.25);
        poz = { ...poz, solKol: [0, lerp(0.2, 2.7, k)], sagKol: [0, lerp(0.2, 2.7, k)], zipla: k * (0.12 + Math.abs(Math.sin(t * 7)) * 0.08), agizAcik: 0.6, kasAci: 0.3 };
        d.scale.set(1, 1 + k * 0.06, 1);
        ayiPoz = { ...ayiPoz, kafaZ: 0.3, kafaX: -0.1 };
        break;
      }
      case 'ayi_kalkar': {
        const k = cikisYavas(p / 0.35);
        ayiPoz = { ...ayiPoz, ayaga: k, onKol: [k * 1.9, k * 1.9], kolAc: k * 0.5, agizAcik: 0.2 + k * 0.85, kafaX: -0.15 * k };
        poz = { ...poz, solKol: [0, 2.7 * (1 - k) + 0.1], sagKol: [0, 2.7 * (1 - k) + 0.1], agizAcik: 0.8, goz: 1, kasYukari: 0.1 };
        d.scale.set(1, 1 - k * 0.06, 1);
        break;
      }
      case 'tavla_cikar':
        d.rotation.y = Math.PI / 2;
        poz = { ...poz, sagKol: p < 0.32 ? [-1.25, 0.2] : [lerp(-1.25, -0.6, yumusak((p - 0.32) / 0.3)), 0.2], agizAcik: 0.3, goz: 0.5, kasYukari: 0.05 };
        ayiPoz = { ...ayiPoz, ayaga: 0.62, otur: 1, kafaX: 0.1 + yumusak((p - 0.5) / 0.3) * 0.25, kafaZ: 0.2, agizAcik: 0.2 };
        break;
      case 'pul_diz':
        d.rotation.y = Math.PI / 2;
        poz = { ...poz, sagKol: [-0.95 + Math.sin(t * 5) * 0.08, 0.15], kasYukari: 0.04, agizAcik: 0.45 + Math.sin(t * 9) * 0.2, goz: 0.8 };
        ayiPoz = { ...ayiPoz, ayaga: 0.62, otur: 1, kafaX: 0.45, onKol: [0, 0.55 + Math.sin(t * 4) * 0.15], agizAcik: 0.1 };
        break;
      case 'zar': {
        d.rotation.y = Math.PI / 2;
        const sevinc = yumusak((p - 0.55) / 0.15);
        poz = { ...poz, sagKol: [0, 0.2], kasYukari: 0.08 * sevinc, agizAcik: 0.2 + sevinc * 0.5 };
        const at = p < 0.2 ? yumusak(p / 0.2) : 1 - yumusak((p - 0.2) / 0.15);
        ayiPoz = {
          ...ayiPoz, ayaga: 0.62 + sevinc * 0.25, otur: 1, kafaX: 0.4 * (1 - sevinc), agizAcik: 0.1 + sevinc * 0.9,
          onKol: [sevinc * 2.4 + Math.sin(t * 14) * 0.2 * sevinc, 0.4 + at * 0.6 + sevinc * 2.4 + Math.cos(t * 14) * 0.2 * sevinc],
          goz: sevinc > 0.5 ? 0.15 : 1, zipla: sevinc,
        };
        a.position.y = Math.abs(Math.sin(t * 9)) * 0.08 * sevinc;
        break;
      }
      case 'mars':
        d.rotation.y = Math.PI / 2;
        poz = { ...poz, solKol: [0, 0.55], sagKol: [0, 0.55], goz: 0.12, agizAcik: 0.3, kasYukari: 0.06, kafaX: -0.15 };
        ayiPoz = { ...ayiPoz, ayaga: lerp(0.62, 0.45, yumusak(p * 2)), otur: 1, uzgun: yumusak(p * 2.5), kafaX: 0.25, agizAcik: 0.05, goz: lerp(1, 0.55, yumusak(p * 2)) };
        break;
      case 'gidis':
        d.rotation.y = lerp(Math.PI / 2, yonu(D, a.position), yumusak(p / 0.3));
        poz = { ...poz, sagKol: [-0.2, 2.5 + Math.sin(t * 10) * 0.3], solKol: [0, 0.2], goz: 0.4, agizAcik: 0.25 };
        break;
      case 'final':
        d.rotation.y = 0.25;
        poz = { ...poz, sagKol: [0, 0.38], solKol: [-1.4, 0.5 + Math.sin(t * 3) * 0.05], goz: 0.12, agizAcik: 0.4, kasYukari: 0.05, zipla: Math.abs(Math.sin(t * 4)) * 0.03 };
        break;
    }
    d.poz(poz);
    a.poz(ayiPoz);

    // ---------- Tavla ----------
    const tv = this.tavla;
    const masaUst = V(K.x, this.kutuk.ustY, K.z);
    tv.visible = this.var('tavla_cikar', t);
    tv.rotation.set(0, 0, 0);
    tv.scale.setScalar(1);
    if (olay === 'tavla_cikar') {
      d.updateMatrixWorld(true);
      const cep = d.localToWorld(V(0, 0.95, 0.75));
      const el = this.elKonumu(d, d.kollar[1]).add(V(0, -0.05, 0));
      if (p < 0.32) {
        tv.position.copy(vl(cep, el, yumusak(p / 0.28)));
        tv.scale.setScalar(Math.max(0.01, geriTep(p / 0.28)) * 0.75);
        tv.rotation.y = Math.PI / 2;
        tv.ac(0, 0);
      } else {
        const u = yumusak((p - 0.32) / 0.28);
        const pos = vl(el, masaUst, u);
        pos.y += Math.sin(u * Math.PI) * 0.6;
        tv.position.copy(pos);
        tv.scale.setScalar(lerp(0.75, 1, u));
        tv.rotation.y = lerp(Math.PI / 2, 0, u);
        tv.ac(yumusak((p - 0.62) / 0.3), 0);
      }
    } else if (olay === 'final') {
      d.updateMatrixWorld(true);
      tv.position.copy(d.localToWorld(V(-0.95, 1.0, 0.15)));
      tv.rotation.set(0, d.rotation.y + Math.PI / 2, Math.PI / 2);
      tv.rotation.order = 'YZX';
      tv.scale.setScalar(0.8);
      tv.ac(0, 0);
    } else {
      tv.position.copy(masaUst);
      tv.ac(1, this.var('pul_diz', t) ? yumusak(this.f('pul_diz', t) * 1.25) : 0);
    }
    tv.rotation.order = olay === 'final' ? 'YZX' : 'XYZ';

    // ---------- Zarlar ----------
    const zarGor = this.var('zar', t) && olay !== 'final';
    this.zarlar.forEach((z, i) => {
      z.visible = zarGor;
      if (!zarGor) return;
      const son = masaUst.clone().add(V(i ? 0.1 : -0.02, 0.1, i ? 0.13 : 0.02));
      let e = olay === 'zar' ? kirp((p - 0.12) / 0.4) : 1;
      if (olay === 'zar' && p < 0.12) {
        a.updateMatrixWorld(true);
        z.position.copy(a.onler[0].el.getWorldPosition(V(0, 0, 0)));
        z.rotation.set(t * 9 + i, t * 7, 0);
        return;
      }
      const bas = V(K.x + 0.55, masaUst.y + 0.45, K.z + (i ? 0.12 : -0.08));
      const pos = vl(bas, son, cikisYavas(e));
      pos.y += Math.abs(Math.sin(e * Math.PI * 3)) * (1 - e) * 0.25;
      z.position.copy(pos);
      const don = (1 - cikisYavas(e)) * 14;
      z.rotation.set(don * (1.1 + i * 0.3), 0.3 + i * 0.5 + don * 0.4, don * 0.8);
    });

    // ---------- Kamera ----------
    const dKafa = D.clone().add(V(0, 2.5, 0));
    const ileriD = V(Math.sin(d.rotation.y), 0, Math.cos(d.rotation.y));
    switch (sahne.plan) {
      case 'genis':
        this.bak(vl(V(-5.2, 4.0, 11.5), V(-4.2, 3.4, 9.6), cikisYavas(p)), V(0.8, 1.2, -1.2));
        break;
      case 'dayi_orta': {
        const y = V(A1.x - D.x, 0, A1.z - D.z).normalize();
        this.bak(D.clone().add(y.multiplyScalar(lerp(5.6, 5.0, p))).add(V(0.6, 2.2, 1.2)), D.clone().add(V(0, 1.6, 0)));
        break;
      }
      case 'dayi_yakin': {
        const y = V(A1.x - D.x, 0, A1.z - D.z).normalize();
        this.bak(dKafa.clone().add(y.multiplyScalar(lerp(3.0, 2.6, p))).add(V(0.2, 0.1, 0.4)), dKafa.clone().add(V(0, -0.05, 0)));
        break;
      }
      case 'dayi_alcak': {
        const y = V(A1.x - D.x, 0, A1.z - D.z).normalize();
        const yan = V(-y.z, 0, y.x);
        this.bak(D.clone().add(y.multiplyScalar(4.6)).add(yan.multiplyScalar(-1.4)).add(V(0, 0.45, 0)), D.clone().add(V(0, 2.0, 0)));
        break;
      }
      case 'ayi_alcak': {
        // Dayı'nın omzunun üstünden, alçaktan dev ayıya
        const y = V(A1.x - D.x, 0, A1.z - D.z).normalize();
        const yan = V(-y.z, 0, y.x);
        this.bak(D.clone().add(y.clone().multiplyScalar(-2.0)).add(yan.multiplyScalar(-1.1)).add(V(0, 1.3, 0)),
          A1.clone().add(V(0, lerp(1.5, 2.6, cikisYavas(p / 0.35)), 0)));
        break;
      }
      case 'kutuk_orta':
        this.bak(vl(K.clone().add(V(-2.6, 3.0, 3.4)), K.clone().add(V(-2.3, 2.8, 2.9)), p), K.clone().add(V(0.6, 1.25, -0.2)));
        break;
      case 'tavla_ust':
        this.bak(vl(K.clone().add(V(-0.5, 2.5, 1.5)), K.clone().add(V(-0.45, 2.25, 1.25)), p), K.clone().add(V(0.15, 0.75, -0.05)));
        break;
      case 'zar_yakin':
        this.bak(vl(K.clone().add(V(-0.85, 1.55, 1.25)), K.clone().add(V(-0.7, 1.45, 1.05)), p), K.clone().add(V(0.35, 1.0, 0.05)));
        break;
      case 'ayi_yakin': {
        a.updateMatrixWorld(true);
        const k = a.kafa.getWorldPosition(V(0, 0, 0));
        this.bak(k.clone().add(V(lerp(-3.6, -3.1, p), 0.6, 1.6)), k.clone().add(V(0, -0.45, 0)));
        break;
      }
      case 'ayi_gidis':
        this.bak(D.clone().add(V(-1.6, 2.6, 2.6)), vl(K.clone().add(V(0, 1.2, 0)), a.position.clone().add(V(0, 1.2, 0)), 0.75));
        break;
      case 'final':
        this.bak(vl(D.clone().add(V(0.2, 2.4, 6.4)), D.clone().add(V(0.1, 2.25, 5.6)), cikisYavas(p)), D.clone().add(V(-0.1, 1.55, 0)));
        break;
      default:
        this.bak(V(0, 4, 10), V(0, 1, 0));
    }
  }
}
