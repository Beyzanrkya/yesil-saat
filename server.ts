import express from 'express';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Public static files
const publicDir = path.resolve(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
app.use(express.static(publicDir));

// Route to download project source code as ZIP
app.get('/api/download-zip', (_req, res) => {
  try {
    const zipPath = path.resolve(publicDir, 'yesilsaat_project.zip');

    // Run python script to ensure ZIP is up-to-date with current state
    try {
      execSync('python3 scripts/make_zip.py', { cwd: __dirname });
    } catch (e) {
      console.warn('make_zip script warning:', e);
    }

    if (fs.existsSync(zipPath)) {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="yesilsaat_project.zip"');
      return res.sendFile(zipPath);
    } else {
      return res.status(500).json({ error: 'ZIP dosyası oluşturulamadı' });
    }
  } catch (err: any) {
    console.error('ZIP generation error:', err);
    return res.status(500).json({ error: 'ZIP indirme hatası: ' + err.message });
  }
});

// Initialize server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface ExplainRequestBody {
  cityName: string;
  applianceName: string;
  recommendedHour: number;
  recommendedHourEnd: number;
  recommendedShare: number;
  usualHour: number;
  usualShare: number;
  savedCO2: number;
  savedPercent: number;
  kwh: number;
  duration: number;
  carKm?: number;
  phoneCharges?: number;
  treeHours?: number;
  showCar?: boolean;
  modelType?: 'trained' | 'formula';
  modelMae?: number;
}

