import React from 'react';
import { Clock, Calendar, CheckCircle2 } from 'lucide-react';

interface TimeSettingsProps {
  windowStart: number; // 0..23
  windowEnd: number; // 1..24
  onChangeWindow: (start: number, end: number) => void;
  usualHour: number; // 0..23
  onChangeUsualHour: (hour: number) => void;
  duration: number;
}

const PRESET_WINDOWS = [
  { label: 'Tüm Gün (24 Saat)', start: 0, end: 24 },
  { label: 'Gündüz (08:00 – 20:00)', start: 8, end: 20 },
  { label: 'Akşam (18:00 – 24:00)', start: 18, end: 24 },
  { label: 'Sabah (06:00 – 14:00)', start: 6, end: 14 },
];

export const TimeSettings: React.FC<TimeSettingsProps> = ({
  windowStart,
  windowEnd,
  onChangeWindow,
  usualHour,
  onChangeUsualHour,
  duration,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Available Time Window */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-emerald-600" />
            Uygun Saat Aralığı
          </label>
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
            {String(windowStart).padStart(2, '0')}:00 – {String(windowEnd === 24 ? 24 : windowEnd).padStart(2, '0')}:00
          </span>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          Cihazı çalıştırabileceğiniz zaman dilimi (Grafikte çerçeve ile gösterilir)
        </p>

        {/* Quick Window Chips */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {PRESET_WINDOWS.map((preset) => {
            const isActive = windowStart === preset.start && windowEnd === preset.end;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeWindow(preset.start, preset.end)}
                className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Start / End Range Sliders */}
        <div className="space-y-2 pt-1 border-t border-slate-100 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Başlangıç: {String(windowStart).padStart(2, '0')}:00</span>
            <input
              type="range"
              min="0"
              max={Math.max(0, windowEnd - duration)}
              value={windowStart}
              onChange={(e) => onChangeWindow(parseInt(e.target.value, 10), windowEnd)}
              className="w-36 sm:w-44 accent-emerald-600 cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Bitiş: {String(windowEnd).padStart(2, '0')}:00</span>
            <input
              type="range"
              min={Math.min(24, windowStart + duration)}
              max="24"
              value={windowEnd}
              onChange={(e) => onChangeWindow(windowStart, parseInt(e.target.value, 10))}
              className="w-36 sm:w-44 accent-emerald-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Habitual Start Hour */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              Alışılmış Başlama Saati
            </label>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
              {String(usualHour).padStart(2, '0')}:00
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-3">
            Genellikle bu cihazı saat kaçta çalıştırıyorsunuz? (Tasarruf hesabı bu saate göre kıyaslanır)
          </p>

          <div className="flex items-center gap-2 mb-3">
            <select
              value={usualHour}
              onChange={(e) => onChangeUsualHour(parseInt(e.target.value, 10))}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono font-medium text-slate-800"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>
                  Saat {String(i).padStart(2, '0')}:00 ({i >= 8 && i <= 17 ? 'Gündüz' : i >= 18 && i <= 23 ? 'Akşam / Pik Saat' : 'Gece'})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-start gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            Türkiye'de elektrik tüketimi genellikle 18:00 – 22:00 arasında zirve yapar ve şebeke fosil yakıt ağırlıklı hale gelir.
          </span>
        </div>
      </div>
    </div>
  );
};
