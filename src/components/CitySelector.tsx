import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, ChevronDown, Check } from 'lucide-react';
import { TURKEY_PROVINCES, Province, normalizeTurkish } from '../data/provinces.ts';

interface CitySelectorProps {
  selectedProvince: Province | null;
  onSelectProvince: (province: Province) => void;
  isLoading: boolean;
}

const POPULAR_PROVINCE_IDS = [32, 34, 6, 35, 7, 16]; // 32: Isparta (Pilot), Istanbul, Ankara, Izmir, Antalya, Bursa

export const CitySelector: React.FC<CitySelectorProps> = ({
  selectedProvince,
  onSelectProvince,
  isLoading,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredProvinces = TURKEY_PROVINCES.filter((p) => {
    if (!searchTerm.trim()) return true;
    const query = normalizeTurkish(searchTerm);
    return (
      normalizeTurkish(p.name).includes(query) ||
      p.id.toString() === query ||
      normalizeTurkish(p.region).includes(query)
    );
  });

  const handleSelect = (province: Province) => {
    onSelectProvince(province);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-emerald-600" />
          Şehir Seçimi (81 İl)
        </span>
        <span className="text-xs text-slate-500 font-normal">
          {selectedProvince ? `Plaka: ${String(selectedProvince.id).padStart(2, '0')} • ${selectedProvince.region}` : 'Şehir seçiniz'}
        </span>
      </label>

      {/* Main Button / Input Trigger */}
      <div
        onClick={() => {
          setIsOpen(!isOpen);
          setTimeout(() => inputRef.current?.focus(), 50);
        }}
        className={`w-full min-h-[50px] px-4 py-2.5 bg-white border rounded-xl shadow-xs flex items-center justify-between cursor-pointer transition-all ${
          isOpen
            ? 'border-emerald-600 ring-2 ring-emerald-100 shadow-sm'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center text-xs border border-emerald-100">
            {selectedProvince ? String(selectedProvince.id).padStart(2, '0') : 'TR'}
          </div>
          <div>
            <div className="font-semibold text-slate-900 text-base">
              {selectedProvince ? selectedProvince.name : 'Bir şehir arayın veya seçin...'}
            </div>
            {selectedProvince && (
              <div className="text-xs text-slate-500">
                {selectedProvince.region} Bölgesi • Open-Meteo koordinatları ile bağlı
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isLoading && (
            <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          )}
          <ChevronDown
            className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'transform rotate-180 text-emerald-600' : ''
            }`}
          />
        </div>
      </div>

      {/* Quick Select Chips */}
      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
        <span className="text-xs text-slate-600 mr-1">Hızlı Seçim:</span>
        {TURKEY_PROVINCES.filter((p) => POPULAR_PROVINCE_IDS.includes(p.id)).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleSelect(p)}
            className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all ${
              selectedProvince?.id === p.id
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {p.id === 32 ? 'Isparta (Pilot)' : p.name}
          </button>
        ))}
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-h-[380px] flex flex-col animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Search bar inside dropdown */}
          <div className="p-3 border-b border-slate-100 bg-slate-50/70">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="İl adı veya plaka kodu yazın (örn: İzmir, 35)..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* List of provinces */}
          <div className="overflow-y-auto flex-1 divide-y divide-slate-50">
            {filteredProvinces.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                "{searchTerm}" ile eşleşen bir il bulunamadı.
              </div>
            ) : (
              filteredProvinces.map((province) => {
                const isSelected = selectedProvince?.id === province.id;
                return (
                  <button
                    key={province.id}
                    type="button"
                    onClick={() => handleSelect(province)}
                    className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors hover:bg-emerald-50/60 ${
                      isSelected ? 'bg-emerald-50 text-emerald-900 font-semibold' : 'text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 text-xs font-mono font-bold text-slate-600 text-right">
                        {String(province.id).padStart(2, '0')}
                      </span>
                      <div>
                        <div className="text-sm">{province.name}</div>
                        <div className="text-xs text-slate-600 font-normal">{province.region}</div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
