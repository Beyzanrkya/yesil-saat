import React from 'react';
import { WashingMachine, Utensils, Wind, Car, Sliders, Zap } from 'lucide-react';
import { AppliancePreset, APPLIANCE_PRESETS } from '../utils/calculator.ts';

interface QuickApplianceBarProps {
  selectedAppliance: AppliancePreset;
  onSelectAppliance: (preset: AppliancePreset) => void;
  onOpenCustomSettings?: () => void;
}

export const QuickApplianceBar: React.FC<QuickApplianceBarProps> = ({
  selectedAppliance,
  onSelectAppliance,
  onOpenCustomSettings,
}) => {
  const getIcon = (id: string, isSelected: boolean) => {
    const iconClass = `w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-600'}`;
    switch (id) {
      case 'washing':
        return <WashingMachine className={iconClass} />;
      case 'dishwasher':
        return <Utensils className={iconClass} />;
      case 'dryer':
        return <Wind className={iconClass} />;
      case 'ev':
        return <Car className={iconClass} />;
      default:
        return <Zap className={iconClass} />;
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-emerald-600" />
          Hangi Cihazı Çalıştıracaksın?
        </span>
        {onOpenCustomSettings && (
          <button
            type="button"
            onClick={onOpenCustomSettings}
            className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1 cursor-pointer hover:underline"
          >
            <Sliders className="w-3 h-3" />
            Özelleştir
          </button>
        )}
      </div>

      {/* 4 Large, Tap-Friendly Appliance Chips */}
      <div className="grid grid-cols-4 gap-2">
        {APPLIANCE_PRESETS.map((preset) => {
          const isSelected = selectedAppliance.id === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectAppliance(preset)}
              className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[64px] ${
                isSelected
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/25 scale-[1.02]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center mb-1 transition-colors ${
                  isSelected ? 'bg-white/20' : 'bg-slate-100'
                }`}
              >
                {getIcon(preset.id, isSelected)}
              </div>
              <div
                className={`text-[11px] font-bold leading-tight truncate w-full ${
                  isSelected ? 'text-white' : 'text-slate-800'
                }`}
              >
                {preset.name.replace(' Makinesi', '')}
              </div>
              <div
                className={`text-[9px] font-mono mt-0.5 ${
                  isSelected ? 'text-emerald-100' : 'text-slate-400'
                }`}
              >
                {preset.duration} sa • {preset.kwh} kWh
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
