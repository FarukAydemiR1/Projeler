// Apartman dünyası: kira zammı, penguen, sessiz bakışma, Antalya.
import * as THREE from 'three';
import { karakterYap } from '../karakter.js';
import {
  koridorYap, kapiYap, ayakkabilikYap, saksiYap, penguenYap, koliYap,
  balikYap, bavulYap, hasirSapkaYap, mektupYap, yaziDokusu, DUVAR_Z,
} from '../apartman_aksesuar.js';
import { TemelDunya, V, kirp, yumusak, cikisYavas, geriTep, lerp, vl } from '../temel.js';

const K1 = -2.6, K2 = 2.4;               // kapı X konumları (Dayı: 4, ev sahibi: 5)
const D0 = V(K1, 0, 0.5);                // Dayı kendi kapısının önünde
const P0 = V(-1.15, 0, 0.75);            // penguenin belirdiği yer
const DK = V(1.75, 0, 0.6);              // kapı çalarken Dayı
const PK = V(3.05, 0, 0.85);             // kapı çalarken penguen
const E = V(K2, 0, -2.0);                // ev sahibi kapı içinde
const CIKIS = V(9.5, 0, 1.6);            // ev sahibi koridorun sonuna
const PE = V(K2, 0, -1.25);              // yeni ev sahibi (penguen) kapıda
const yonu = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

export class Dunya extends TemelDunya {
  constructor(kok, W, H, olaylar) {
    super(kok, W, H, olaylar, {
      gokyuzu: '#2c2723',
      sis: [0x3a332c, 16, 34],
      hemi: [0xfff1dc, 0x8a7a66, 1.5],
      gunesYon: V(2, 10, 9), gunesRenk: 0xfff0d8, gunesGuc: 1.9, golgeAlan: 10,
      pozlama: 1.1,
    });
    const sc = this.sahne;
    sc.add(koridorYap([K1, K2]));
    // kapıların önündeki tavan ışığı: kapıya dönük yüzler karanlıkta kalmasın
    const dolgu = new THREE.PointLight(0xffe2b8, 14, 9);
    dolgu.position.set(K2, 3.6, -1.0);
    sc.add(dolgu);
    this.kapi1 = kapiYap('4'); this.kapi1.position.set(K1, 0, DUVAR_Z); sc.add(this.kapi1);
    this.kapi2 = kapiYap('5'); this.kapi2.position.set(K2, 0, DUVAR_Z); sc.add(this.kapi2);
    const ay = ayakkabilikYap(); ay.position.set(K1 - 1.6, 0, DUVAR_Z + 0.25); sc.add(ay);
    const sk = saksiYap(); sk.position.set(-0.15, 0, DUVAR_Z + 0.4); sc.add(sk);
    const sk2 = saksiYap(); sk2.position.set(5.4, 0, DUVAR_Z + 0.4); sk2.scale.setScalar(1.2); sc.add(sk2);

    this.dayi = karakterYap();
    sc.add(this.dayi);
    this.evSahibi = karakterYap({ kazak: 0x8d8a83, cep: 0x6f6c66, kasket: 0xc9c9c9, siper: 0xc9c9c9, kas: 0xd5d5d5, ten: 0xe7b08a, pantolon: 0x4a4038 });
    sc.add(this.evSahibi);
    this.hasir = hasirSapkaYap();
    this.hasir.position.set(0, 0.5, 0);
    this.hasir.scale.setScalar(0.85);
    this.evSahibi.kafa.add(this.hasir);
    this.bavul = bavulYap();
    sc.add(this.bavul);

    this.penguen = penguenYap();
    this.penguen.scale.setScalar(1.15);
    sc.add(this.penguen);

    this.koliler = [[-0.9, 0, 0.9, 1], [-0.9, 0.7, 0.9, 0.85], [-4.0, 0, 0.6, 1.1], [-3.95, 0.77, 0.6, 0.8], [-1.7, 0, 1.7, 0.9]].map(([x, y, z, s], i) => {
      const k = koliYap(s);
      k.position.set(x, y, z);
      k.rotation.y = (i % 3 - 1) * 0.25;
      k.hedefY = y;
      sc.add(k);
      return k;
    });

    this.mektup = mektupYap(null);
    sc.add(this.mektup);
    this.balik = balikYap();
    this.balik.scale.setScalar(1.6);
    sc.add(this.balik);
    this.hazir = false;
  }

