import React, { useState, useMemo } from 'react';
import {
  Calculator,
  Users,
  Percent,
  Shirt,
  UtensilsCrossed,
  TrendingUp,
  Calendar,
  RotateCcw,
} from 'lucide-react';
import {
  calculatePilotScale,
  DEFAULT_PILOT_PARAMS,
  PilotScaleParams,
} from '../utils/pilotCalculator.ts';

export const HypotheticalScaleCalculator: React.FC = () => {
  const [households, setHouseholds] = useState<number>(DEFAULT_PILOT_PARAMS.households);
  const [shiftRatePercent, setShiftRatePercent] = useState<number>(DEFAULT_PILOT_PARAMS.shiftRatePercent);
  const [weeklyWashing, setWeeklyWashing] = useState<number>(DEFAULT_PILOT_PARAMS.weeklyWashing);
  const [weeklyDishwasher, setWeeklyDishwasher] = useState<number>(DEFAULT_PILOT_PARAMS.weeklyDishwasher);
  const [shareIncreasePoints, setShareIncreasePoints] = useState<number>(
    DEFAULT_PILOT_PARAMS.shareIncreasePoints
  );
  const [durationWeeks, setDurationWeeks] = useState<number>(DEFAULT_PILOT_PARAMS.durationWeeks);

  const params: PilotScaleParams = useMemo(
    () => ({
      households,
      shiftRatePercent,
      weeklyWashing,
      weeklyDishwasher,
      shareIncreasePoints,
      durationWeeks,
    }),
    [households, shiftRatePercent, weeklyWashing, weeklyDishwasher, shareIncreasePoints, durationWeeks]
  );

  const result = useMemo(() => calculatePilotScale(params), [params]);

  const handleResetToDefaults = () => {
    setHouseholds(DEFAULT_PILOT_PARAMS.households);
    setShiftRatePercent(DEFAULT_PILOT_PARAMS.shiftRatePercent);
    setWeeklyWashing(DEFAULT_PILOT_PARAMS.weeklyWashing);
    setWeeklyDishwasher(DEFAULT_PILOT_PARAMS.weeklyDishwasher);
    setShareIncreasePoints(DEFAULT_PILOT_PARAMS.shareIncreasePoints);
    setDurationWeeks(DEFAULT_PILOT_PARAMS.durationWeeks);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold text-xs">
            <Calculator className="w-4 h-4" />
          </span>
          <h3 className="text-sm font-bold text-slate-900">Pilotta Ne Kazanırız?</h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 uppercase">
            VARSAYIM
          </span>
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="text-[11px] text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
            title="Sıfırla"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Hero Result Card: BÜYÜK PUNTOYLA SONUÇ & KALIN "VARSAYIMSAL HESAP, ÖLÇÜM DEĞİL" */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 text-white text-center shadow-md space-y-1.5">
        <div className="text-[11px] uppercase tracking-wider text-emerald-300 font-semibold">
          Toplam Tahmini Karbon Kazancı
        </div>

        <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-white">
          yaklaşık <span className="text-emerald-400">{result.totalGainKg.toLocaleString('tr-TR')} kg CO2</span>
        </div>

        <div className="text-xs font-semibold text-slate-300 font-mono">
          (≈ {result.totalGainTonsStr} ton CO2)
        </div>

        <div className="pt-1">
          <span className="inline-block px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-xs tracking-wide uppercase shadow-xs">
            VARSAYIMSAL HESAP, ÖLÇÜM DEĞİL
          </span>
        </div>
      </div>

      {/* 4 Mini Stat Chips */}
      <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[9px] text-slate-500 block">Kaydırılan</span>
          <strong className="font-mono text-slate-900 text-xs block mt-0.5">
            {result.weeklyShiftedKwhPerHouse} kWh
          </strong>
        </div>

        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[9px] text-slate-500 block">Fark</span>
          <strong className="font-mono text-slate-900 text-xs block mt-0.5">
            {result.emissionDiffPerKwh} g/kWh
          </strong>
        </div>

        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[9px] text-slate-500 block">Hane Başı</span>
          <strong className="font-mono text-emerald-700 text-xs block mt-0.5">
            {Math.round(result.householdWeeklyGainGrams)} g/hf
          </strong>
        </div>

        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[9px] text-slate-500 block">Süre</span>
          <strong className="font-mono text-slate-900 text-xs block mt-0.5">
            {durationWeeks} Hf
          </strong>
        </div>
      </div>

      {/* 6 Minimal Sliders */}
      <div className="space-y-2.5 bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
        {/* Hane Sayısı */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-700 font-medium">Hane Sayısı:</span>
            <strong className="text-teal-900 font-mono">{households} hane</strong>
          </div>
          <input
            type="range"
            min="10"
            max="1000"
            step="10"
            value={households}
            onChange={(e) => setHouseholds(parseInt(e.target.value, 10))}
            className="w-full accent-teal-600 h-1.5 cursor-pointer"
          />
        </div>

        {/* Kaydırma Oranı */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-700 font-medium">Kaydırma Oranı:</span>
            <strong className="text-teal-900 font-mono">%{shiftRatePercent}</strong>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            step="5"
            value={shiftRatePercent}
            onChange={(e) => setShiftRatePercent(parseInt(e.target.value, 10))}
            className="w-full accent-teal-600 h-1.5 cursor-pointer"
          />
        </div>

        {/* Çamaşır & Bulaşık */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 rounded-xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-700 font-medium">Çamaşır:</span>
              <strong className="font-mono text-indigo-900">{weeklyWashing} kez/hf</strong>
            </div>
            <input
              type="range"
              min="0"
              max="14"
              value={weeklyWashing}
              onChange={(e) => setWeeklyWashing(parseInt(e.target.value, 10))}
              className="w-full accent-indigo-600 h-1.5 cursor-pointer"
            />
          </div>

          <div className="p-2 rounded-xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-700 font-medium">Bulaşık:</span>
              <strong className="font-mono text-indigo-900">{weeklyDishwasher} kez/hf</strong>
            </div>
            <input
              type="range"
              min="0"
              max="14"
              value={weeklyDishwasher}
              onChange={(e) => setWeeklyDishwasher(parseInt(e.target.value, 10))}
              className="w-full accent-indigo-600 h-1.5 cursor-pointer"
            />
          </div>
        </div>

        {/* Pay Artışı & Süre */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 rounded-xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-700 font-medium">Pay Artışı:</span>
              <strong className="font-mono text-emerald-900">+{shareIncreasePoints} puan</strong>
            </div>
            <input
              type="range"
              min="5"
              max="60"
              step="5"
              value={shareIncreasePoints}
              onChange={(e) => setShareIncreasePoints(parseInt(e.target.value, 10))}
              className="w-full accent-emerald-600 h-1.5 cursor-pointer"
            />
          </div>

          <div className="p-2 rounded-xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-700 font-medium">Süre:</span>
              <strong className="font-mono text-teal-900">{durationWeeks} hafta</strong>
            </div>
            <input
              type="range"
              min="1"
              max="52"
              value={durationWeeks}
              onChange={(e) => setDurationWeeks(parseInt(e.target.value, 10))}
              className="w-full accent-teal-600 h-1.5 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
