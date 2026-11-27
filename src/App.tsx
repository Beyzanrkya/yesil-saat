import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Leaf,
  Bell,
  Sparkles,
  AlertCircle,
  RefreshCw,
  Sun,
  ShieldCheck,
  Calendar,
  Check,
  CheckCircle,
  Sliders,
  Smartphone,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Database,
  HelpCircle,
  Coins,
  Download,
} from 'lucide-react';
import { TURKEY_PROVINCES, Province } from './data/provinces.ts';
import {
  HourlyForecastItem,
  AppliancePreset,
  APPLIANCE_PRESETS,
  calculateRenewableShare,
  calculateEmissionFactor,
  classify24Hours,
  optimizeSchedule,
  OptimizationResult,
  getEmissionEquivalents,
} from './utils/calculator.ts';
import {
  TrainedModelResult,
  predictWithTrainedModel,
} from './utils/epiasRegression.ts';
import { AppTab, DemoOrder } from './types/index.ts';

// Components
import { CitySelector } from './components/CitySelector.tsx';
import { DeviceSelector } from './components/DeviceSelector.tsx';
import { TimeSettings } from './components/TimeSettings.tsx';
import { HourlyChart } from './components/HourlyChart.tsx';
import { RecommendationCard } from './components/RecommendationCard.tsx';
import { ImpactViewer } from './components/ImpactViewer.tsx';
import { GeminiExplanationCard } from './components/GeminiExplanationCard.tsx';
import { TransparencyFooter } from './components/TransparencyFooter.tsx';
import { NavigationBottomBar } from './components/NavigationBottomBar.tsx';
import { BadgesAndStreak } from './components/BadgesAndStreak.tsx';
import { NotificationModal } from './components/NotificationModal.tsx';
import { FamilyAccountDemo } from './components/FamilyAccountDemo.tsx';
import { HypotheticalScaleCalculator } from './components/HypotheticalScaleCalculator.tsx';
import { PilotSection } from './components/PilotSection.tsx';
import { PlanSection } from './components/PlanSection.tsx';
import { SettingsDataAndModel } from './components/SettingsDataAndModel.tsx';
import { HowItWorksGuide } from './components/HowItWorksGuide.tsx';
import { HowItWorksModal } from './components/HowItWorksModal.tsx';
import { QuickApplianceBar } from './components/QuickApplianceBar.tsx';
import { ProjectDownloadModal } from './components/ProjectDownloadModal.tsx';

interface RawWeatherHour {
  hour: number;
  time: string;
  temp: number;
  cloud: number;
  rad: number;
  wind: number;
}

