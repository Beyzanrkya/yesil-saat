import React, { useState } from 'react';
import { Star, Sun, Wind, Cloud, Info, Zap, AlertCircle } from 'lucide-react';
import { HourlyForecastItem } from '../utils/calculator.ts';

interface HourlyChartProps {
  hourlyData: HourlyForecastItem[];
  windowStart: number;
  windowEnd: number;
  bestStartHour: number;
  duration: number;
  usualHour: number;
  cityName: string;
  tomorrowDateStr: string;
}

export const HourlyChart: React.FC<HourlyChartProps> = ({
  hourlyData,
  windowStart,
  windowEnd,
  bestStartHour,
  duration,
  usualHour,
  cityName,
  tomorrowDateStr,
}) => {
  const [hoveredHour, setHoveredHour] = useState<HourlyForecastItem | null>(null);

  if (!hourlyData || hourlyData.length === 0) {
    return null;
  }

  // Find highest share for visual reference line
  const maxShare = Math.max(...hourlyData.map((d) => d.renewableShare));

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              24 Saatlik Temiz Enerji Grafiği
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {cityName} • {tomorrowDateStr}
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-emerald-500" />
            <span className="text-slate-600 font-medium">En Temiz 8 Saat</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-amber-400" />
            <span className="text-slate-600 font-medium">Orta 8 Saat</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-rose-500" />
            <span className="text-slate-600 font-medium">En Kirli 8 Saat</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="relative pt-8 pb-3">
        {/* Run Duration Span Bracket / Tag */}
        <div className="hidden sm:block absolute -top-1 left-0 right-0 h-6 pointer-events-none">
          {hourlyData.map((item) => {
            const isRunStart = item.hour === bestStartHour;
            if (!isRunStart) return null;
            const leftPercent = (bestStartHour / 24) * 100;
            const widthPercent = (duration / 24) * 100;

            return (
              <div
                key="run-badge"
                style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                className="absolute top-0 flex flex-col items-center"
              >
                <div className="bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1 whitespace-nowrap -translate-y-2">
                  <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                  Önerilen Süre ({duration}s)
                </div>
              </div>
            );
          })}
        </div>

        {/* The 24-Bar Grid */}
        <div
          style={{ display: 'grid', gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
          className="relative gap-1 h-56 sm:h-64 items-end border-b border-slate-200"
        >
          {/* Subtle Background Guide Lines */}
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-between opacity-30 pb-2">
            <div className="border-b border-dashed border-slate-300 w-full flex justify-end pr-2 text-[9px] text-slate-500 font-mono">90%</div>
            <div className="border-b border-dashed border-slate-300 w-full flex justify-end pr-2 text-[9px] text-slate-500 font-mono">60%</div>
            <div className="border-b border-dashed border-slate-300 w-full flex justify-end pr-2 text-[9px] text-slate-500 font-mono">30%</div>
            <div className="w-full" />
          </div>

          {/* Render 24 Hours */}
          {hourlyData.map((item) => {
            const isInsideWindow = item.hour >= windowStart && item.hour < windowEnd;
            const isBestStart = item.hour === bestStartHour;
            const isInsideRun = item.hour >= bestStartHour && item.hour < bestStartHour + duration;
            const isUsual = item.hour === usualHour;

            // Bar colors based on tier
            let barBg = 'bg-slate-300';
            if (item.tier === 'green') barBg = 'bg-emerald-500 hover:bg-emerald-600';
            else if (item.tier === 'yellow') barBg = 'bg-amber-400 hover:bg-amber-500';
            else if (item.tier === 'red') barBg = 'bg-rose-500 hover:bg-rose-600';

            // Height scaled to 0-100%
            const heightPercent = Math.max(8, Math.min(100, item.renewableShare));

            return (
              <div
                key={item.hour}
                onMouseEnter={() => setHoveredHour(item)}
                onMouseLeave={() => setHoveredHour(null)}
                className={`relative flex flex-col items-center justify-end h-full group cursor-pointer transition-all ${
                  isInsideWindow
                    ? 'bg-emerald-50/40 rounded-t-lg'
                    : 'opacity-55 hover:opacity-100'
                }`}
              >
                {/* Framed Window Top Indicator */}
                {isInsideWindow && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500/40 rounded-t-sm" />
                )}

                {/* Star for Recommended Start Hour */}
                {isBestStart && (
                  <div className="absolute -top-6 z-20 flex flex-col items-center animate-bounce">
                    <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-900 shadow-md flex items-center justify-center">
                      <Star className="w-3.5 h-3.5 fill-slate-900 text-slate-900" />
                    </div>
                  </div>
                )}

                {/* Usual Hour Marker */}
                {isUsual && !isBestStart && (
                  <div className="absolute -top-5 z-10 flex flex-col items-center">
                    <span className="text-[9px] font-bold font-mono px-1 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300">
                      Alışık
                    </span>
                  </div>
                )}

                {/* Highlight band for active appliance duration */}
                {isInsideRun && (
                  <div className="absolute inset-x-0 bottom-0 top-0 border-2 border-emerald-600 border-dashed rounded-t-md pointer-events-none z-10" />
                )}

                {/* The Bar */}
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-md transition-all duration-300 relative shadow-xs ${barBg} ${
                    isBestStart ? 'ring-2 ring-emerald-700' : ''
                  }`}
                >
                  {/* Subtle inner gloss */}
                  <div className="absolute inset-x-0 top-0 h-1/3 bg-white/15 rounded-t-md" />
                </div>

                {/* Hour label below bar */}
                <div className="mt-2 text-[10px] font-mono text-center font-medium text-slate-500 group-hover:text-slate-900 group-hover:font-bold">
                  {item.hour % 3 === 0 ? String(item.hour).padStart(2, '0') : '·'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Window Frame Banner */}
      <div className="mt-3 flex flex-wrap items-center justify-between text-xs px-3 py-2 bg-slate-50 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">Çerçeveli Alan:</span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-mono font-bold text-[11px]">
            {String(windowStart).padStart(2, '0')}:00 – {String(windowEnd === 24 ? 24 : windowEnd).padStart(2, '0')}:00
          </span>
          <span className="text-slate-500 hidden sm:inline">(Seçtiğiniz uygun saat aralığı)</span>
        </div>

        <div className="flex items-center gap-2 mt-1 sm:mt-0">
          <div className="flex items-center gap-1 text-emerald-700 font-medium">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            <span>En Temiz Başlangıç:</span>
            <strong className="font-mono">{String(bestStartHour).padStart(2, '0')}:00</strong>
          </div>
        </div>
      </div>

      {/* Interactive Tooltip / Detail Card */}
      <div className="mt-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-200 transition-all">
        {hoveredHour ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 font-mono">
                  Saat {String(hoveredHour.hour).padStart(2, '0')}:00 – {String((hoveredHour.hour + 1) % 24).padStart(2, '0')}:00
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                    hoveredHour.tier === 'green'
                      ? 'bg-emerald-100 text-emerald-800'
                      : hoveredHour.tier === 'yellow'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {hoveredHour.tier === 'green' ? 'En Temiz 8 Saat' : hoveredHour.tier === 'yellow' ? 'Orta 8 Saat' : 'En Kirli 8 Saat'}
                </span>
                {hoveredHour.hour === bestStartHour && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    Önerilen Saat
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">Tahmini Yenilenebilir:</span>
                <span className="text-base font-extrabold text-emerald-700 font-mono">
                  %{hoveredHour.renewableShare}
                </span>
              </div>
            </div>

            {/* Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                  <Sun className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-slate-500 text-[11px]">Güneş Işınımı</div>
                  <div className="font-semibold text-slate-800 font-mono">
                    {hoveredHour.shortwaveRadiation} W/m²{' '}
                    <span className="text-emerald-700 text-[10px]">(+%{hoveredHour.solarShare})</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-sky-50 text-sky-600">
                  <Wind className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-slate-500 text-[11px]">Rüzgar Hızı (100m)</div>
                  <div className="font-semibold text-slate-800 font-mono">
                    {hoveredHour.windSpeed100m} km/h{' '}
                    <span className="text-emerald-700 text-[10px]">(+%{hoveredHour.windShare})</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-slate-500 text-[11px]">Sıcaklık & Bulut</div>
                  <div className="font-semibold text-slate-800 font-mono">
                    {hoveredHour.temperature}°C • %{hoveredHour.cloudCover}
                  </div>
                </div>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-slate-500 text-[11px]">Emisyon Katsayısı</div>
                  <div className="font-semibold text-slate-800 font-mono">
                    {hoveredHour.emissionFactor} g CO2/kWh
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between text-[11px] text-slate-500 py-0.5">
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Detaylar için saat çubuklarına dokunun.
            </span>
            <span className="text-[10px] font-mono text-slate-500 hidden md:inline">
              Formül: 8 + (Güneş/900×38) + (Rüzgar/40×35)
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
