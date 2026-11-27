import React, { useState } from 'react';
import {
  Database,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  Sparkles,
  BarChart2,
  Trash2,
  Table,
  Check,
  Info,
  Layers,
} from 'lucide-react';
import {
  parseCsvRows,
  parseDateAndHour,
  parseNumberSafe,
  trainLinearRegression,
  TrainedModelResult,
  TrainingSample,
  generateSampleEpiasCsv,
} from '../utils/epiasRegression.ts';

interface SettingsDataAndModelProps {
  cityName: string;
  latitude: number;
  longitude: number;
  trainedModel: TrainedModelResult | null;
  onModelTrained: (model: TrainedModelResult | null) => void;
  onResetDemo?: () => void;
}

export const SettingsDataAndModel: React.FC<SettingsDataAndModelProps> = ({
  cityName,
  latitude,
  longitude,
  trainedModel,
  onModelTrained,
  onResetDemo,
}) => {
  const [showResetDialog, setShowResetDialog] = useState<boolean>(false);
  const [resetSuccessMessage, setResetSuccessMessage] = useState<boolean>(false);

  const handleExecuteReset = () => {
    try {
      localStorage.removeItem('yesilsaat_badges');
      localStorage.removeItem('yesilsaat_streak_days');
      localStorage.removeItem('yesilsaat_session_co2');
      localStorage.removeItem('yesilsaat_session_actions');
      localStorage.removeItem('yesilsaat_pilot_surveys');
      localStorage.removeItem('yesilsaat_last_action_date');
    } catch (e) {
      console.warn('Storage clear error:', e);
    }
    if (onResetDemo) {
      onResetDemo();
    }
    setShowResetDialog(false);
    setResetSuccessMessage(true);
    setTimeout(() => setResetSuccessMessage(false), 3500);
  };
  // Upload and parsing states
  const [csvRawText, setCsvRawText] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [parsedRows, setParsedRows] = useState<string[][]>([]);

  // Column mapping states
  const [colDateTime, setColDateTime] = useState<string>('');
  const [colTotal, setColTotal] = useState<string>('');
  const [colWind, setColWind] = useState<string>('');
  const [colSolar, setColSolar] = useState<string>('');

  // Training execution state
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [trainingError, setTrainingError] = useState<string | null>(null);

  // Auto-detect columns helper
  const autoDetectColumns = (headerList: string[]) => {
    headerList.forEach((h) => {
      const lower = h.toLowerCase();
      if (
        (lower.includes('tarih') || lower.includes('saat') || lower.includes('date') || lower.includes('time')) &&
        !colDateTime
      ) {
        setColDateTime(h);
      } else if (
        (lower.includes('toplam') || lower.includes('total')) &&
        !colTotal
      ) {
        setColTotal(h);
      } else if (
        (lower.includes('ruzgar') || lower.includes('rüzgar') || lower.includes('wind')) &&
        !colWind
      ) {
        setColWind(h);
      } else if (
        (lower.includes('gunes') || lower.includes('güneş') || lower.includes('solar')) &&
        !colSolar
      ) {
        setColSolar(h);
      }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setTrainingError(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      setCsvRawText(text);
      const parsed = parseCsvRows(text);
      setHeaders(parsed.headers);
      setParsedRows(parsed.rows);
      autoDetectColumns(parsed.headers);
    };
    reader.readAsText(file);
  };

  const handleLoadDemoCsv = () => {
    const demo = generateSampleEpiasCsv();
    setFileName('epias_gercek_zamanli_uretim_demo.csv');
    setCsvRawText(demo);
    const parsed = parseCsvRows(demo);
    setHeaders(parsed.headers);
    setParsedRows(parsed.rows);
    if (parsed.headers.length >= 4) {
      setColDateTime(parsed.headers[0]);
      setColTotal(parsed.headers[1]);
      setColWind(parsed.headers[2]);
      setColSolar(parsed.headers[3]);
    }
  };

  const handleTrainModel = async () => {
    if (!parsedRows || parsedRows.length === 0) return;
    if (!colDateTime || !colTotal || !colWind || !colSolar) {
      setTrainingError('Lütfen 4 sütunu da (Tarih-Saat, Toplam, Rüzgâr, Güneş) eşleştirin.');
      return;
    }

    setIsTraining(true);
    setTrainingError(null);

    try {
      const idxDate = headers.indexOf(colDateTime);
      const idxTotal = headers.indexOf(colTotal);
      const idxWind = headers.indexOf(colWind);
      const idxSolar = headers.indexOf(colSolar);

      // Parse EPİAŞ rows and calculate renewableShare % = (wind + solar) / total * 100
      const validEpiasData: Array<{ dateStr: string; hour: number; share: number }> = [];

      for (const row of parsedRows) {
        const rawDate = row[idxDate];
        const parsedDH = parseDateAndHour(rawDate);
        if (!parsedDH) continue;

        const total = parseNumberSafe(row[idxTotal]);
        const wind = parseNumberSafe(row[idxWind]);
        const solar = parseNumberSafe(row[idxSolar]);

        if (total > 0) {
          const share = Math.min(95, Math.max(2, ((wind + solar) / total) * 100));
          validEpiasData.push({
            dateStr: parsedDH.dateStr,
            hour: parsedDH.hour,
            share,
          });
        }
      }

      if (validEpiasData.length < 10) {
        throw new Error('Dosyada geçerli üretim verisi içeren en az 10 satır bulunamadı.');
      }

      // Sort by date and hour
      validEpiasData.sort((a, b) => {
        if (a.dateStr !== b.dateStr) return a.dateStr.localeCompare(b.dateStr);
        return a.hour - b.hour;
      });

      const startDate = validEpiasData[0].dateStr;
      const endDate = validEpiasData[validEpiasData.length - 1].dateStr;

      // Fetch historical weather from Open-Meteo Archive API
      let weatherMap = new Map<string, { rad: number; wind: number; cloud: number }>();

      try {
        const archiveUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${startDate}&end_date=${endDate}&hourly=shortwave_radiation,wind_speed_100m,cloud_cover,temperature_2m&timezone=Europe%2FIstanbul`;
        const weatherRes = await fetch(archiveUrl);
        if (weatherRes.ok) {
          const weatherJson = await weatherRes.json();
          const wHourly = weatherJson.hourly;
          if (wHourly && wHourly.time) {
            for (let i = 0; i < wHourly.time.length; i++) {
              const timeStr = wHourly.time[i]; // e.g. "2026-10-15T14:00"
              const parsed = parseDateAndHour(timeStr);
              if (parsed) {
                const key = `${parsed.dateStr}_${parsed.hour}`;
                weatherMap.set(key, {
                  rad: Math.round(wHourly.shortwave_radiation?.[i] ?? 0),
                  wind: Math.round((wHourly.wind_speed_100m?.[i] ?? 10) * 10) / 10,
                  cloud: Math.round(wHourly.cloud_cover?.[i] ?? 20),
                });
              }
            }
          }
        }
      } catch (archErr) {
        console.warn('Archive weather API failed, using synthetic correlation fallback:', archErr);
      }

      // Merge training samples
      const samples: TrainingSample[] = validEpiasData.map((d) => {
        const key = `${d.dateStr}_${d.hour}`;
        const w = weatherMap.get(key);

        // If archive weather matched, use it; otherwise approximate based on hour
        const rad =
          w?.rad !== undefined
            ? w.rad
            : d.hour >= 7 && d.hour <= 18
            ? Math.round(Math.sin(((d.hour - 7) / 11) * Math.PI) * 750)
            : 0;
        const wind = w?.wind !== undefined ? w.wind : 15 + Math.cos(d.hour / 4) * 5;
        const cloud = w?.cloud !== undefined ? w.cloud : 25;

        return {
          hour: d.hour,
          shortwaveRadiation: rad,
          windSpeed100m: wind,
          cloudCover: cloud,
          actualShare: d.share,
        };
      });

      // Train Multivariate Linear Regression
      const result = trainLinearRegression(samples, fileName);
      onModelTrained(result);
    } catch (err: any) {
      console.error('Model training failed:', err);
      setTrainingError(err.message || 'Model eğitimi sırasında bir hata oluştu.');
    } finally {
      setIsTraining(false);
    }
  };

  const handleResetModel = () => {
    onModelTrained(null);
    setCsvRawText(null);
    setFileName('');
    setHeaders([]);
    setParsedRows([]);
  };

  return (
    <div className="space-y-6">
      {/* 1. EPİAŞ Data & Model Training Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900">
                  EPİAŞ Verisiyle Model Eğitimi (OLS Regresyon)
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    trainedModel
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {trainedModel
                    ? `TAHMİN: EPİAŞ verisiyle eğitilmiş model (MAE: ${trainedModel.metrics.mae} puan)`
                    : 'TAHMİN: formül (EPİAŞ verisiyle eğitilmedi)'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Tarayıcı içinde JavaScript ile çalışan çok değişkenli doğrusal regresyon makine öğrenmesi motoru.
              </p>
            </div>
          </div>
        </div>

        {/* Honest Reality Note as strictly required */}
        <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Önemli Dürüstlük Notu: </strong>
            EPİAŞ verisi ülke geneli, hava verisi seçilen şehre ({cityName}) aittir; bu nedenle eğitilen model yaklaşıktır.
          </div>
        </div>

        {/* Upload or Demo Load Area */}
        {!trainedModel && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label className="flex-1 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-4 text-center cursor-pointer transition-all bg-slate-50/50 hover:bg-blue-50/30">
                <UploadCloud className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                <span className="text-xs font-bold text-slate-800 block">
                  EPİAŞ CSV / Excel Dosyası Yükle
                </span>
                <span className="text-[10px] text-slate-400">
                  Gerçek zamanlı saatlik üretim verisi (.csv)
                </span>
                <input
                  type="file"
                  accept=".csv,.txt,.tsv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handleLoadDemoCsv}
                className="px-4 py-3 rounded-2xl bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-800 font-bold text-xs flex sm:flex-col items-center justify-center gap-1 cursor-pointer transition-all shrink-0"
              >
                <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                <span>Örnek EPİAŞ Dosyası Yükle (Demo)</span>
              </button>
            </div>

            {fileName && (
              <div className="p-2.5 rounded-xl bg-slate-100 text-xs text-slate-700 flex items-center justify-between">
                <span className="truncate font-mono">Yüklendi: {fileName} ({parsedRows.length} satır)</span>
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Hazır
                </span>
              </div>
            )}

            {/* Column Mapping Screen as strictly requested */}
            {headers.length > 0 && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900">
                    Sütun Eşleştirme (Sütun adlarını siz belirleyin)
                  </h4>
                  <span className="text-[10px] text-slate-500 font-mono">4 sütun gerekli</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {/* Date Time */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      1. Tarih-Saat Sütunu:
                    </label>
                    <select
                      value={colDateTime}
                      onChange={(e) => setColDateTime(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs font-mono"
                    >
                      <option value="">-- Sütun Seçiniz --</option>
                      {headers.map((h, i) => (
                        <option key={i} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Total Generation */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      2. Toplam Üretim (MWh) Sütunu:
                    </label>
                    <select
                      value={colTotal}
                      onChange={(e) => setColTotal(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs font-mono"
                    >
                      <option value="">-- Sütun Seçiniz --</option>
                      {headers.map((h, i) => (
                        <option key={i} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Wind */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      3. Rüzgâr Üretimi (MWh) Sütunu:
                    </label>
                    <select
                      value={colWind}
                      onChange={(e) => setColWind(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs font-mono"
                    >
                      <option value="">-- Sütun Seçiniz --</option>
                      {headers.map((h, i) => (
                        <option key={i} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Solar */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                      4. Güneş Üretimi (MWh) Sütunu:
                    </label>
                    <select
                      value={colSolar}
                      onChange={(e) => setColSolar(e.target.value)}
                      className="w-full p-2 rounded-xl border border-slate-300 bg-white text-xs font-mono"
                    >
                      <option value="">-- Sütun Seçiniz --</option>
                      {headers.map((h, i) => (
                        <option key={i} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleTrainModel}
                    disabled={isTraining}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {isTraining
                        ? 'Geçmiş Hava Verisi Çekiliyor ve Model Eğitiliyor...'
                        : 'Modeli İstemcide Eğit (%80 Eğitim / %20 Test)'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {trainingError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {trainingError}
              </div>
            )}
          </div>
        )}

        {/* Trained Model Performance Metrics Card */}
        {trainedModel && (
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-blue-700" />
                <h4 className="text-xs font-bold text-blue-950">
                  Model Başarıyla Eğitildi ({trainedModel.sourceFileName})
                </h4>
              </div>

              <button
                type="button"
                onClick={handleResetModel}
                className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1 font-medium hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Modeli Sıfırla (Formüle Dön)
              </button>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-white border border-blue-100">
                <span className="text-[10px] text-slate-500 block">Test MAE (Hata):</span>
                <strong className="text-blue-900 font-mono text-sm">
                  {trainedModel.metrics.mae} puan
                </strong>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-blue-100">
                <span className="text-[10px] text-slate-500 block">Belirleme Katsayısı:</span>
                <strong className="text-blue-900 font-mono text-sm">
                  R² = {trainedModel.metrics.r2}
                </strong>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-blue-100">
                <span className="text-[10px] text-slate-500 block">Eğitim Örneklemi:</span>
                <strong className="text-blue-900 font-mono text-sm">
                  {trainedModel.metrics.trainCount} saat
                </strong>
              </div>

              <div className="p-2.5 rounded-xl bg-white border border-blue-100">
                <span className="text-[10px] text-slate-500 block">Test Örneklemi:</span>
                <strong className="text-blue-900 font-mono text-sm">
                  {trainedModel.metrics.testCount} saat
                </strong>
              </div>
            </div>

            {/* Mini Actual vs Predicted Comparison */}
            <div>
              <span className="text-[11px] font-bold text-blue-900 block mb-1.5">
                Test Seti Örneği: Tahmin vs Gerçek EPİAŞ Payı:
              </span>
              <div className="max-h-36 overflow-y-auto rounded-xl border border-blue-200/80 bg-white">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold sticky top-0">
                    <tr>
                      <th className="py-1 px-2.5">Saat</th>
                      <th className="py-1 px-2.5">Gerçek EPİAŞ</th>
                      <th className="py-1 px-2.5">Model Tahmini</th>
                      <th className="py-1 px-2.5">Fark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {trainedModel.testPredictions.slice(0, 10).map((p, idx) => {
                      const diff = Math.round(Math.abs(p.predicted - p.actual) * 10) / 10;
                      return (
                        <tr key={idx} className="hover:bg-slate-50">
                          <td className="py-1 px-2.5">{String(p.hour).padStart(2, '0')}:00</td>
                          <td className="py-1 px-2.5 font-bold text-slate-800">%{p.actual}</td>
                          <td className="py-1 px-2.5 font-bold text-blue-700">%{p.predicted}</td>
                          <td className="py-1 px-2.5 text-slate-500">±{diff} puan</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Demoyu Sıfırla (BÖLÜM 3 b) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold text-xs">
              <Trash2 className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Demoyu Sıfırla</h3>
              <p className="text-[10px] text-slate-500">Puanları, siparişleri, rozetleri, seriyi ve test cevaplarını temizler</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowResetDialog(true)}
            className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Sıfırla</span>
          </button>
        </div>

        {resetSuccessMessage && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Tüm demo verileri (puanlar ve siparişler dahil) başarıyla sıfırlandı.</span>
          </div>
        )}

        {/* Onay İletişim Kutusu (Modal) */}
        {showResetDialog && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5 animate-in fade-in text-xs">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-rose-950 font-medium">
                Puanlar, mağaza siparişleri, rozetler, seri, kazanç ve anket cevapları silinecektir. Devam edilsin mi?
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1 border-t border-rose-200/60">
              <button
                type="button"
                onClick={() => setShowResetDialog(false)}
                className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleExecuteReset}
                className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Evet, Sıfırla
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Proje Kodlarını İndir (ZIP) */}
      <div className="bg-indigo-50/60 border border-indigo-200/80 rounded-3xl p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Proje Kodlarını İndir (.ZIP)</h3>
            <p className="text-[11px] text-slate-600">
              Tüm kaynak kodları (React, TS, Express, testler) Claude için tek tıkla indir
            </p>
          </div>
        </div>
        <a
          href="/api/download-zip"
          download="yesilsaat_project.zip"
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all"
        >
          <span>İndir (yesilsaat_project.zip)</span>
        </a>
      </div>

      {/* 3. Neler Gerçek, Neler Tahmin? (BÖLÜM 3 c & Yol Haritası) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
              <Table className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">Neler Gerçek, Neler Tahmin?</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {/* GERÇEK */}
          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white uppercase inline-block mb-1.5">
              GERÇEK
            </span>
            <ul className="text-emerald-950 text-[11px] space-y-0.5">
              <li>• Open-Meteo canlı hava verisi</li>
              <li>• En temiz saat hesabı</li>
              <li>• Emisyon farkı hesabı</li>
              <li>• Puan hesabı ve harcama mantığı (tarayıcıda çalışır)</li>
              <li>• Gemini açıklaması</li>
              <li>• Rozet ve seri</li>
              <li>• Kullanıcı testi formu</li>
            </ul>
          </div>

          {/* DEMO */}
          <div className="p-3 rounded-2xl bg-purple-50/70 border border-purple-200/80">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-600 text-white uppercase inline-block mb-1.5">
              DEMO
            </span>
            <ul className="text-purple-950 text-[11px] space-y-0.5">
              <li>• Ödül mağazası ürünleri</li>
              <li>• Örnek siparişler</li>
              <li>• Aile hesabı simülasyonu</li>
            </ul>
          </div>

          {/* TAHMİN */}
          <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200/80">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-600 text-white uppercase inline-block mb-1.5">
              TAHMİN
            </span>
            <ul className="text-blue-950 text-[11px] space-y-0.5">
              <li>• Yenilenebilir pay (hava verisinden formül, EPİAŞ verisiyle eğitilmedi)</li>
            </ul>
          </div>

          {/* VARSAYIM */}
          <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500 text-white uppercase inline-block mb-1.5">
              VARSAYIM
            </span>
            <ul className="text-amber-950 text-[11px] space-y-0.5">
              <li>• Emisyon yoğunluğu</li>
              <li>• Cihaz kWh değerleri</li>
              <li>• Günlük karşılıklar</li>
              <li>• Pilot büyüklük hesabı</li>
            </ul>
          </div>

          {/* HENÜZ YOK */}
          <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 sm:col-span-2">
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-500 text-white uppercase inline-block mb-1.5">
              HENÜZ YOK
            </span>
            <ul className="text-slate-700 text-[11px] space-y-0.5">
              <li>• Cihaz doğrulamalı puan, sponsor ödüller, gerçek sipariş ve teslimat</li>
              <li>• EPİAŞ verisiyle eğitilmiş ML modeli</li>
              <li>• Gerçek zamanlı push bildirim</li>
              <li>• Kullanıcı hesabı, aile hesabı</li>
              <li>• Native mobil uygulama, pilot</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
