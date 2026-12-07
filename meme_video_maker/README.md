# Meme Video Maker

Low-poly 3D karakterli, serif altyazılı, sol üstte bilgi kartı olan dikey (9:16) kısa meme
videoları üretir. Bir senaryo JSON dosyası yazarsın, `node render.js` 1080×1920 sesli MP4 çıkarır.

İlk senaryo: **`senaryolar/issiz_ada.json`**. Issız adada mahsur kalan Dayı ateş yakmaz,
gölgeye geçer, cebinden çaydanlık çıkarır, çayı güneşte demler. Kokuyu alan gemi rotasını
değiştirir, kaptan da bir bardak ister.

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
  "fps": 30,
  "son_bekleme": 0.6,
  "sahneler": [
    {
      "sure": 2.6,
      "yazi": "Önce *gölge* bulun.",
      "kart": { "etiket": "SICAKLIK", "deger": "41°C", "alt": "güneşte", "renk": "kirmizi" },
      "plan": "alcak_aci",
      "olaylar": ["golgeye_yuru"]
    }
  ]
}
```

- **yazi**: altyazı. `*kelime*` italik vurgu olur.
- **kart**: sol üst bilgi kartı (isteğe bağlı). `renk` değeri `kirmizi` ya da `gri` olabilir. Aynı kart
  art arda sahnelerde tekrar ederse yeniden animasyon yapmaz.
- **plan**: kamera planı. Tanımlılar: `genis_hava`, `orta_on`, `yakin_yuz`, `alcak_aci`,
  `orta_yakin`, `hindistan`, `caydanlik_yakin`, `koku_takip`, `gemi_genis`, `gemi_yakin`, `final`.
- **olaylar**: sahnede olan aksiyon. Karakter pozu, aksesuarlar ve gemi bunlara göre hareket eder.
- **sure**: saniye. Süreleri değiştirmek bütün animasyonu otomatik yeniden zamanlar.

Metni, kartları ve süreleri kod yazmadan değiştirebilirsin. Yeni bir **hikâye**
(farklı sahne veya aksiyon) için `src/world.js` içine yeni plan ve olay eklemek gerekir.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `render.js` | Yerel sunucu, Playwright ile kare kare çekim, ffmpeg ile ses ve MP4 |
| `src/main.js` | Senaryoyu yükler, zaman çizelgesini kurar, `__meme.setTime(t)` sağlar |
| `src/world.js` | Sahne, ışık, kamera planları ve olaylara göre "yönetmen" |
| `src/karakter.js` | Low-poly Dayı (kasket, yuvarlak gözlük); renkleri değişebilir (kaptan da bundan) |
| `src/aksesuar.js` | Ada, deniz, palmiye, iki katlı çaydanlık, buhar, ince belli bardak, gemi |
| `src/overlay.js` | Altyazı ve bilgi kartı |

Ses de kodla üretilir: dalga uğultusu, her sahne geçişinde hafif bir "tık" ve
gemi sahnesinde düdük. Dışarıdan ses dosyası gerekmez.

## Sonraki adımlar

- Türkçe seslendirme (TTS) ile altyazıyı okutmak
- Senaryoları LLM ile üretmek (repodaki `viral_product_agent` LLM katmanı kullanılabilir)
- Yeni sahne paketleri: kar/çığ, çöl, asansör, orman…
- Paylaşırken platformun "AI ile üretildi" etiketini işaretle
