import React from 'react';
import { WashingMachine, Utensils, Wind, Car, Zap, Clock, Sliders } from 'lucide-react';
import { AppliancePreset, APPLIANCE_PRESETS } from '../utils/calculator.ts';

interface DeviceSelectorProps {
  selectedAppliance: AppliancePreset;
  onSelectAppliance: (preset: AppliancePreset) => void;
  customKwh: number;
  customDuration: number;
  onUpdateCustomParams: (kwh: number, duration: number) => void;
}

export const DeviceSelector: React.FC<DeviceSelectorProps> = ({
  selectedAppliance,
  onSelectAppliance,
  customKwh,
  customDuration,
  onUpdateCustomParams,
}) => {
  const [showCustomModal, setShowCustomModal] = React.useState(false);

  const getIcon = (id: string) => {
    switch (id) {
      case 'washing':
        return <WashingMachine className="w-5 h-5" />;
      case 'dishwasher':
        return <Utensils className="w-5 h-5" />;
      case 'dryer':
        return <Wind className="w-5 h-5" />;
      case 'ev':
        return <Car className="w-5 h-5" />;
      default:
        return <Zap className="w-5 h-5" />;
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-emerald-600" />
          Çalıştırılacak Cihaz
        </label>
        <button
          type="button"
          onClick={() => setShowCustomModal(!showCustomModal)}
          className="text-xs text-emerald-700 hover:text-emerald-800 font-medium flex items-center gap-1 hover:underline"
        >
          <Sliders className="w-3.5 h-3.5" />
          {showCustomModal ? 'Ayarları Kapat' : 'Tüketimi Özelleştir'}
        </button>
      </div>

      {/* 4 Core Appliance Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {APPLIANCE_PRESETS.map((preset) => {
          const isSelected = selectedAppliance.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onSelectAppliance(preset);
                onUpdateCustomParams(preset.kwh, preset.duration);
              }}
              className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                isSelected
                  ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`p-2 rounded-lg ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {getIcon(preset.id)}
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                  {preset.duration} sa
                </span>
              </div>

              <div>
                <div className={`text-sm font-semibold ${isSelected ? 'text-emerald-950' : 'text-slate-800'}`}>
                  {preset.name}
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                  <span className="font-mono font-medium">{preset.kwh} kWh</span>
                  <span>•</span>
                  <span>{preset.duration} saat</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Fine-Tuning Drawer / Section */}
      {showCustomModal && (
        <div className="mt-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-3 animate-in fade-in duration-150">
          <div className="font-medium text-slate-700 flex items-center justify-between">
            <span>Özel Tüketim & Süre Değerleri</span>
            <span className="text-[11px] text-slate-600">Model hesaplamasına anında yansır</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-slate-600 mb-1">
                <span>Elektrik Tüketimi:</span>
                <span className="font-mono font-bold text-slate-900">{customKwh} kWh</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="30"
                step="0.1"
                value={customKwh}
                onChange={(e) => onUpdateCustomParams(parseFloat(e.target.value), customDuration)}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-600 mt-0.5 font-mono">
                <span>0.2 kWh</span>
                <span>15 kWh</span>
                <span>30 kWh</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-600 mb-1">
                <span>Çalışma Süresi:</span>
                <span className="font-mono font-bold text-slate-900">{customDuration} Saat</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={customDuration}
                onChange={(e) => onUpdateCustomParams(customKwh, parseInt(e.target.value, 10))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-600 mt-0.5 font-mono">
                <span>1 Saat</span>
                <span>4 Saat</span>
                <span>8 Saat</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
