import React from 'react';
import { X, Sun, Wind, Clock, TrendingDown, CheckCircle, Sparkles, ShieldCheck } from 'lucide-react';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-sm sm:max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-bold text-base">
              💡
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight">Yeşil Saat Nasıl Çalışır?</h3>
              <p className="text-[11px] text-emerald-100 font-medium">Hızlı ve Pratik Rehber</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto text-slate-700 text-xs leading-relaxed">
          {/* Card 1 */}
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">1. Elektrik her saat aynı temizlikte değildir</div>
              <p className="text-slate-600 mt-1">
                Güneşin parladığı öğle saatlerinde ve rüzgarın estiği anlarda Türkiye elektrik şebekesinde yenilenebilir enerji payı zirveye çıkar. Akşam saatlerinde ise kömür ve doğal gaz santralleri devreye girer.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">2. Tüketimi azaltma, zamanını kaydır</div>
              <p className="text-slate-600 mt-1">
                Çamaşır veya bulaşık makinenizi akşam 20:00 yerine öğlen 13:00'te çalıştırırsanız aynı temizlik elde edilir, fakat <strong>%30-%60 daha az karbon salınımı</strong> gerçekleşir.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm">3. "Yaptım" de, etkinı takip et</div>
              <p className="text-slate-600 mt-1">
                Önerilen saatte cihazını çalıştırınca "Yaptım" düğmesine dokun. Önlediğin gram karbonları biriktir ve çevre rozetleri kazan!
              </p>
            </div>
          </div>

          {/* Academic Honesty Note */}
          <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Hava durumu Open-Meteo'dan canlı alınır, şebeke payı formül veya EPİAŞ modeliyle tahmin edilir.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer text-center"
          >
            Hemen Denemeye Başla →
          </button>
        </div>
      </div>
    </div>
  );
};
