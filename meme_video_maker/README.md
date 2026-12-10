# Meme Video Maker

Low-poly 3D karakterli, serif altyazılı, sol üstte bilgi kartı olan dikey (9:16) kısa meme
videoları üretir. Bir senaryo JSON dosyası yazarsın, `node render.js` 1080×1920 sesli MP4 çıkarır.

Hazır senaryolar:

- **`issiz_ada`**: Issız adada mahsur kalan Dayı ateş yakmaz, gölgeye geçer, cebinden
  çaydanlık çıkarır, çayı güneşte demler. Kokuyu alan gemi rotasını değiştirir.
- **`ormanda_ayi`**: Ormanda ayıyla karşılaşan Dayı koşmaz, kendini büyük gösterir. Olmayınca
  tavlayı açar. Ayı şeş beş atar ama üç oyun sonra mars olur, utanıp ormana döner.
- **`kira_zammi`**: Ev sahibi kirayı artırınca Dayı taşınmaz, izahsız bir şekilde penguen edinir.
  Penguene kravat takıp kapıyı çalarlar, hiçbir şey söylemezler. Ev sahibi Antalya'ya taşınır,
  yeni ev sahibi penguen olur. Kira: ayda 1 balık.

## Kurulum

```bash
cd meme_video_maker
npm install
npm i -D playwright && npx playwright install chromium   # kendi bilgisayarında bir kez
```

ffmpeg gerekir (`brew install ffmpeg` / `apt install ffmpeg`).

## Kullanım

```bash
node render.js                          # cikti/issiz_ada.mp4 (1080x1920, 30 fps, sesli)
node render.js --onizleme               # yarım çözünürlük, daha hızlı
node render.js --kare 12.5              # sadece 12.5. saniyenin karesi (PNG), kontrol için
node render.js --senaryo baska_senaryo  # senaryolar/baska_senaryo.json
node render.js --canli                  # tarayıcıda gerçek zamanlı önizleme adresi verir
```

28 saniyelik bir video, GPU'suz bir bulut makinesinde yaklaşık 4 dakikada çıkıyor.
GPU'lu bir bilgisayarda daha hızlıdır.

## Senaryo formatı

```json
{
  "dunya": "orman",
  "ambiyans": "orman",
  "fps": 30,
  "son_bekleme": 0.6,
  "sahneler": [
    {
      "sure": 2.6,
      "yazi": "Önce *gölge* bulun.",
      "kart": { "etiket": "SICAKLIK", "deger": "41°C", "alt": "güneşte", "renk": "kirmizi" },
      "plan": "alcak_aci",
      "olaylar": ["golgeye_yuru"],
      "ses": "kukreme"
    }
  ]
}
```

- **dunya**: sahne modülü (`src/dunyalar/<ad>.js`). Şu an `ada`, `orman` ve `apartman` var.
- **ambiyans**: ortam sesi: `dalga`, `orman` (rüzgâr ve kuş) veya `apartman` (oda uğultusu).
- **ses**: sahne başında çalan efekt(ler): `duduk`, `kukreme`, `zar`, `tada`, `utanc`, `pop`, `kapi`.
- **yazi**: altyazı. `*kelime*` italik vurgu olur.
- **kart**: sol üst bilgi kartı (isteğe bağlı). `renk` değeri `kirmizi` ya da `gri` olabilir. Aynı kart
  art arda sahnelerde tekrar ederse yeniden animasyon yapmaz.
- **plan**: kamera planı; her dünya modülü kendi planlarını tanımlar (`yonet` içindeki `switch`).
- **olaylar**: sahnede olan aksiyon. Karakter pozu, aksesuarlar ve gemi bunlara göre hareket eder.
- **sure**: saniye. Süreleri değiştirmek bütün animasyonu otomatik yeniden zamanlar.

Metni, kartları ve süreleri kod yazmadan değiştirebilirsin. Yeni bir **hikâye**
(farklı mekân veya aksiyon) için `src/dunyalar/` altına yeni bir modül yazılır. `TemelDunya`'dan
türeyip `yonet(t, sahne, p)` içinde pozları, aksesuarları ve kamerayı ayarlar.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `render.js` | Yerel sunucu, Playwright ile kare kare çekim, ffmpeg ile ses ve MP4 |
| `src/main.js` | Senaryoyu yükler, zaman çizelgesini kurar, `__meme.setTime(t)` sağlar |
| `src/temel.js` | Ortak taban: renderer, ışık, sis, gökyüzü, yardımcı fonksiyonlar |
| `src/dunyalar/ada.js` | Ada dünyası: sahne, kamera planları, olaylara göre "yönetmen" |
| `src/dunyalar/orman.js` | Orman dünyası: ayı, kütük, tavla, zarlar |
| `src/ayi.js` | Low-poly boz ayı (dört ayak, ayakta, oturma, üzgün pozları) |
| `src/orman_aksesuar.js` | Zemin, çam ağaçları, çalı, mantar, kütük, açılır tavla, zar |
| `src/dunyalar/apartman.js` | Apartman dünyası: koridor, kapılar, penguen, ev sahibi |
| `src/apartman_aksesuar.js` | Koridor, kapı, tabela/paspas yazıları, penguen, koli, balık, bavul, hasır şapka |
| `src/karakter.js` | Low-poly Dayı (kasket, yuvarlak gözlük); renkleri değişebilir (kaptan da bundan) |
| `src/aksesuar.js` | Ada, deniz, palmiye, iki katlı çaydanlık, buhar, ince belli bardak, gemi |
| `src/overlay.js` | Altyazı ve bilgi kartı |

Ses de kodla üretilir (ortam sesi, sahne geçişinde hafif bir "tık", sahnelere özel efektler).
Dışarıdan ses dosyası gerekmez.

## Sonraki adımlar

- Türkçe seslendirme (TTS) ile altyazıyı okutmak
- Senaryoları LLM ile üretmek (repodaki `viral_product_agent` LLM katmanı kullanılabilir)
- Yeni sahne paketleri: kar/çığ, çöl, asansör, orman…
- Paylaşırken platformun "AI ile üretildi" etiketini işaretle
