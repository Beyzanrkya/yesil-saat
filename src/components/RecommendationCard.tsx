import React, { useState } from 'react';
import { Star, Leaf, TrendingDown, ArrowRight, ShieldAlert, Sparkles, Check, ChevronDown, ChevronUp, Sun, Clock } from 'lucide-react';
import { OptimizationResult, getEmissionEquivalents } from '../utils/calculator.ts';

interface RecommendationCardProps {
  optimization: OptimizationResult;
  applianceName: string;
  cityName: string;
  kwh: number;
  duration: number;
  onRecordAction?: (savedGrams: number) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  optimization,
  applianceName,
  cityName,
  kwh,
  duration,
  onRecordAction,
}) => {
  const {
    bestStartHour,
    bestEndHour,
    bestAvgShare,
    bestAvgEmissionFactor,
    bestTotalCO2Grams,
    usualStartHour,
    usualEndHour,
    usualAvgShare,
    usualAvgEmissionFactor,
    usualTotalCO2Grams,
    savedCO2Grams,
    savedPercent,
  } = optimization;

  const [showFormulaDetails, setShowFormulaDetails] = useState(false);
  const [justRecorded, setJustRecorded] = useState(false);

  const equivalents = getEmissionEquivalents(savedCO2Grams);
  const isAlreadyOptimal = bestStartHour === usualStartHour;

  const handleQuickAction = () => {
    if (onRecordAction) {
      onRecordAction(savedCO2Grams);
      setJustRecorded(true);
      setTimeout(() => setJustRecorded(false), 2500);
    }
  };

  return (
    <div className="bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden border border-emerald-500/20">
      {/* Decorative Glow Elements */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Badge & Context */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold tracking-tight">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>YARININ EN TEMİZ SAATİ</span>
        </div>

        <div className="text-[11px] text-emerald-200/90 font-medium bg-white/10 px-2.5 py-1 rounded-full border border-white/10 truncate max-w-[190px]">
          {cityName} • {applianceName}
        </div>
      </div>

      {/* Main Hero: Recommended Time Display */}
      <div className="bg-white/10 border border-white/15 rounded-2xl p-4 sm:p-5 backdrop-blur-md relative">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider text-emerald-300 font-extrabold flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300 shrink-0" />
            Önerilen Başlama Zamanı
          </span>
          <span className="text-[11px] font-semibold text-emerald-300/80 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-500/30">
            {duration} saatlik program
          </span>
        </div>

        {/* Big Clean Hours */}
        <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-white mt-1.5 flex items-center gap-2">
          <span>{String(bestStartHour).padStart(2, '0')}:00</span>
          <span className="text-emerald-400 font-light text-2xl sm:text-3xl">–</span>
          <span>{String(bestEndHour).padStart(2, '0')}:00</span>
        </div>

        {/* Renewable Share Visual Gauge */}
        <div className="mt-3.5 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 flex items-center gap-1">
              <Sun className="w-3.5 h-3.5 text-amber-300" />
              Yenilenebilir Payı:
            </span>
            <span className="text-emerald-300 font-mono font-black text-sm">
              %{Math.round(bestAvgShare)} Temiz Enerji
            </span>
          </div>

          <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden border border-white/10">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(5, bestAvgShare))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Comparison: Normal vs Yeşil Saat (Zero text wrap issues) */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {/* Habitual slot */}
        <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Alışılmış Saat
            </div>
            <div className="text-base font-extrabold font-mono text-slate-200 mt-0.5">
              {String(usualStartHour).padStart(2, '0')}:00
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-white/10 space-y-0.5 text-[11px]">
            <div className="text-slate-400">
              Pay: <span className="font-semibold text-slate-300 font-mono">%{Math.round(usualAvgShare)}</span>
            </div>
            <div className="text-rose-300/90 font-mono font-medium">
              {Math.round(usualTotalCO2Grams)} g CO2
            </div>
          </div>
        </div>

        {/* Recommended Green slot */}
        <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider">
              Yeşil Saat
            </div>
            <div className="text-base font-extrabold font-mono text-emerald-200 mt-0.5">
              {String(bestStartHour).padStart(2, '0')}:00
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-emerald-400/20 space-y-0.5 text-[11px]">
            <div className="text-emerald-300">
              Pay: <span className="font-semibold text-emerald-200 font-mono">%{Math.round(bestAvgShare)}</span>
            </div>
            <div className="text-emerald-300 font-mono font-bold">
              {Math.round(bestTotalCO2Grams)} g CO2
            </div>
          </div>
        </div>
      </div>

      {/* Savings Callout Banner */}
      <div className="mt-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600/30 to-teal-600/30 border border-emerald-400/40 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center shrink-0 shadow-xs">
            <TrendingDown className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="text-[11px] text-emerald-200 font-medium">
              {isAlreadyOptimal ? 'Harika Tercih!' : 'Önlenen Karbon Salımı'}
            </div>
            <div className="text-base sm:text-lg font-black font-mono text-white leading-tight">
              {isAlreadyOptimal ? (
                'Zaten en temiz saatte çalıştırıyorsunuz'
              ) : (
                <>
                  ~{Math.round(savedCO2Grams)} g CO2{' '}
                  <span className="text-xs font-semibold text-emerald-300">
                    (%{Math.round(savedPercent)} daha temiz)
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Quick action button inside card if callback provided */}
        {onRecordAction && (
          <button
            type="button"
            onClick={handleQuickAction}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0 shadow-md ${
              justRecorded
                ? 'bg-white text-emerald-900 ring-2 ring-emerald-300 scale-95'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>{justRecorded ? 'Kaydedildi!' : 'Yaptım!'}</span>
          </button>
        )}
      </div>

      {/* Collapsible Scientific & Formula Details (Uncluttered by default) */}
      <div className="mt-3 pt-2.5 border-t border-white/10">
        <button
          type="button"
          onClick={() => setShowFormulaDetails(!showFormulaDetails)}
          className="w-full flex items-center justify-between text-[11px] text-slate-400 hover:text-emerald-300 transition-colors cursor-pointer py-1"
        >
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Hesaplama Formülü ve Bilimsel Şeffaflık</span>
          </span>
          <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
            {showFormulaDetails ? 'Gizle' : 'Göster'}
            {showFormulaDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>
        </button>

        {showFormulaDetails && (
          <div className="mt-2 p-3 rounded-xl bg-black/40 border border-white/10 text-[11px] text-slate-300 space-y-1.5 animate-in fade-in duration-150 font-sans">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Emisyon Katsayısı:</span>
              <code className="text-emerald-300 font-mono text-[10px]">g CO2/kWh = 700 − 6 × pay</code>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Cihaz Tüketimi:</span>
              <span className="font-mono text-slate-200">{kwh} kWh ({duration} saat)</span>
            </div>
            <p className="text-[10px] text-slate-400 pt-1 border-t border-white/10 leading-snug">
              Dürüstlük Notu: Hava verisi Open-Meteo'dan seçilen şehir için canlıdır. Şebeke emisyon faktörü varsayımsal doğrusal modeldir.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
