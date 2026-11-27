import React, { useState } from 'react';
import {
  CalendarClock,
  CheckCircle,
  Clock,
  Sparkles,
  AlertCircle,
  ChevronDown,
  RotateCcw,
  Zap,
  Check,
  Calendar,
  ThumbsUp,
  XCircle,
  Sliders,
} from 'lucide-react';
import {
  APPLIANCE_PRESETS,
  AppliancePreset,
  HourlyForecastItem,
  optimizeSchedule,
  OptimizationResult,
  getEmissionEquivalents,
} from '../utils/calculator.ts';
import { DeviceSchedulePlan } from '../types/index.ts';

interface PlanSectionProps {
  hourlyData: HourlyForecastItem[];
  cityName: string;
  tomorrowDateStr: string;
  onRecordAction: (savedGrams: number) => void;
}

export const PlanSection: React.FC<PlanSectionProps> = ({
  hourlyData,
  cityName,
  tomorrowDateStr,
  onRecordAction,
}) => {
  // Plan states for each of the 4 appliances
  const [plans, setPlans] = useState<Record<string, DeviceSchedulePlan>>({
    washing: {
      deviceId: 'washing',
      windowStart: 8,
      windowEnd: 22,
      usualHour: 20,
      status: 'pending',
    },
    dishwasher: {
      deviceId: 'dishwasher',
      windowStart: 9,
      windowEnd: 23,
      usualHour: 21,
      status: 'pending',
    },
    dryer: {
      deviceId: 'dryer',
      windowStart: 10,
      windowEnd: 20,
      usualHour: 19,
      status: 'pending',
    },
    ev: {
      deviceId: 'ev',
      windowStart: 0,
      windowEnd: 24,
      usualHour: 19,
      status: 'pending',
    },
  });

  // Expanded editor for adjusting windows
  const [expandedEditorId, setExpandedEditorId] = useState<string | null>(null);
  // Alternative hour selector modal/drawer
  const [selectingAltForId, setSelectingAltForId] = useState<string | null>(null);

  const handleUpdatePlan = (
    deviceId: string,
    updates: Partial<DeviceSchedulePlan>
  ) => {
    setPlans((prev) => ({
      ...prev,
      [deviceId]: {
        ...prev[deviceId],
        ...updates,
      },
    }));
  };

  const handleAccept = (deviceId: string, bestStartHour: number) => {
    handleUpdatePlan(deviceId, {
      status: 'accepted',
      chosenStartHour: bestStartHour,
    });
  };

  const handlePostpone = (deviceId: string) => {
    handleUpdatePlan(deviceId, {
      status: 'postponed',
    });
  };

  const handleComplete = (deviceId: string, savedGrams: number) => {
    handleUpdatePlan(deviceId, {
      status: 'completed',
    });
    onRecordAction(savedGrams);
  };

  if (!hourlyData || hourlyData.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-6 text-center text-slate-500 text-xs">
        Hava durumu verisi bekleniyor...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Plan Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <CalendarClock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Cihaz Planı
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  GERÇEK
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {cityName} • {tomorrowDateStr || 'Yarın'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Appliances List */}
      <div className="space-y-3.5">
        {APPLIANCE_PRESETS.map((appliance) => {
          const plan = plans[appliance.id] || {
            deviceId: appliance.id,
            windowStart: 8,
            windowEnd: 22,
            usualHour: 20,
            status: 'pending',
          };

          const optimization: OptimizationResult = optimizeSchedule(
            hourlyData,
            appliance.duration,
            appliance.kwh,
            plan.windowStart,
            plan.windowEnd,
            plan.usualHour
          );

          const effectiveStartHour =
            plan.chosenStartHour !== undefined ? plan.chosenStartHour : optimization.bestStartHour;
          const effectiveEndHour = (effectiveStartHour + appliance.duration) % 24;

          // Find current share for chosen hour
          const chosenHourData = hourlyData[effectiveStartHour];
          const chosenShare = chosenHourData ? chosenHourData.renewableShare : optimization.bestAvgShare;

          const isExpanded = expandedEditorId === appliance.id;
          const isAltSelectorOpen = selectingAltForId === appliance.id;

          return (
            <div
              key={appliance.id}
              className={`bg-white border rounded-3xl p-4 sm:p-5 transition-all shadow-xs ${
                plan.status === 'completed'
                  ? 'border-emerald-300 bg-emerald-50/20'
                  : plan.status === 'accepted'
                  ? 'border-teal-300 bg-teal-50/20'
                  : plan.status === 'postponed'
                  ? 'border-slate-300 bg-slate-50/50 opacity-80'
                  : 'border-slate-200'
              }`}
            >
              {/* Device Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-xl shrink-0">
                    {appliance.id === 'washing'
                      ? '🧺'
                      : appliance.id === 'dishwasher'
                      ? '🍽️'
                      : appliance.id === 'dryer'
                      ? '💨'
                      : '⚡'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900">{appliance.name}</h4>
                      {/* Status Tag */}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          plan.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : plan.status === 'accepted'
                            ? 'bg-teal-100 text-teal-800'
                            : plan.status === 'postponed'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {plan.status === 'completed'
                          ? 'Tamamlandı'
                          : plan.status === 'accepted'
                          ? 'Kabul Edildi'
                          : plan.status === 'postponed'
                          ? 'Ertelendi'
                          : 'Öneri Bekliyor'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {appliance.kwh} kWh • {appliance.duration} saat döngü
                    </div>
                  </div>
                </div>

                {/* Edit Button */}
                <button
                  type="button"
                  onClick={() => setExpandedEditorId(isExpanded ? null : appliance.id)}
                  className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all cursor-pointer"
                  title="Aralık ve alışılmış saati düzenle"
                >
                  <Sliders className="w-4 h-4" />
                </button>
              </div>

              {/* Recommendation Summary Card */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 mb-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 font-medium block">
                    Önerilen En Temiz Saat:
                  </span>
                  <div className="text-base font-extrabold text-emerald-800 font-mono">
                    {String(effectiveStartHour).padStart(2, '0')}:00 –{' '}
                    {String(effectiveEndHour).padStart(2, '0')}:00
                  </div>
                  <div className="text-[10px] text-slate-600 mt-0.5">
                    Yenilenebilir Payı: <strong className="text-emerald-700">%{Math.round(chosenShare)}</strong>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-medium block">
                    Alışılmış Saate Göre:
                  </span>
                  <div className="text-xs font-bold text-slate-700 font-mono">
                    {String(plan.usualHour).padStart(2, '0')}:00
                  </div>
                  <div className="text-[11px] font-bold text-emerald-700 font-mono mt-0.5">
                    {optimization.savedCO2Grams > 0
                      ? `-${Math.round(optimization.savedCO2Grams)} g CO2`
                      : '0 g'}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Accept / Postpone / Pick Other Green Hour / Done */}
              <div className="space-y-2">
                {plan.status !== 'completed' && (
                  <div className="grid grid-cols-3 gap-2">
                    {/* Kabul Et */}
                    <button
                      type="button"
                      onClick={() => handleAccept(appliance.id, optimization.bestStartHour)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer min-h-[44px] ${
                        plan.status === 'accepted'
                          ? 'bg-teal-700 text-white shadow-xs'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{plan.status === 'accepted' ? 'Onaylandı' : 'Kabul Et'}</span>
                    </button>

                    {/* Ertele */}
                    <button
                      type="button"
                      onClick={() => handlePostpone(appliance.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer min-h-[44px] ${
                        plan.status === 'postponed'
                          ? 'bg-slate-700 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Ertele</span>
                    </button>

                    {/* Başka Yeşil Saat Seç */}
                    <button
                      type="button"
                      onClick={() =>
                        setSelectingAltForId(isAltSelectorOpen ? null : appliance.id)
                      }
                      className="py-2 px-2 rounded-xl text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 flex items-center justify-center gap-1 transition-all cursor-pointer min-h-[44px]"
                    >
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Farklı Saat</span>
                    </button>
                  </div>
                )}

                {/* Yaptım Button (If accepted or chosen) */}
                {plan.status === 'accepted' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleComplete(appliance.id, Math.round(optimization.savedCO2Grams))
                    }
                    className="w-full py-2.5 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-600/20 min-h-[48px]"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Yaptım! (Kazancı Birikime Ekle)</span>
                  </button>
                )}

                {plan.status === 'completed' && (
                  <div className="p-2.5 rounded-xl bg-emerald-100/70 border border-emerald-200 text-center text-xs font-bold text-emerald-900 flex items-center justify-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-700" />
                    <span>Başarıyla Tamamlandı! Rozet ve birikim sayacına eklendi.</span>
                  </div>
                )}
              </div>

              {/* Alternative Hours Selector Dropdown */}
              {isAltSelectorOpen && (
                <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 animate-in fade-in">
                  <div className="text-[11px] font-bold text-slate-800 mb-2">
                    {plan.windowStart}:00 – {plan.windowEnd}:00 Aralığındaki Diğer Saatler:
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-40 overflow-y-auto">
                    {hourlyData
                      .filter(
                        (h) =>
                          h.hour >= plan.windowStart &&
                          h.hour + appliance.duration <= plan.windowEnd
                      )
                      .map((h) => (
                        <button
                          key={h.hour}
                          type="button"
                          onClick={() => {
                            handleAccept(appliance.id, h.hour);
                            setSelectingAltForId(null);
                          }}
                          className={`p-1.5 rounded-xl text-center text-xs border transition-all cursor-pointer ${
                            effectiveStartHour === h.hour
                              ? 'bg-emerald-600 text-white border-emerald-700 font-bold'
                              : h.tier === 'green'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <div className="font-mono text-[11px]">
                            {String(h.hour).padStart(2, '0')}:00
                          </div>
                          <div className="text-[9px] font-bold text-emerald-700">
                            %{Math.round(h.renewableShare)}
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Expanded Time Window Editor */}
              {isExpanded && (
                <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-3 animate-in fade-in">
                  <div className="text-xs font-bold text-slate-800">
                    Cihaz Tercihleri ve Saat Kısıtları:
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[11px] text-slate-600 block mb-1">
                        Uygun Başlangıç:
                      </label>
                      <select
                        value={plan.windowStart}
                        onChange={(e) =>
                          handleUpdatePlan(appliance.id, {
                            windowStart: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full p-2 rounded-xl border border-slate-200 bg-white font-mono text-xs cursor-pointer"
                      >
                        {[...Array(24)].map((_, i) => (
                          <option key={i} value={i}>
                            {String(i).padStart(2, '0')}:00
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-600 block mb-1">
                        Uygun Bitiş:
                      </label>
                      <select
                        value={plan.windowEnd}
                        onChange={(e) =>
                          handleUpdatePlan(appliance.id, {
                            windowEnd: parseInt(e.target.value, 10),
                          })
                        }
                        className="w-full p-2 rounded-xl border border-slate-200 bg-white font-mono text-xs cursor-pointer"
                      >
                        {[...Array(24)].map((_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {String(i + 1).padStart(2, '0')}:00
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-600 block mb-1">
                      Alışılmış (Varsayılan) Çalıştırma Saati:
                    </label>
                    <select
                      value={plan.usualHour}
                      onChange={(e) =>
                        handleUpdatePlan(appliance.id, {
                          usualHour: parseInt(e.target.value, 10),
                        })
                      }
                      className="w-full p-2 rounded-xl border border-slate-200 bg-white font-mono text-xs cursor-pointer"
                    >
                      {[...Array(24)].map((_, i) => (
                        <option key={i} value={i}>
                          {String(i).padStart(2, '0')}:00
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
