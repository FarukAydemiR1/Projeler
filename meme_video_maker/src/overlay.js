// Altyazı ve sol üst bilgi kartı. Tüm animasyonlar t'den hesaplanır (CSS geçişi yok),
// böylece kare kare render deterministik olur.

const kirp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const yumusak = x => { x = kirp(x); return x * x * (3 - 2 * x); };

function kacis(s) {
  return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
// "*kelime*" -> italik
const bicimle = metin => kacis(metin).replace(/\*(.+?)\*/g, '<em>$1</em>');

export class Katman {
  constructor(kok) {
    this.yazi = kok.querySelector('#yazi');
    this.kart = kok.querySelector('#kart');
    this.sonYazi = null;
    this.sonKart = null;
  }

  guncelle(t, sahne, sahneler) {
    // --- Altyazı ---
    if (this.sonYazi !== sahne.i) {
      this.yazi.innerHTML = bicimle(sahne.yazi || '');
      this.sonYazi = sahne.i;
    }
    const yerel = t - sahne.bas;
    const son = sahne.i === sahneler.length - 1;
    const giris = yumusak(yerel / 0.18);
    const cikis = son ? 1 : yumusak((sahne.son - t) / 0.1);
    const a = Math.min(giris, cikis);
    this.yazi.style.opacity = a;
    this.yazi.style.transform = `translateY(${(1 - giris) * 10}px)`;

    // --- Kart: aynı kart art arda sahnelerde ise yeniden animasyon yapılmaz ---
    const kart = sahne.kart;
    if (!kart) { this.kart.style.opacity = 0; return; }
    const anahtar = JSON.stringify(kart);
    let ilk = sahne;
    for (let i = sahne.i - 1; i >= 0 && JSON.stringify(sahneler[i].kart) === anahtar; i--) ilk = sahneler[i];
    if (this.sonKart !== anahtar) {
      this.kart.className = kart.renk === 'kirmizi' ? 'kirmizi' : 'gri';
      this.kart.querySelector('.etiket').textContent = kart.etiket || '';
      this.kart.querySelector('.deger').textContent = kart.deger || '';
      this.kart.querySelector('.alt').textContent = kart.alt || '';
      this.sonKart = anahtar;
    }
    const k = yumusak((t - ilk.bas) / 0.28);
    this.kart.style.opacity = k;
    this.kart.style.transform = `translateX(${(1 - k) * -40}px) scale(${0.96 + 0.04 * k})`;
  }
}
