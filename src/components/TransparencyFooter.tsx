import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, CloudSun, Calculator, Database, ChevronDown, ChevronUp } from 'lucide-react';

export const TransparencyFooter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-xs">
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left cursor-pointer group"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                Neler Gerçek, Neler Tahmin?
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                Şeffaflık
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Formüller, veri kaynakları ve dürüstlük bildirimleri
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 group-hover:text-slate-800">
          <span>{isOpen ? 'Kapat' : 'İncele'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Collapsible Details */}
      {isOpen && (
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-in fade-in duration-150">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* GERÇEK */}
            <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <div className="flex items-center gap-1.5 text-emerald-900 font-bold text-[11px] uppercase tracking-wider mb-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                GERÇEK
              </div>
              <ul className="list-disc list-inside text-emerald-950 text-[11px] space-y-0.5 pl-0.5">
                <li>Open-Meteo canlı hava verisi</li>
                <li>En temiz saat hesabı</li>
                <li>Emisyon farkı hesabı</li>
                <li>Gemini açıklaması</li>
                <li>Rozet ve seri</li>
                <li>Kullanıcı testi formu</li>
              </ul>
            </div>

            {/* TAHMİN */}
            <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200">
              <div className="flex items-center gap-1.5 text-blue-900 font-bold text-[11px] uppercase tracking-wider mb-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                TAHMİN
              </div>
              <ul className="list-disc list-inside text-blue-950 text-[11px] space-y-0.5 pl-0.5">
                <li>Yenilenebilir pay (hava verisinden formül, EPİAŞ verisiyle eğitilmedi)</li>
              </ul>
            </div>

            {/* VARSAYIM */}
            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold text-[11px] uppercase tracking-wider mb-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                VARSAYIM
              </div>
              <ul className="list-disc list-inside text-amber-950 text-[11px] space-y-0.5 pl-0.5">
                <li>Emisyon yoğunluğu</li>
                <li>Cihaz kWh değerleri</li>
                <li>Günlük karşılıklar</li>
                <li>Pilot büyüklük hesabı</li>
              </ul>
            </div>

            {/* HENÜZ YOK */}
            <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200">
              <div className="flex items-center gap-1.5 text-slate-800 font-bold text-[11px] uppercase tracking-wider mb-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-500" />
                HENÜZ YOK
              </div>
              <ul className="list-disc list-inside text-slate-600 text-[11px] space-y-0.5 pl-0.5">
                <li>EPİAŞ verisiyle eğitilmiş ML modeli</li>
                <li>Gerçek zamanlı push bildirim</li>
                <li>Kullanıcı hesabı, aile hesabı</li>
                <li>Native mobil uygulama, pilot</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
