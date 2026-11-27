import React, { useState } from 'react';
import {
  Car,
  Smartphone,
  Trees,
  CheckCircle,
  TrendingDown,
  Info,
  RotateCcw,
} from 'lucide-react';
import { OptimizationResult } from '../utils/calculator.ts';
import { getTodayGainEquivalents } from '../utils/pilotCalculator.ts';

interface ImpactViewerProps {
  optimization: OptimizationResult;
  applianceName: string;
  cityName: string;
  kwh: number;
  duration: number;
  sessionTotalGrams: number;
  completedActionsCount: number;
  onRecordAction: (savedGrams: number) => void;
  onResetSession: () => void;
}

export const ImpactViewer: React.FC<ImpactViewerProps> = ({
  optimization,
  applianceName,
  cityName,
  kwh,
  duration,
  sessionTotalGrams,
  completedActionsCount,
  onRecordAction,
  onResetSession,
}) => {
  const [justRecorded, setJustRecorded] = useState(false);

  const {
    bestStartHour,
    bestEndHour,
    bestAvgShare,
    bestTotalCO2Grams,
    usualStartHour,
    usualEndHour,
    usualAvgShare,
    usualTotalCO2Grams,
    savedCO2Grams,
  } = optimization;

  const roundedOptimizationSaved = Math.round(savedCO2Grams);
  const roundedUsualCO2 = Math.round(usualTotalCO2Grams);
  const roundedBestCO2 = Math.round(bestTotalCO2Grams);

  const sessionEq = getTodayGainEquivalents(sessionTotalGrams);

  const handleApplyClick = () => {
    onRecordAction(roundedOptimizationSaved);
    setJustRecorded(true);
    setTimeout(() => setJustRecorded(false), 2400);
  };

  return (
    <section className="space-y-3.5">
      {/* 1) BUGÜNKÜ KAZANCIN KARTI (BÖLÜM 1 a) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs">
              <TrendingDown className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">Bugünkü Kazancın</h3>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              GERÇEK EYLEM
            </span>
            {sessionTotalGrams > 0 && (
              <button
                type="button"
                onClick={onResetSession}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                title="Sıfırla"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Counter Display Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white shadow-sm flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-emerald-300 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Toplam Tasarruf</span>
              {completedActionsCount > 0 && (
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-white/20 text-emerald-200">
                  {completedActionsCount} kez
                </span>
              )}
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-0.5">
              {sessionTotalGrams > 0 ? (
                <span>
                  yaklaşık <strong className="text-emerald-400">{sessionTotalGrams} g CO2</strong>
                </span>
              ) : (
                <span className="text-slate-400">0 g CO2</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplyClick}
            className={`px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
              justRecorded
                ? 'bg-emerald-400 text-slate-950 scale-105'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            <CheckCircle className={`w-4 h-4 ${justRecorded ? 'animate-bounce' : ''}`} />
            <span>{justRecorded ? 'Kaydedildi!' : 'Şimdi Yaptım'}</span>
          </button>
        </div>

        {/* EQUIVALENTS */}
        <div className="pt-2">
          {sessionEq.isZero ? (
            <div className="py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600">
              <strong className="text-slate-800 block text-sm">Alışkanlığın zaten iyi</strong>
              Temiz saat kaydı yapıldığında karşılıklar burada görünür.
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span>Günlük Hayattan Karşılıklar:</span>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-900">
                  VARSAYIM
                </span>
              </div>

              <div
                className={`grid gap-2 ${
                  sessionEq.showCar ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {sessionEq.showCar && (
                  <div className="p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center">
                    <Car className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                    <span className="text-[10px] text-slate-600 block">Benzinli Araç</span>
                    <strong className="text-xs sm:text-sm font-black font-mono text-slate-900 block mt-0.5">
                      yaklaşık {sessionEq.carKm} km
                    </strong>
                  </div>
                )}

                <div className="p-2.5 rounded-2xl bg-teal-50/70 border border-teal-200 text-center">
                  <Smartphone className="w-4 h-4 text-teal-600 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-600 block">Telefon Şarjı</span>
                  <strong className="text-xs sm:text-sm font-black font-mono text-slate-900 block mt-0.5">
                    yaklaşık {sessionEq.phoneCharges} şarj
                  </strong>
                </div>

                <div className="p-2.5 rounded-2xl bg-lime-50/70 border border-lime-200 text-center">
                  <Trees className="w-4 h-4 text-lime-700 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-600 block">Ağaç Emilimi</span>
                  <strong className="text-xs sm:text-sm font-black font-mono text-slate-900 block mt-0.5">
                    yaklaşık {sessionEq.treeHours} saatlik
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cihaz Karşılaştırması */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-xs text-xs">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2.5">
          <span className="font-semibold text-slate-800">
            {cityName} • {applianceName} ({kwh} kWh)
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-900">
            TAHMİN
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block">Alışılmış ({String(usualStartHour).padStart(2, '0')}:00)</span>
            <div className="font-bold text-slate-800 mt-0.5">%{Math.round(usualAvgShare)} Pay</div>
            <div className="text-rose-700 font-mono font-bold">{roundedUsualCO2} g CO2</div>
          </div>

          <div className="p-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
            <span className="text-emerald-800 font-semibold block">Yeşil Saat ({String(bestStartHour).padStart(2, '0')}:00)</span>
            <div className="font-bold text-emerald-800 mt-0.5">%{Math.round(bestAvgShare)} Pay</div>
            <div className="text-emerald-700 font-mono font-bold">{roundedBestCO2} g CO2</div>
          </div>
        </div>

        <div className="mt-2.5 pt-2 border-t border-slate-100 text-center text-[11px]">
          {roundedOptimizationSaved > 0 ? (
            <span className="text-slate-800">
              Bu tek çalıştırmayı kaydırarak yaklaşık{' '}
              <strong className="text-emerald-700 font-mono font-bold bg-emerald-50 px-1 py-0.5 rounded border border-emerald-200">
                {roundedOptimizationSaved} g CO2
              </strong>{' '}
              önlersiniz.
            </span>
          ) : (
            <span className="text-slate-500">Saatler aynı temizliktedir.</span>
          )}
        </div>
      </div>

      {/* DÜRÜST ÇERÇEVE NOTU (BÖLÜM 1 c - Metin Birebir Aynı) */}
      <div className="p-3.5 rounded-3xl bg-amber-50/80 border border-amber-200/90 text-xs text-slate-800 flex items-start gap-2.5 shadow-xs">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <strong className="text-amber-950 font-bold text-[11px]">Dürüst Çerçeve</strong>
            <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-200 text-amber-900 uppercase">
              VARSAYIM
            </span>
          </div>
          <p className="leading-snug text-slate-800 text-[11px]">
            "Yeşil Saat tüketimi azaltmaz, tüketimin zamanını daha temiz saate kaydırır. Tek bir işin etkisi küçüktür, etki birikimle ve çok kişiyle anlam kazanır. Emisyon yoğunluğu (700 − 6 × pay) ve karşılıklar yaklaşık varsayımlardır."
          </p>
        </div>
      </div>
    </section>
  );
};