  // yazılı dokular fontlar yüklendikten sonra çizilir
  hazirla() {
    const numara = n => yaziDokusu(n, { gen: 128, yuk: 128, zemin: '#c9a54a', renk: '#2a2118', boyut: 96 });
    for (const k of [this.kapi1, this.kapi2]) {
      k.numaraMesh.material.map = numara(k.numara);
      k.paspas.material.map = yaziDokusu('HOŞGELDİNİZ', { gen: 512, yuk: 256, zemin: '#7a3b2a', renk: '#e9c77c', boyut: 62, font: 'Inter' });
      k.paspas.material.needsUpdate = k.numaraMesh.material.needsUpdate = true;
    }
    this.kapi1.tabela.material.map = yaziDokusu('DAYI', { zemin: '#d9c27a', boyut: 80, cerceve: '#8a6a2a' });
    this.tabelaEv = yaziDokusu('EV SAHİBİ', { zemin: '#d9c27a', boyut: 74, cerceve: '#8a6a2a' });
    this.tabelaPen = yaziDokusu('PENGUEN', { zemin: '#d9c27a', boyut: 80, cerceve: '#8a6a2a', italik: true });
    this.kapi1.tabela.material.needsUpdate = true;
    this.mektup.material.map = yaziDokusu(['KİRA', '+%300', 'yine'], { gen: 320, yuk: 410, zemin: '#fbf8f0', renk: '#a3202a', boyut: 82 });
    this.mektup.material.needsUpdate = true;
    this.hazir = true;
  }

