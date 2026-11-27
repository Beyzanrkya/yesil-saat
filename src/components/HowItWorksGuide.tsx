import React, { useState } from 'react';
import { HelpCircle, ChevronUp, ChevronDown, CheckCircle2, Zap, Clock, Leaf, Sparkles, X } from 'lucide-react';

interface HowItWorksGuideProps {
  onOpenModal?: () => void;
}

export const HowItWorksGuide: React.FC<HowItWorksGuideProps> = ({ onOpenModal }) => {
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('yesilsaat_guide_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      localStorage.setItem('yesilsaat_guide_dismissed', 'true');
    } catch {}
  };

  const handleRestore = () => {
    setIsDismissed(false);
    try {
      localStorage.removeItem('yesilsaat_guide_dismissed');
    } catch {}
  };

  if (isDismissed) {
    return (
      <div className="flex items-center justify-between px-3 py-2 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl text-xs text-emerald-900">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">İlk kez mi kullanıyorsunuz?</span>
        </div>
        <button
          type="button"
          onClick={handleRestore}
          className="text-emerald-700 font-bold hover:underline cursor-pointer text-[11px] flex items-center gap-1"
        >
          3 Adımda Rehberi Göster →
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-white border border-emerald-200 rounded-3xl p-4 sm:p-5 shadow-xs relative">
      {/* Top Bar with Dismiss */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
            💡
          </div>
          <h2 className="text-sm font-extrabold text-slate-900 tracking-tight">
            Nasıl Kullanılır? (3 Kolay Adım)
          </h2>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors"
          title="Rehberi Gizle"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 3 Step Visual Cards */}
      <div className="grid grid-cols-3 gap-2">
        {/* Step 1 */}
        <div className="bg-white/90 border border-emerald-100 rounded-2xl p-2.5 flex flex-col items-center text-center shadow-2xs">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xs mb-1.5">
            1
          </div>
          <div className="text-[11px] font-bold text-slate-900 leading-tight">
            Cihazını Seç
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
            Çamaşır, bulaşık veya aracını tıkla
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-white/90 border border-emerald-100 rounded-2xl p-2.5 flex flex-col items-center text-center shadow-2xs">
          <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-black text-xs mb-1.5">
            2
          </div>
          <div className="text-[11px] font-bold text-slate-900 leading-tight">
            Yeşil Saati Gör
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
            Güneş & rüzgarın en bol saatini bul
          </div>
        </div>

        {/* Step 3 */}
        <div className="bg-white/90 border border-emerald-100 rounded-2xl p-2.5 flex flex-col items-center text-center shadow-2xs">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-black text-xs mb-1.5">
            3
          </div>
          <div className="text-[11px] font-bold text-slate-900 leading-tight">
            Karbonu Düşür
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
            O saatte çalıştırıp "Yaptım" de
          </div>
        </div>
      </div>

      {/* Micro-punchline */}
      <div className="mt-2.5 pt-2 border-t border-emerald-100/70 flex items-center justify-between text-[11px] text-emerald-800 font-medium">
        <span>⚡ Tüketimi azaltmaz, zamanını kaydırarak karbon salımını düşürür.</span>
        <button
          type="button"
          onClick={handleDismiss}
          className="text-emerald-700 font-bold hover:underline shrink-0 ml-2"
        >
          Anladım ✓
        </button>
      </div>
    </div>
  );
};