app.post('/api/gemini/explain', async (req, res) => {
  try {
    const data = req.body as ExplainRequestBody;

    if (!data.cityName || data.recommendedHour === undefined) {
      return res.status(400).json({ error: 'Eksik veya geçersiz parametreler' });
    }

    const {
      cityName,
      applianceName,
      recommendedHour,
      recommendedHourEnd,
      recommendedShare,
      usualHour,
      usualShare,
      savedCO2,
      savedPercent,
      kwh,
      duration,
      carKm,
      phoneCharges,
      treeHours,
      showCar,
      modelType = 'formula',
      modelMae,
    } = data;

    const recStr = `${String(recommendedHour).padStart(2, '0')}:00`;
    const recEndStr = `${String(recommendedHourEnd).padStart(2, '0')}:00`;
    const usualStr = `${String(usualHour).padStart(2, '0')}:00`;
    const roundedSavedCO2 = Math.round(savedCO2 || 0);

    // Selected single equivalent for natural mention
    let equivalentText = '';
    if (showCar && carKm !== undefined && carKm >= 1) {
      equivalentText = `yaklaşık ${carKm} km benzinli araç sürüşüne`;
    } else if (phoneCharges !== undefined && phoneCharges > 0) {
      equivalentText = `yaklaşık ${phoneCharges} akıllı telefon tam şarjına`;
    } else if (treeHours !== undefined && treeHours > 0) {
      equivalentText = `bir ağacın yaklaşık ${treeHours} saatlik emilimine`;
    }

    const reliabilityText =
      modelType === 'trained'
        ? `bu değerlerin EPİAŞ üretim verisiyle eğitilmiş regresyon modeline (MAE: ${modelMae ?? 5.2} puan) dayalı bir tahmin olduğunu`
        : `bu değerlerin kesin EPİAŞ verisi değil, meteorolojik formülle hesaplanan bir tahmin olduğunu`;

    // High quality deterministic fallback generator
    const generateFallback = () => {
      const equivMention = equivalentText ? ` (${equivalentText} eşdeğer)` : '';
      if (roundedSavedCO2 > 0) {
        return `${applianceName} cihazınızı ${cityName} için alışılmış saat ${usualStr} yerine yenilenebilir payın %${recommendedShare} olduğu ${recStr}–${recEndStr} aralığında çalıştırarak yaklaşık ${roundedSavedCO2} g CO2 salımını${equivMention} önleyebilirsiniz. Unutmayın ki ${reliabilityText} hatırlatırız.`;
      }
      return `${applianceName} cihazınızı ${cityName} için yenilenebilir enerji payı en yüksek (%${recommendedShare}) olan ${recStr}–${recEndStr} saatleri arasında çalıştırmanız tavsiye edilir. Unutmayın ki ${reliabilityText} hatırlatırız.`;
    };

    if (process.env.GEMINI_API_KEY) {
      const prompt = `Sen "Yeşil Saat" temiz enerji zamanlayıcısının enerji asistanısın.
Kullanıcıya TAM 2 CÜMLELİK, motive edici ama abartısız, son derece akıcı ve sade Türkçe bir değerlendirme hazırla.

VERİLEN SAYISAL DEĞERLER:
- Şehir: ${cityName}
- Cihaz: ${applianceName} (${kwh} kWh, ${duration} saat)
- Önerilen başlangıç saati: ${recStr} (Bitiş saati: ${recEndStr})
- Önerilen aralıktaki ortalama yenilenebilir payı: %${recommendedShare}
- Alışılmış başlama saati: ${usualStr}
- Alışılmış saatteki ortalama yenilenebilir payı: %${usualShare}
- Önlenen tahmini karbon salımı farkı: yaklaşık ${roundedSavedCO2} gram CO2 (Tasarruf: %${savedPercent})
- Model Türü: ${modelType === 'trained' ? `EPİAŞ verisiyle eğitilmiş model (Test MAE: ${modelMae ?? 5.2} puan)` : 'Hava formülü tahmini (EPİAŞ ile eğitilmedi)'}
- Somut karşılık seçenekleri (varsa):
  ${showCar && carKm !== undefined ? `* Araba: yaklaşık ${carKm} km benzinli araç yolculuğu` : ''}
  ${phoneCharges !== undefined ? `* Telefon: yaklaşık ${phoneCharges} telefonun tam şarjı` : ''}
  ${treeHours !== undefined ? `* Ağaç: bir ağacın yaklaşık ${treeHours} saatlik emilimi` : ''}

ZORUNLU KURALLAR:
1. Yanıt KESİNLİKLE TAM 2 CÜMLE olmalı (ne bir eksik, ne bir fazla).
2. Yalnızca yukarıdaki verilen sayısal değerleri kullan. Asla kafadan rakam veya saat uydurma.
3. Karşılıklardan (araba, telefon veya ağaç) EN FAZLA BİRİNİ kullan veya hiçbirini kullanma (asla birden fazla karşılık sayma).
4. Karşılıktan ve tasarruftan bahsederken mutlaka "yaklaşık" kelimesini kullan.
5. Birinci cümlede: Cihazı ${recStr} saatinde çalıştırmanın alışılmış ${usualStr} saatine kıyasla yaklaşık ${roundedSavedCO2} g CO2 salımını önleyeceğini ve payın %${recommendedShare} olduğunu belirt.
6. İkinci cümlede: Tahminin güvenilirliğini açıkla (${modelType === 'trained' ? `EPİAŞ verisiyle eğitilmiş model tahmini (MAE: ${modelMae ?? 5.2} puan) olduğunu` : 'meteorolojik formülle hesaplanan bir tahmin olduğunu ve EPİAŞ verisiyle henüz eğitilmediğini'} belirt).
7. Ton motive edici ama abartısız olsun. Yalnızca 2 cümleyi döndür.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
      });

      const explanation = response.text?.trim();
      if (explanation) {
        return res.json({ explanation, source: 'gemini' });
      }
    }

    return res.json({ explanation: generateFallback(), source: 'fallback' });
  } catch (error: any) {
    console.error('Gemini error:', error);
    const data = req.body || {};
    const recStr = `${String(data.recommendedHour ?? 12).padStart(2, '0')}:00`;
    const recEndStr = `${String(data.recommendedHourEnd ?? 14).padStart(2, '0')}:00`;
    const usualStr = `${String(data.usualHour ?? 20).padStart(2, '0')}:00`;
    const appName = data.applianceName || 'Cihazınızı';
    const city = data.cityName || 'şehriniz';
    const saved = Math.round(data.savedCO2 || 0);
    const share = Math.round(data.recommendedShare || 50);
    const modelType = data.modelType || 'formula';
    const modelMae = data.modelMae;

    const relText =
      modelType === 'trained'
        ? `EPİAŞ verisiyle eğitilmiş regresyon modeline (MAE: ${modelMae ?? 5.2} puan)`
        : `meteorolojik formüle`;

    const fallback =
      saved > 0
        ? `${appName} cihazınızı ${city} için alışılmış saat ${usualStr} yerine yenilenebilir payın %${share} olduğu ${recStr}–${recEndStr} aralığında çalıştırarak yaklaşık ${saved} g CO2 salımını önleyebilirsiniz. Bu oranın kesin şebeke ölçümü değil, ${relText} dayalı bir tahmin olduğunu hatırlatırız.`
        : `${appName} cihazınızı ${city} için yenilenebilir payın %${share} olduğu en temiz saat olan ${recStr}'da çalıştırmanız önerilir. Bu oranın kesin şebeke ölçümü değil, ${relText} dayalı bir tahmin olduğunu hatırlatırız.`;

    return res.json({ explanation: fallback, source: 'fallback' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started on http://0.0.0.0:${PORT}`);
  });
}

startServer();