  yonet(t, sahne, p) {
    if (!this.hazir) this.hazirla();
    const olay = (sahne.olaylar || [])[0];
    const d = this.dayi, pg = this.penguen, es = this.evSahibi;
    const kirpis = (Math.sin(t * 1.7) > 0.985 || Math.sin(t * 1.3 + 2) > 0.99) ? 0.1 : 1;
    const penKirp = Math.sin(t * 1.1 + 1) > 0.985 ? 0.1 : 1;

    // ---------- Varsayılanlar ----------
    let poz = { goz: kirpis }, pPoz = { goz: penKirp, sallan: Math.sin(t * 3) * 0.04 }, ePoz = { goz: kirpis };
    const kapidaMi = this.var('kapi_cal', t);
    d.position.copy(kapidaMi ? DK : D0);
    d.rotation.y = 0;
    pg.visible = this.var('penguen_gelir', t);
    pg.position.copy(kapidaMi ? PK : P0);
    pg.rotation.y = -0.25;
    pg.scale.setScalar(1.15);
    pg.kravat.visible = this.var('kravat', t);
    pg.kravat.scale.setScalar(1);
    es.visible = this.var('kapi_cal', t) && !this.var('yeni_ev_sahibi', t);
    es.position.copy(E);
    es.rotation.y = 0;
    es.sapka.visible = true;
    this.hasir.visible = false;
    this.bavul.visible = false;
    this.mektup.visible = false;
    this.balik.visible = false;
    this.kapi2.ac(this.var('kapi_cal', t) ? yumusak((this.f('kapi_cal', t) - 0.72) / 0.22) : 0);
    this.kapi1.ac(0);
    this.kapi2.tabela.material.map = this.var('yeni_ev_sahibi', t) ? this.tabelaPen : this.tabelaEv;
    this.koliler.forEach(k => (k.visible = false));
    this.kapi2.oda.visible = sahne.plan !== 'bakisma';   // kamera odanın içindeyken ön yüz görüşü kapatmasın

    switch (olay) {
      case 'mektup': {
        poz = { ...poz, solKol: [-1.2, -0.25], sagKol: [-1.2, -0.25], agizAcik: 0.25 + yumusak((p - 0.35) / 0.2) * 0.7, kasYukari: yumusak((p - 0.35) / 0.2) * 0.1, egil: -0.06 * yumusak((p - 0.35) / 0.2) };
        d.poz(poz);
        this.mektup.visible = true;
        d.updateMatrixWorld(true);
        const s = d.kollar[0].el.getWorldPosition(V(0, 0, 0)), r = d.kollar[1].el.getWorldPosition(V(0, 0, 0));
        this.mektup.position.copy(s.add(r).multiplyScalar(0.5)).add(V(0, 0.32, 0.12));
        this.mektup.rotation.set(-0.15 + Math.sin(t * 20) * 0.02 * yumusak((p - 0.35) / 0.2), 0, Math.sin(t * 25) * 0.03);
        break;
      }
      case 'koliler':
        this.koliler.forEach((k, i) => {
          const e = geriTep((p - i * 0.1) / 0.25);
          k.visible = e > 0.01;
          k.scale.setScalar(Math.max(0.01, e));
          k.position.y = k.hedefY;
        });
        poz = { ...poz, solKol: [0, 0.6], sagKol: [0, 0.6], kafaY: Math.sin(t * 3) * 0.3, agizAcik: 0.3, kasYukari: 0.05 };
        break;
      case 'ciddi':
        poz = { ...poz, kasAci: 0.38, kafaY: Math.sin(p * Math.PI * 4) * 0.2 * (1 - p), solKol: [-1.9, 0.25], agizAcik: 0.05, goz: 1 };
        break;
      case 'penguen_gelir': {
        const e = geriTep(p / 0.3);
        pg.scale.setScalar(1.15 * Math.max(0.01, e));
        pPoz = { ...pPoz, kanat: [0.2 + Math.sin(t * 20) * 0.3 * (1 - yumusak(p / 0.5)), 0.2 + Math.sin(t * 20) * 0.3 * (1 - yumusak(p / 0.5))] };
        poz = { ...poz, kafaY: lerp(0, 0.6, yumusak((p - 0.3) / 0.3)), goz: 1, agizAcik: 0.1 };
        break;
      }
      case 'kravat': {
        const e = geriTep(p / 0.3);
        pg.kravat.scale.setScalar(Math.max(0.01, e));
        pPoz = { ...pPoz, kafaX: -0.1, kanat: [0.25, 0.25 + yumusak((p - 0.3) / 0.2) * 0.6], goz: 1 };
        poz = { ...poz, kafaY: 0.6, goz: 0.4 };
        break;
      }
      case 'kapi_cal': {
        d.rotation.y = Math.PI - 0.15;
        pg.rotation.y = Math.PI + 0.2;
        const vurus = p < 0.7 ? Math.max(0, Math.sin((p / 0.7) * Math.PI * 3)) : 0;
        poz = { ...poz, sagKol: [-1.6 - vurus * 0.35, 0.2], goz: 1 };
        pPoz = { ...pPoz, kanat: [0.15, 0.15] };
        ePoz = { ...ePoz, agizAcik: 0.25 };
        break;
      }
      case 'bakisma': {
        d.rotation.y = Math.PI - 0.15;
        pg.rotation.y = Math.PI + 0.2;
        poz = { ...poz, agizAcik: 0.05, goz: 1, kasAci: 0.12 };
        pPoz = { ...pPoz, sallan: 0, kanat: [0.12, 0.12], goz: 1 };
        ePoz = { ...ePoz, agizAcik: 0.2 + p * 0.3, kasYukari: 0.08, kafaX: 0.05 };
        es.visible = false;   // kamera onun gözünden bakıyor
        break;
      }
      case 'antalya': {
        const g = yumusak(p / 0.92);
        const yol = new THREE.QuadraticBezierCurve3(E.clone().add(V(0, 0, 0.6)), V(K2 + 0.3, 0, 1.3), CIKIS);
        const u = Math.max(0.001, Math.min(0.999, g));
        es.position.copy(yol.getPoint(u));
        const tan = yol.getTangent(u);
        es.rotation.y = Math.atan2(tan.x, tan.z);
        es.sapka.visible = false;
        this.hasir.visible = true;
        const ad = t * 10;
        ePoz = { ...ePoz, adim: ad, zipla: Math.abs(Math.sin(ad)) * 0.06, sagKol: [0, 0.18], solKol: [Math.sin(ad) * 0.5, 0.15], goz: 0.2, agizAcik: 0.35 };
        es.poz(ePoz);
        this.bavul.visible = true;
        this.bavul.position.copy(this.elKonumu(es, es.kollar[1]).add(V(0, -0.32, 0)));
        this.bavul.rotation.y = es.rotation.y + Math.PI / 2;
        d.rotation.y = yonu(DK, es.position);
        pg.rotation.y = yonu(PK, es.position);
        poz = { ...poz, sagKol: [-0.3, 2.5 + Math.sin(t * 9) * 0.3], goz: 1 };
        pPoz = { ...pPoz, kanat: [0.2, 0.5 + Math.sin(t * 9) * 0.4] };
        break;
      }
      case 'yeni_ev_sahibi':
      case 'odeme':
      case 'final': {
        pg.position.copy(olay === 'final' ? V(K2 + 0.6, 0, 0.8) : PE);
        pg.rotation.y = olay === 'final' ? -0.15 : -0.35;
        d.position.copy(olay === 'final' ? V(K2 - 0.8, 0, 0.55) : V(K2 - 1.0, 0, 0.75));
        d.rotation.y = olay === 'final' ? 0.15 : yonu(d.position, PE) + 0.25;
        if (olay === 'yeni_ev_sahibi') {
          pPoz = { ...pPoz, kanat: [0.4 + Math.sin(t * 12) * 0.25, 0.4 + Math.sin(t * 12 + 1) * 0.25], zipla: Math.abs(Math.sin(t * 6)) * 0.08, kafaX: -0.1 };
          poz = { ...poz, goz: 0.5 };
        } else if (olay === 'odeme') {
          const u = yumusak((p - 0.15) / 0.45);
          poz = { ...poz, sagKol: [lerp(-1.2, -1.5, u), 0.1], goz: 0.5, agizAcik: 0.3 };
          pPoz = { ...pPoz, kanat: [lerp(0.2, 0.9, u), 0.15], zipla: u > 0.95 ? Math.abs(Math.sin(t * 8)) * 0.06 : 0 };
        } else {
          poz = { ...poz, solKol: [0, 0.3], sagKol: [-0.2, 2.2 + Math.sin(t * 5) * 0.1], goz: 0.12, agizAcik: 0.4, kasYukari: 0.05 };
          pPoz = { ...pPoz, kanat: [0.9, 0.25], goz: 0.15, zipla: Math.abs(Math.sin(t * 4)) * 0.03 };
        }
        break;
      }
    }
    if (olay !== 'mektup') d.poz(poz);
    pg.poz(pPoz);
    if (olay !== 'antalya') es.poz(ePoz);

    // Balık: Dayı'nın elinden penguenin kanadına
    if (olay === 'odeme' || olay === 'final') {
      this.balik.visible = true;
      pg.updateMatrixWorld(true);
      const pEl = pg.kanatlar[0].el.getWorldPosition(V(0, 0, 0)).add(V(0, 0.05, 0.15));
      const dEl = this.elKonumu(d, d.kollar[1]);
      const u = olay === 'final' ? 1 : yumusak((p - 0.15) / 0.45);
      const pos = vl(dEl, pEl, u);
      pos.y += Math.sin(u * Math.PI) * 0.25;
      this.balik.position.copy(pos);
      this.balik.rotation.set(0, d.rotation.y - Math.PI / 2 + u * 0.8, olay === 'final' ? -1.2 : 0.3);
    }

    // ---------- Kamera ----------
    const ikiliOrta = D0.clone().add(P0).multiplyScalar(0.5);
    switch (sahne.plan) {
      case 'koridor_genis':
        this.bak(vl(V(-0.4, 3.1, 9.0), V(-1.0, 2.9, 7.6), cikisYavas(p)), V(-2.1, 1.75, -0.5));
        break;
      case 'dayi_orta':
        this.bak(vl(D0.clone().add(V(1.6, 2.6, 7.4)), D0.clone().add(V(1.3, 2.4, 6.4)), p), D0.clone().add(V(0.5, 1.4, 0)));
        break;
      case 'dayi_yakin':
        this.bak(vl(D0.clone().add(V(0.15, 2.6, 3.4)), D0.clone().add(V(0.1, 2.55, 2.9)), p), D0.clone().add(V(0, 2.45, 0)));
        break;
      case 'ikili':
        this.bak(vl(ikiliOrta.clone().add(V(0.4, 2.3, 6.6)), ikiliOrta.clone().add(V(0.3, 2.15, 5.8)), p), ikiliOrta.clone().add(V(0.1, 1.4, 0)));
        break;
      case 'penguen_yakin':
        this.bak(vl(P0.clone().add(V(0.5, 1.9, 3.4)), P0.clone().add(V(0.4, 1.8, 2.8)), p), P0.clone().add(V(0, 1.45, 0)));
        break;
      case 'kapi':
        this.bak(vl(V(5.6, 2.8, 5.6), V(5.0, 2.6, 4.8), p), V(K2, 1.9, -1.0));
        break;
      case 'bakisma':
        // ev sahibinin gözünden: iki boş bakış
        this.bak(vl(V(K2 + 0.1, 2.6, -3.9), V(K2 + 0.08, 2.5, -3.35), p), V(K2 + 0.05, 1.85, 1.0));
        break;
      case 'gidis':
        this.bak(V(3.2, 2.7, 8.2), vl(V(3.0, 1.6, 0), es.position.clone().add(V(-1.2, 1.4, 0)), 0.6));
        break;
      case 'tabela':
        this.bak(vl(V(K2 + 0.5, 2.3, 4.0), V(K2 + 0.45, 2.2, 3.4), p), V(K2 + 0.4, 1.8, -1.3));
        break;
      case 'odeme':
        this.bak(vl(V(K2 + 2.2, 2.7, 5.6), V(K2 + 1.9, 2.55, 4.9), p), V(K2 - 0.45, 1.55, -0.2));
        break;
      case 'final':
        this.bak(vl(V(K2 + 0.1, 2.7, 8.0), V(K2 + 0.05, 2.5, 7.0), cikisYavas(p)), V(K2 - 0.05, 1.65, 0));
        break;
      default:
        this.bak(V(0, 3, 9), V(0, 1.5, 0));
    }
  }
}
