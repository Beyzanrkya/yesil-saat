# 🌱 Yeşil Saat

![Climathon](https://img.shields.io/badge/Climathon-COP31-1e8a4c)
![SDG 7](https://img.shields.io/badge/SDG-7%20Temiz%20Enerji-f2c230)
![SDG 13](https://img.shields.io/badge/SDG-13%20%C4%B0klim%20Eylemi-2fb565)
![React](https://img.shields.io/badge/React-19-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Open-Meteo](https://img.shields.io/badge/veri-Open--Meteo-blue)
![Gemini](https://img.shields.io/badge/AI-Gemini%20API-8E75B2)

**Yeşil Saat**, elektriğin en temiz üretileceği saati tahmin eden, yapay zekâ destekli, mobil uyumlu bir web uygulamasıdır. Kullanıcıya çamaşır, bulaşık, kurutma ve elektrikli araç şarjı gibi esnek işleri o saate kaydırmasını önerir.

> Yeşil Saat tüketimi azaltmaz, **tüketimin zamanını kaydırır.**

Climathon kapsamında **COP31** elektrifikasyon hedefi (2035'e kadar %35) ve **Siemens Decarbonization & Energy** teması için Google AI Studio (Build mode) ile geliştirilmiştir.

## Nasıl Çalışır?

1. Kullanıcı bir **il** seçer.
2. Uygulama o ilin **ertesi günkü saatlik hava tahminini** (güneş radyasyonu, 100 m rüzgâr hızı, bulutluluk) Open-Meteo'dan çeker.
3. Kullanıcı **cihazını**, işi yapabileceği **saat aralığını** ve **alışılmış başlama saatini** seçer.
4. Ekranda 24 saatlik **yeşil–sarı–kırmızı çizelge** görünür.
5. Uygulama aralıktaki **en temiz başlangıç saatini** önerir ve alışılmış saate göre **önlenen emisyonu** (araç km, telefon şarjı, ağaç emilimi karşılıklarıyla) hesaplar.
6. **Gemini**, sonucu sunucu tarafında 2 cümlelik sade bir Türkçe açıklamaya çevirir. API anahtarı yoksa hazır bir açıklama şablonu kullanılır.
7. Kullanıcı işi **"Yaptım"** ile işaretler; kazancı, serisi, rozetleri ve ödül puanları birikir.

## Özellikler

- **Saatlik çizelge ve öneri kartı:** En temiz saat, yenilenebilir pay ve önlenen CO₂
- **EPİAŞ verisiyle model eğitimi:** EPİAŞ Şeffaflık Platformu'ndan alınan üretim CSV'si yüklenip tarayıcıda çok değişkenli doğrusal regresyon (OLS) modeli eğitilir; MAE ve R² gösterilir. Eğitilmiş model varsa tahminlerde formül yerine o kullanılır.
- **Rozetler, seri ve ödül mağazası**
- **Aile hesabı demosu** ve bildirim ayarları
- **Pilot ölçek hesaplayıcısı:** Örneğin 100 hanelik Isparta pilotu için toplam CO₂ kazancı (varsayılan değerlerle ≈0,6 ton)
- **Şeffaflık:** Varsayımlar, formüller ve "Nasıl çalışır?" rehberi uygulama içinde

## Hesaplama

| Büyüklük | Formül / Değer |
|---|---|
| Yenilenebilir pay (%) | `8 + (radyasyon/900 × 38) + (min(rüzgâr,40)/40 × 35)`, %3–90 arası |
| Emisyon yoğunluğu | `700 − 6 × pay` (g CO₂/kWh) |
| Cihaz tüketimleri | Çamaşır 1 kWh · Bulaşık 1,2 kWh · Kurutma 2,5 kWh · Elektrikli araç 10 kWh |
| EPİAŞ modeli | `pay ≈ b + w₁·radyasyon + w₂·rüzgâr + w₃·bulut + w₄·sin(saat) + w₅·cos(saat)` |

Bu değerler **tahmin ve varsayımdır**. Formül modunda yenilenebilir pay gerçek üretim verisinden değil, hava verisinden hesaplanır.

## Teknolojiler

| Katman | Kullanılan |
|---|---|
| Arayüz | React 19, TypeScript, Vite, Tailwind CSS, Motion, Lucide |
| Sunucu | Express (`server.ts`) |
| Veri | [Open-Meteo API](https://open-meteo.com), EPİAŞ üretim verisi (CSV) |
| Yapay zekâ | Gemini API (`@google/genai`, sunucu tarafı) |
| Test | Node test runner (`tsx --test`) |

## Çalıştırma

**Gereksinim:** Node.js

```bash
npm install
cp .env.example .env   # GEMINI_API_KEY değerini kendi anahtarınla değiştir
npm run dev
```

Gemini anahtarını [Google AI Studio](https://aistudio.google.com/apikey)'dan alabilirsin. Anahtar girilmezse uygulama yine çalışır, açıklamalar hazır şablondan üretilir.

Testler için:

```bash
npm test
```

## Proje Yapısı

```
server.ts                 Express sunucusu ve Gemini açıklama uç noktası
src/
  App.tsx                 Ana uygulama
  components/             Arayüz bileşenleri (çizelge, öneri, rozetler, pilot, ayarlar...)
  data/provinces.ts       İl listesi ve koordinatları
  utils/calculator.ts     Yenilenebilir pay, emisyon ve en temiz saat hesapları
  utils/epiasRegression.ts EPİAŞ CSV ayrıştırma ve regresyon modeli
  utils/pilotCalculator.ts Pilot ölçek ve eşdeğerlik hesapları
test/                     Birim testleri
```

## Yol Haritası

| Aşama | Ne yapar | Durum |
|---|---|---|
| 1. Öneri | İle göre ertesi günün en temiz saatini söyler, Gemini ile açıklar | ✅ Çalışıyor |
| 2. Otomasyon | Bağlantılı çamaşır/bulaşık makinelerini en temiz saatte başlatır | ⏳ Sonraki aşama |
| 3. Ödül | Doğrulanan temiz saat kullanımına puan ve sponsorlu ödül | 💡 Vizyon |

**Sonraki adımlar:** 5–10 kişilik kullanıcı testi, Isparta'da 100 hanelik pilot.

## Geliştirici

**Beyzanur Kaya**, Süleyman Demirel Üniversitesi
[GitHub](https://github.com/Beyzanrkya) · [LinkedIn](https://www.linkedin.com/in/beyza-nur-kaya-795b3629a)