export default function App() {
  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<AppTab>('today');

  // Province & Appliance State (Default city on startup: Isparta - pilot city)
  const ispartaDefault = useMemo(
    () => TURKEY_PROVINCES.find((p) => p.name === 'Isparta') || TURKEY_PROVINCES[31],
    []
  );
  const [selectedProvince, setSelectedProvince] = useState<Province>(() =>
    TURKEY_PROVINCES.find((p) => p.name === 'Isparta') || TURKEY_PROVINCES[31]
  );
  const [selectedAppliance, setSelectedAppliance] = useState<AppliancePreset>(APPLIANCE_PRESETS[0]);
  const [kwh, setKwh] = useState<number>(APPLIANCE_PRESETS[0].kwh);
  const [duration, setDuration] = useState<number>(APPLIANCE_PRESETS[0].duration);

  // Time Window & Habitual Start Hour for the Today quick view
  const [windowStart, setWindowStart] = useState<number>(8); // 08:00
  const [windowEnd, setWindowEnd] = useState<number>(22); // 22:00
  const [usualHour, setUsualHour] = useState<number>(20); // 20:00

  // Forecast & API State
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [rawHourlyWeather, setRawHourlyWeather] = useState<RawWeatherHour[]>([]);
  const [tomorrowDateStr, setTomorrowDateStr] = useState<string>('');

  // Trained EPİAŞ Model State
  const [trainedModel, setTrainedModel] = useState<TrainedModelResult | null>(() => {
    try {
      const saved = localStorage.getItem('yesilsaat_trained_model');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleModelTrained = (model: TrainedModelResult | null) => {
    setTrainedModel(model);
    try {
      if (model) {
        localStorage.setItem('yesilsaat_trained_model', JSON.stringify(model));
      } else {
        localStorage.removeItem('yesilsaat_trained_model');
      }
    } catch (err) {
      console.warn('Storage save failed:', err);
    }
  };

  // Notification Modal State
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState<boolean>(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState<boolean>(false);
  const [showAdvancedTuning, setShowAdvancedTuning] = useState<boolean>(false);

  // Gemini State
  const [geminiExplanation, setGeminiExplanation] = useState<string | null>(null);
  const [geminiLoading, setGeminiLoading] = useState<boolean>(false);

  // Session & Streak Storage
  const [sessionTotalGrams, setSessionTotalGrams] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('yesilsaat_session_co2');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const [completedActionsCount, setCompletedActionsCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('yesilsaat_session_actions');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const [streakDays, setStreakDays] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('yesilsaat_streak_days');
      return saved ? parseInt(saved, 10) : 1;
    } catch {
      return 1;
    }
  });

  // Points System (1 point per 10 g CO2 saved, minimum 1 point)
  const [userPoints, setUserPoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('yesilsaat_user_points');
      if (saved !== null) return parseInt(saved, 10);
      const co2 = localStorage.getItem('yesilsaat_session_co2');
      return co2 ? Math.max(10, Math.round(parseInt(co2, 10) / 10)) : 100;
    } catch {
      return 100;
    }
  });

  const [demoOrders, setDemoOrders] = useState<DemoOrder[]>(() => {
    try {
      const saved = localStorage.getItem('yesilsaat_demo_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [pointsToast, setPointsToast] = useState<{ show: boolean; points: number }>({
    show: false,
    points: 0,
  });

  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState<boolean>(false);

  // Action recording callback for "Yaptım" button
  const handleRecordAction = useCallback((savedGrams: number) => {
    const roundedSaved = Math.max(0, Math.round(savedGrams));

    // Update CO2 session grams
    setSessionTotalGrams((prev) => {
      const updated = prev + roundedSaved;
      try {
        localStorage.setItem('yesilsaat_session_co2', updated.toString());
      } catch {}
      return updated;
    });

    setCompletedActionsCount((prev) => {
      const updated = prev + 1;
      try {
        localStorage.setItem('yesilsaat_session_actions', updated.toString());
      } catch {}
      return updated;
    });

    // Award Points: 1 point per 10 g CO2, minimum 1 point, rounded
    const earnedPoints = Math.max(1, Math.round(roundedSaved / 10));
    setUserPoints((prev) => {
      const next = prev + earnedPoints;
      try {
        localStorage.setItem('yesilsaat_user_points', next.toString());
      } catch {}
      return next;
    });

    // Trigger "+X puan" toast animation
    setPointsToast({ show: true, points: earnedPoints });
    setTimeout(() => {
      setPointsToast((current) => ({ ...current, show: false }));
    }, 2800);

    // Update streak based on calendar date
    const todayStr = new Date().toISOString().split('T')[0];
    try {
      const lastDate = localStorage.getItem('yesilsaat_last_action_date');
      if (lastDate !== todayStr) {
        setStreakDays((prev) => {
          const next = prev + 1;
          localStorage.setItem('yesilsaat_streak_days', next.toString());
          return next;
        });
        localStorage.setItem('yesilsaat_last_action_date', todayStr);
      }
    } catch {}
  }, []);

  const handleSpendPoints = useCallback(
    (pointsToSpend: number, order: DemoOrder) => {
      if (userPoints < pointsToSpend) return false;

      setUserPoints((prev) => {
        const next = Math.max(0, prev - pointsToSpend);
        try {
          localStorage.setItem('yesilsaat_user_points', next.toString());
        } catch {}
        return next;
      });

      setDemoOrders((prev) => {
        const next = [order, ...prev];
        try {
          localStorage.setItem('yesilsaat_demo_orders', JSON.stringify(next));
        } catch {}
        return next;
      });

      return true;
    },
    [userPoints]
  );

  const handleResetSession = useCallback(() => {
    setSessionTotalGrams(0);
    setCompletedActionsCount(0);
    try {
      localStorage.removeItem('yesilsaat_session_co2');
      localStorage.removeItem('yesilsaat_session_actions');
    } catch {}
  }, []);

  const handleResetDemo = useCallback(() => {
    setSessionTotalGrams(0);
    setCompletedActionsCount(0);
    setStreakDays(1);
    setUserPoints(0);
    setDemoOrders([]);
    try {
      localStorage.removeItem('yesilsaat_badges');
      localStorage.removeItem('yesilsaat_streak_days');
      localStorage.removeItem('yesilsaat_session_co2');
      localStorage.removeItem('yesilsaat_session_actions');
      localStorage.removeItem('yesilsaat_pilot_surveys');
      localStorage.removeItem('yesilsaat_last_action_date');
      localStorage.removeItem('yesilsaat_user_points');
      localStorage.removeItem('yesilsaat_demo_orders');
    } catch {}
  }, []);

  // Fetch forecast function from Open-Meteo
  const fetchForecastForCity = useCallback(
    async (province: Province) => {
      setIsLoading(true);
      setFetchError(null);
      setGeminiExplanation(null);

      try {
        let lat = province.latitude;
        let lon = province.longitude;

        // Step 1: Exact coordinates from Geocoding API as requested
        try {
          const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            province.name
          )}&count=1&country_code=TR&language=tr`;
          const geoRes = await fetch(geoUrl);
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            if (geoData.results && geoData.results.length > 0) {
              lat = geoData.results[0].latitude;
              lon = geoData.results[0].longitude;
            }
          }
        } catch (geoErr) {
          console.warn('Geocoding fallback:', geoErr);
        }

        // Step 2: Open-Meteo Forecast API
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,cloud_cover,shortwave_radiation,wind_speed_100m&forecast_days=2&timezone=Europe%2FIstanbul`;
        const forecastRes = await fetch(forecastUrl);

        if (!forecastRes.ok) {
          throw new Error('Veri alınamadı');
        }

        const forecastJson = await forecastRes.json();
        const hourly = forecastJson.hourly;

        if (!hourly || !hourly.time || hourly.time.length < 48) {
          throw new Error('Veri alınamadı');
        }

        const sampleTime = hourly.time[24];
        try {
          const tDate = new Date(sampleTime);
          const formattedDate = tDate.toLocaleDateString('tr-TR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
          setTomorrowDateStr(`Yarın, ${formattedDate}`);
        } catch {
          setTomorrowDateStr('Yarın');
        }

        // Extract raw weather for tomorrow (hours 24..47)
        const rawHours: RawWeatherHour[] = [];
        for (let i = 24; i < 48; i++) {
          rawHours.push({
            hour: i - 24,
            time: hourly.time[i],
            temp: Math.round((hourly.temperature_2m?.[i] ?? 15) * 10) / 10,
            cloud: Math.round(hourly.cloud_cover?.[i] ?? 20),
            rad: Math.round(hourly.shortwave_radiation?.[i] ?? 0),
            wind: Math.round((hourly.wind_speed_100m?.[i] ?? 10) * 10) / 10,
          });
        }

        setRawHourlyWeather(rawHours);
      } catch (err: any) {
        console.error('Forecast fetch failed:', err);
        setRawHourlyWeather([]);
        setFetchError('Veri alınamadı');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Compute 24-hour items reactively using trained model if available, else formula
  const hourlyData: HourlyForecastItem[] = useMemo(() => {
    if (!rawHourlyWeather || rawHourlyWeather.length === 0) return [];

    const computed = rawHourlyWeather.map((w) => {
      let share = 0;
      let solarShare = 0;
      let windShare = 0;
      let baseShare = 8;

      if (trainedModel) {
        // Use Trained EPİAŞ Linear Regression Model
        share = predictWithTrainedModel(trainedModel, w.rad, w.wind, w.cloud, w.hour);
        solarShare = Math.round((w.rad / 900) * 38);
        windShare = Math.round((Math.min(w.wind, 40) / 40) * 35);
      } else {
        // Use Default Meteorological Heuristic Formula
        const formulaShare = calculateRenewableShare(w.rad, w.wind);
        share = formulaShare.total;
        solarShare = formulaShare.solar;
        windShare = formulaShare.wind;
        baseShare = formulaShare.base;
      }

      const emissionFactor = calculateEmissionFactor(share);

      return {
        time: w.time,
        hour: w.hour,
        temperature: w.temp,
        cloudCover: w.cloud,
        shortwaveRadiation: w.rad,
        windSpeed100m: w.wind,
        renewableShare: share,
        solarShare,
        windShare,
        baseShare,
        emissionFactor,
        tier: 'yellow' as const,
      };
    });

    return classify24Hours(computed);
  }, [rawHourlyWeather, trainedModel]);

  // Initialize with Isparta on mount (pilot city, plaka 32)
  useEffect(() => {
    const defaultCity = TURKEY_PROVINCES.find((p) => p.name === 'Isparta') || TURKEY_PROVINCES[31];
    setSelectedProvince(defaultCity);
    fetchForecastForCity(defaultCity);
  }, [fetchForecastForCity]);

  const handleCitySelect = (province: Province) => {
    setSelectedProvince(province);
    fetchForecastForCity(province);
  };

  // Optimization Result
  const optimization: OptimizationResult | null = useMemo(() => {
    if (!hourlyData || hourlyData.length === 0) return null;
    return optimizeSchedule(hourlyData, duration, kwh, windowStart, windowEnd, usualHour);
  }, [hourlyData, duration, kwh, windowStart, windowEnd, usualHour]);

  // Request Gemini Explanation
  const requestGeminiExplanation = useCallback(async () => {
    if (!optimization || !selectedProvince) return;

    setGeminiLoading(true);
    try {
      const equivalents = getEmissionEquivalents(optimization.savedCO2Grams);

      const response = await fetch('/api/gemini/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cityName: selectedProvince.name,
          applianceName: selectedAppliance.name,
          recommendedHour: optimization.bestStartHour,
          recommendedHourEnd: optimization.bestEndHour,
          recommendedShare: optimization.bestAvgShare,
          usualHour: optimization.usualStartHour,
          usualShare: optimization.usualAvgShare,
          savedCO2: optimization.savedCO2Grams,
          savedPercent: optimization.savedPercent,
          kwh,
          duration,
          carKm: equivalents.carKm,
          phoneCharges: equivalents.phoneCharges,
          treeHours: equivalents.treeHours,
          showCar: equivalents.showCar,
          modelType: trainedModel ? 'trained' : 'formula',
          modelMae: trainedModel ? trainedModel.metrics.mae : undefined,
        }),
      });

      if (response.ok) {
        const json = await response.json();
        setGeminiExplanation(json.explanation);
      } else {
        throw new Error('Gemini API isteği başarısız');
      }
    } catch (err) {
      console.warn('Gemini request fallback:', err);
      const recStr = `${String(optimization.bestStartHour).padStart(2, '0')}:00`;
      const usualStr = `${String(optimization.usualStartHour).padStart(2, '0')}:00`;
      const roundedSaved = Math.round(optimization.savedCO2Grams);
      const eq = getEmissionEquivalents(roundedSaved);
      let eqNote = '';
      if (eq.showCar && eq.carKm >= 1) {
        eqNote = ` (yaklaşık ${eq.carKm} km araç sürüşüne eşdeğer)`;
      } else if (eq.phoneCharges > 0) {
        eqNote = ` (yaklaşık ${eq.phoneCharges} telefon şarjına eşdeğer)`;
      }

      const modelNote = trainedModel
        ? `Bu değerlerin EPİAŞ verisiyle eğitilmiş model (MAE: ${trainedModel.metrics.mae} puan) tahmini olduğunu unutmayın.`
        : `Bu değerlerin kesin EPİAŞ verisi değil, formülle tahmin edilen bir model olduğunu unutmayın.`;

      const fallback =
        roundedSaved > 0
          ? `${selectedAppliance.name} cihazınızı ${selectedProvince.name} için alışılmış saat ${usualStr} yerine yenilenebilir payın %${optimization.bestAvgShare} olduğu ${recStr}'da çalıştırarak yaklaşık ${roundedSaved} g CO2 salımını${eqNote} önleyebilirsiniz. ${modelNote}`
          : `${selectedAppliance.name} cihazınızı ${selectedProvince.name} için yarının yenilenebilir enerji payı en yüksek (%${optimization.bestAvgShare}) olan ${recStr} saatinde çalıştırmanız önerilir. ${modelNote}`;
      setGeminiExplanation(fallback);
    } finally {
      setGeminiLoading(false);
    }
  }, [optimization, selectedProvince, selectedAppliance, kwh, duration, trainedModel]);

  // Re-request Gemini when parameters change
  useEffect(() => {
    if (optimization && selectedProvince) {
      requestGeminiExplanation();
    }
  }, [
    optimization?.bestStartHour,
    optimization?.usualStartHour,
    selectedAppliance.id,
    selectedProvince?.id,
    trainedModel?.metrics.mae,
  ]);

  return (
    <div className="min-h-screen bg-slate-900 flex justify-center items-stretch sm:py-6 sm:px-4 selection:bg-emerald-200 selection:text-emerald-900">
      {/* Mobile-First Centered Container */}
      <div className="w-full max-w-md sm:max-w-lg bg-slate-100 flex flex-col relative pb-20 shadow-2xl sm:rounded-3xl overflow-hidden border border-slate-300 sm:border-slate-700 min-h-screen">
        {/* Top Header */}
        <header className="w-full bg-white border-b border-slate-200/90 shadow-2xs z-30 shrink-0">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h1 className="font-extrabold text-lg tracking-tight text-slate-900">
                    Yeşil Saat
                  </h1>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-tight">
                    {trainedModel ? 'EPİAŞ Modeli' : 'Canlı Tahmin'}
                  </span>
                </div>
                {/* Strict instruction: display "mobil uyumlu web uygulaması" */}
                <p className="text-[10px] text-slate-500 font-medium">
                  mobil uyumlu web uygulaması
                </p>
              </div>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-1.5">
              {/* Reward Points Pill */}
              <button
                type="button"
                onClick={() => setActiveTab('pilot')}
                className="px-2 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all shadow-2xs"
                title="Ödül Mağazası Puanı (Ödül Mağazasına Git)"
              >
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                <span>{userPoints}p</span>
              </button>

              {/* Project Code Download (ZIP) Button */}
              <button
                type="button"
                onClick={() => setIsDownloadModalOpen(true)}
                className="px-2 py-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all shadow-2xs"
                title="Proje Kodlarını İndir (.ZIP)"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">ZIP</span>
              </button>

              {/* How It Works Button */}
              <button
                type="button"
                onClick={() => setIsHowItWorksOpen(true)}
                className="px-2 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-bold"
                title="Yeşil Saat Nasıl Çalışır?"
              >
                <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Rehber</span>
              </button>

              {/* Notification Simulation Trigger Button */}
              <button
                type="button"
                onClick={() => setIsNotificationModalOpen(true)}
                className="p-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/80 transition-all cursor-pointer relative"
                title="Akşam 21:00 Bildirim Simülasyonu"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full animate-ping" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full" />
              </button>
            </div>
          </div>

          {/* Model Status Sub-banner */}
          <div className="px-4 py-1.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1.5 text-slate-600 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
              <span className="font-medium truncate">
                {trainedModel
                  ? `TAHMİN: EPİAŞ verisiyle eğitilmiş model (MAE: ${trainedModel.metrics.mae} puan)`
                  : 'TAHMİN: formül (EPİAŞ verisiyle eğitilmedi)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="text-blue-700 font-semibold hover:underline shrink-0 ml-1"
            >
              Modeli Yönet →
            </button>
          </div>
        </header>

        {/* Floating Points Toast Animation */}
        {pointsToast.show && (
          <div className="absolute top-18 right-4 z-40 bg-emerald-600 text-white font-black text-xs px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 animate-bounce">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>+{pointsToast.points} Puan Kazandın!</span>
          </div>
        )}

        {/* Main Body Content based on Active Tab */}
        <main className="flex-1 p-4 space-y-4 overflow-y-auto">
          {/* TAB 1: BUGÜN (TODAY) */}
          {activeTab === 'today' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              {/* 3-Step Visual Guide (Dismissible & Glanceable) */}
              <HowItWorksGuide onOpenModal={() => setIsHowItWorksOpen(true)} />

              {/* City Selection Card */}
              <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-xs">
                <CitySelector
                  selectedProvince={selectedProvince}
                  onSelectProvince={handleCitySelect}
                  isLoading={isLoading}
                />

                <div className="mt-2.5 p-2 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-medium">{tomorrowDateStr || 'Yarın'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectedProvince && fetchForecastForCity(selectedProvince)}
                    disabled={isLoading}
                    className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 text-[11px] hover:underline cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                    Yenile
                  </button>
                </div>
              </div>

              {/* Error State: "Veri alınamadı" strictly requested */}
              {fetchError && (
                <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center shadow-xs">
                  <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-2">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-rose-900 mb-1">Veri alınamadı</h3>
                  <p className="text-xs text-rose-700 max-w-xs mx-auto mb-3">
                    Open-Meteo servisinden yarının saatlik tahmin verileri temin edilemedi. Sahte veriyle devam edilmemektedir.
                  </p>
                  <button
                    type="button"
                    onClick={() => selectedProvince && fetchForecastForCity(selectedProvince)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Tekrar Dene
                  </button>
                </div>
              )}

              {/* Loading Skeleton */}
              {isLoading && !fetchError && (
                <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-xs space-y-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto animate-spin">
                    <RefreshCw className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-slate-800">
                    {selectedProvince?.name} İçin Canlı Hava Tahmini Yükleniyor...
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Open-Meteo API'lerinden güneş radyasyonu ve rüzgâr hızı çekiliyor
                  </div>
                </div>
              )}

              {/* Results */}
              {!isLoading && !fetchError && optimization && hourlyData.length > 0 && selectedProvince && (
                <>
                  {/* Step 1: 1-Tap Quick Appliance Switcher */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-3.5 shadow-xs">
                    <QuickApplianceBar
                      selectedAppliance={selectedAppliance}
                      onSelectAppliance={(preset) => {
                        setSelectedAppliance(preset);
                        setKwh(preset.kwh);
                        setDuration(preset.duration);
                      }}
                      onOpenCustomSettings={() => setShowAdvancedTuning(!showAdvancedTuning)}
                    />
                  </div>

                  {/* Step 2: Hero Clean Hour Recommendation with Instant Action */}
                  <RecommendationCard
                    optimization={optimization}
                    applianceName={selectedAppliance.name}
                    cityName={selectedProvince.name}
                    kwh={kwh}
                    duration={duration}
                    onRecordAction={handleRecordAction}
                  />

                  {/* Gemini 2-sentence Explanation Card */}
                  <GeminiExplanationCard
                    explanation={geminiExplanation}
                    isLoading={geminiLoading}
                    onRefresh={requestGeminiExplanation}
                  />

                  {/* Optional Advanced Fine-Tuning Drawer */}
                  {showAdvancedTuning && (
                    <div className="bg-white border border-emerald-200 rounded-3xl p-4 shadow-xs space-y-4 animate-in fade-in duration-150">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <Sliders className="w-3.5 h-3.5 text-emerald-600" />
                          Gelişmiş Tüketim & Saat Ayarları
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAdvancedTuning(false)}
                          className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                        >
                          Kapat ✕
                        </button>
                      </div>

                      <DeviceSelector
                        selectedAppliance={selectedAppliance}
                        onSelectAppliance={(preset) => {
                          setSelectedAppliance(preset);
                          setKwh(preset.kwh);
                          setDuration(preset.duration);
                        }}
                        customKwh={kwh}
                        customDuration={duration}
                        onUpdateCustomParams={(newKwh, newDuration) => {
                          setKwh(newKwh);
                          setDuration(newDuration);
                        }}
                      />

                      <div className="pt-2 border-t border-slate-100">
                        <TimeSettings
                          windowStart={windowStart}
                          windowEnd={windowEnd}
                          onChangeWindow={(s, e) => {
                            setWindowStart(s);
                            setWindowEnd(e);
                          }}
                          usualHour={usualHour}
                          onChangeUsualHour={setUsualHour}
                          duration={duration}
                        />
                      </div>
                    </div>
                  )}

                  {/* 24-Hour Green-Yellow-Red Bar Chart */}
                  <HourlyChart
                    hourlyData={hourlyData}
                    windowStart={windowStart}
                    windowEnd={windowEnd}
                    bestStartHour={optimization.bestStartHour}
                    duration={duration}
                    usualHour={usualHour}
                    cityName={selectedProvince.name}
                    tomorrowDateStr={tomorrowDateStr}
                  />

                  {/* Badges & Streak (GERÇEK, yerel) */}
                  <BadgesAndStreak
                    completedTasksCount={completedActionsCount}
                    streakDays={streakDays}
                    isLocalStorageAvailable={true}
                  />
                </>
              )}

              {/* Bottom Disclaimers */}
              <TransparencyFooter />
            </div>
          )}

          {/* TAB 2: PLAN */}
          {activeTab === 'plan' && (
            <div className="animate-in fade-in duration-150">
              <PlanSection
                hourlyData={hourlyData}
                cityName={selectedProvince?.name || 'Şehir'}
                tomorrowDateStr={tomorrowDateStr}
                onRecordAction={handleRecordAction}
              />
            </div>
          )}

          {/* TAB 3: ETKİ (IMPACT) */}
          {activeTab === 'impact' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {optimization && selectedProvince && (
                <ImpactViewer
                  optimization={optimization}
                  applianceName={selectedAppliance.name}
                  cityName={selectedProvince.name}
                  kwh={kwh}
                  duration={duration}
                  sessionTotalGrams={sessionTotalGrams}
                  completedActionsCount={completedActionsCount}
                  onRecordAction={handleRecordAction}
                  onResetSession={handleResetSession}
                />
              )}

              {/* Hypothetical Scale Community Calculator */}
              <HypotheticalScaleCalculator />
            </div>
          )}

          {/* TAB 4: PİLOT */}
          {activeTab === 'pilot' && (
            <div className="animate-in fade-in duration-150">
              <PilotSection
                userPoints={userPoints}
                onSpendPoints={handleSpendPoints}
                orders={demoOrders}
              />
            </div>
          )}

          {/* TAB 5: AYARLAR (SETTINGS) */}
          {activeTab === 'settings' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <SettingsDataAndModel
                cityName={selectedProvince?.name || 'Isparta'}
                latitude={selectedProvince?.latitude || 37.7648}
                longitude={selectedProvince?.longitude || 30.5566}
                trainedModel={trainedModel}
                onModelTrained={handleModelTrained}
                onResetDemo={handleResetDemo}
              />

              {/* Simulated Family Accounts */}
              <FamilyAccountDemo userSessionCO2Grams={sessionTotalGrams} />
            </div>
          )}
        </main>

        {/* Bottom Navigation Bar */}
        <NavigationBottomBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {/* 21:00 Evening Notification Simulation Modal */}
        <NotificationModal
          isOpen={isNotificationModalOpen}
          onClose={() => setIsNotificationModalOpen(false)}
          cityName={selectedProvince?.name || 'Şehir'}
          tomorrowDateStr={tomorrowDateStr}
          bestStartHour={optimization?.bestStartHour ?? 12}
          bestEndHour={optimization?.bestEndHour ?? 14}
          bestShare={optimization?.bestAvgShare ?? 45}
          applianceName={selectedAppliance.name}
        />

        {/* 3-Step Interactive How It Works Modal */}
        <HowItWorksModal
          isOpen={isHowItWorksOpen}
          onClose={() => setIsHowItWorksOpen(false)}
        />

        {/* Project Code ZIP Download Modal */}
        <ProjectDownloadModal
          isOpen={isDownloadModalOpen}
          onClose={() => setIsDownloadModalOpen(false)}
        />
      </div>
    </div>
  );
}
