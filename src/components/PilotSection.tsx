import React, { useState, useEffect } from 'react';
import {
  Users,
  MapPin,
  Calendar,
  CheckCircle,
  Download,
  Star,
  Send,
  BarChart3,
  TrendingDown,
  Sparkles,
} from 'lucide-react';
import { UserFeedbackSurvey, DemoOrder } from '../types/index.ts';
import { RewardStore } from './RewardStore.tsx';

const SURVEY_STORAGE_KEY = 'yesilsaat_pilot_surveys';
let memorySurveys: UserFeedbackSurvey[] = [];

interface PilotSectionProps {
  userPoints?: number;
  onSpendPoints?: (points: number, order: DemoOrder) => boolean;
  orders?: DemoOrder[];
  storageFallbackActive?: boolean;
}

export const PilotSection: React.FC<PilotSectionProps> = ({
  userPoints = 0,
  onSpendPoints = () => false,
  orders = [],
  storageFallbackActive: appStorageFallback = false,
}) => {
  // 4 Questions Form State
  const [comprehensionScore, setComprehensionScore] = useState<number>(5);
  const [wouldShift, setWouldShift] = useState<'evet' | 'belki' | 'hayir'>('evet');
  const [reasonText, setReasonText] = useState<string>('');
  const [knewBefore, setKnewBefore] = useState<'evet' | 'hayir'>('hayir');

  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [storageFallbackActive, setStorageFallbackActive] = useState<boolean>(false);

  // Stored Surveys List
  const [surveys, setSurveys] = useState<UserFeedbackSurvey[]>(() => {
    try {
      const data = localStorage.getItem(SURVEY_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return memorySurveys;
    }
  });

  useEffect(() => {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, testKey);
      localStorage.removeItem(testKey);
      setStorageFallbackActive(false);
    } catch {
      setStorageFallbackActive(true);
    }
  }, []);

  const handleSubmitSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    const newSurvey: UserFeedbackSurvey = {
      id: `test-${Date.now()}`,
      timestamp: new Date().toISOString(),
      comprehensionScore,
      wouldShift,
      reasonText: reasonText.trim(),
      knewBefore,
    };

    const updated = [newSurvey, ...surveys];
    setSurveys(updated);

    try {
      localStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(updated));
      setStorageFallbackActive(false);
    } catch (err) {
      memorySurveys = updated;
      setStorageFallbackActive(true);
    }

    setReasonText('');
    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 3000);
  };

  const handleDownloadCsv = () => {
    if (surveys.length === 0) return;

    const headers = [
      'Kimlik',
      'Tarih',
      '1) Onerilen Saati Anladin Mi (1-5)',
      '2) Camasiri Bu Saate Kaydirir Miydin (Evet/Belki/Hayir)',
      '3) Neden',
      '4) Temiz Saat Bilgisini Once Biliyor Muydun (Evet/Hayir)',
    ].join(';');

    const rows = surveys.map(
      (s) =>
        `"${s.id}";"${s.timestamp}";${s.comprehensionScore};"${s.wouldShift}";"${(s.reasonText || '').replace(
          /"/g,
          '""'
        )}";"${s.knewBefore === 'evet' ? 'Evet' : 'Hayır'}"`
    );

    const csvContent = '\uFEFF' + [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `yesilsaat_kullanici_testi_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalCount = surveys.length;
  const avgScore =
    totalCount > 0
      ? Math.round(
          (surveys.reduce((acc, cur) => acc + (cur.comprehensionScore || 0), 0) / totalCount) * 10
        ) / 10
      : 0;

  const countEvet = surveys.filter((s) => s.wouldShift === 'evet').length;
  const shiftPercent = totalCount > 0 ? Math.round((countEvet / totalCount) * 100) : 0;

  const countDidNotKnow = surveys.filter((s) => s.knewBefore === 'hayir').length;
  const didNotKnowPercent = totalCount > 0 ? Math.round((countDidNotKnow / totalCount) * 100) : 0;

  return (
    <div className="space-y-3.5">
      {/* 1. PİLOT PLANI KARTI (BÖLÜM 2 a) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
              <MapPin className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">Pilot Planı</h3>
          </div>
          <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 uppercase tracking-tight">
            PLAN: henüz uygulanmadı
          </span>
        </div>

        {/* 3 Parametre Özeti: Isparta • 100 Hane • 3 Ay */}
        <div className="grid grid-cols-3 gap-2 text-center mb-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50/70 border border-indigo-100/80">
            <span className="text-[10px] text-indigo-700 font-medium block">Şehir</span>
            <strong className="text-xs sm:text-sm font-bold text-slate-900 block mt-0.5">Isparta</strong>
          </div>
          <div className="p-2.5 rounded-2xl bg-indigo-50/70 border border-indigo-100/80">
            <span className="text-[10px] text-indigo-700 font-medium block">Örneklem</span>
            <strong className="text-xs sm:text-sm font-bold text-slate-900 block mt-0.5">100 Hane</strong>
          </div>
          <div className="p-2.5 rounded-2xl bg-indigo-50/70 border border-indigo-100/80">
            <span className="text-[10px] text-indigo-700 font-medium block">Süre</span>
            <strong className="text-xs sm:text-sm font-bold text-slate-900 block mt-0.5">3 Ay</strong>
          </div>
        </div>

        {/* Ölçülecek Göstergeler */}
        <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] gap-2 flex-wrap">
          <span className="font-bold text-slate-700">Ölçülecek:</span>
          <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 font-medium text-slate-800">
            1. Saate Kaydırma Oranı
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 font-medium text-slate-800">
            2. Önlenen Emisyon
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 font-medium text-slate-800">
            3. Anket Farkı
          </span>
        </div>
      </div>

      {/* ÖDÜL MAĞAZASI (DEMO) */}
      <RewardStore
        userPoints={userPoints}
        onSpendPoints={onSpendPoints}
        orders={orders}
        storageFallbackActive={storageFallbackActive || appStorageFallback}
      />

      {/* 2. HIZLI KULLANICI TESTİ (BÖLÜM 2 b) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs">
              ⚡
            </span>
            <h3 className="text-sm font-bold text-slate-900">Hızlı Kullanıcı Testi</h3>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
            GERÇEK
          </span>
        </div>

        {storageFallbackActive && (
          <div className="text-[10px] px-2.5 py-1 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 font-medium">
            Cevaplar oturum belleğinde tutuluyor (tarayıcı yerel deposuna ulaşılamadı).
          </div>
        )}

        <form onSubmit={handleSubmitSurvey} className="space-y-3 text-xs">
          {/* Soru 1 */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              (1) Önerilen saati anladın mı?
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starValue) => (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setComprehensionScore(starValue)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    comprehensionScore >= starValue
                      ? 'bg-amber-100 text-amber-500 scale-105 border border-amber-300'
                      : 'bg-slate-50 border border-slate-200 text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      comprehensionScore >= starValue ? 'fill-amber-500 text-amber-500' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-slate-700 ml-1.5 font-mono">
                {comprehensionScore} / 5
              </span>
            </div>
          </div>

          {/* Soru 2 */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              (2) Çamaşırı bu saate kaydırır mıydın?
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'evet', label: 'Evet' },
                  { id: 'belki', label: 'Belki' },
                  { id: 'hayir', label: 'Hayır' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWouldShift(opt.id)}
                  className={`py-2 rounded-xl font-bold transition-all cursor-pointer ${
                    wouldShift === opt.id
                      ? opt.id === 'evet'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : opt.id === 'belki'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Soru 3 */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              (3) Neden? <span className="text-slate-500 font-normal">(isteğe bağlı)</span>
            </label>
            <input
              type="text"
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder="Örn: Evde oluyorum / zamanlayıcı kurarım..."
              className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-emerald-500 text-slate-900"
            />
          </div>

          {/* Soru 4 */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              (4) Temiz saat bilgisini daha önce biliyor muydun?
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'evet', label: 'Evet' },
                  { id: 'hayir', label: 'Hayır' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setKnewBefore(opt.id)}
                  className={`py-2 rounded-xl font-bold transition-all cursor-pointer ${
                    knewBefore === opt.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gönder Düğmesi */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gönder</span>
            </button>

            {submitSuccess && (
              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1 animate-in fade-in">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                Kaydedildi!
              </span>
            )}
          </div>
        </form>
      </div>

      {/* 3. CANLI SONUÇ ÖZETİ (BÖLÜM 2 c) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
              <BarChart3 className="w-4 h-4" />
            </span>
            <h4 className="text-sm font-bold text-slate-900">Canlı Sonuçlar</h4>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              GERÇEK
            </span>
            {surveys.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] cursor-pointer"
              >
                <Download className="w-3 h-3 text-emerald-700" />
                <span>CSV İndir</span>
              </button>
            )}
          </div>
        </div>

        {totalCount === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 italic">
            Henüz veri yok
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-1.5 text-center">
            <div className="p-2 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[9px] text-slate-500 block">Cevap</span>
              <strong className="text-sm sm:text-base font-black text-slate-900 font-mono block mt-0.5">
                {totalCount}
              </strong>
            </div>

            <div className="p-2 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[9px] text-slate-500 block">Anlaşılırlık</span>
              <strong className="text-sm sm:text-base font-black text-amber-600 font-mono block mt-0.5">
                {avgScore} <span className="text-[10px] text-slate-400 font-normal">/ 5</span>
              </strong>
            </div>

            <div className="p-2 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[9px] text-slate-500 block">Kaydırırım</span>
              <strong className="text-sm sm:text-base font-black text-emerald-700 font-mono block mt-0.5">
                %{shiftPercent}
              </strong>
            </div>

            <div className="p-2 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[9px] text-slate-500 block">İlk Kez Duydu</span>
              <strong className="text-sm sm:text-base font-black text-indigo-700 font-mono block mt-0.5">
                %{didNotKnowPercent}
              </strong>
            </div>
          </div>
        )}

        <div className="text-[10px] text-slate-500 text-center pt-1 border-t border-slate-100">
          Bu cihazda toplanan cevaplar
        </div>
      </div>
    </div>
  );
};
