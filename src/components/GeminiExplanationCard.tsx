import React from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';

interface GeminiExplanationCardProps {
  explanation: string | null;
  isLoading: boolean;
  onRefresh: () => void;
  source?: 'gemini' | 'fallback';
}

export const GeminiExplanationCard: React.FC<GeminiExplanationCardProps> = ({
  explanation,
  isLoading,
  onRefresh,
}) => {
  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-4 sm:p-5 shadow-xs relative overflow-hidden">
      <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-emerald-50">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <h3 className="text-sm font-bold text-slate-900">Akıllı Özet</h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            GERÇEK (Gemini)
          </span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          title="Yenile"
          className="p-1.5 rounded-xl text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-all disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-600' : ''}`} />
        </button>
      </div>

      <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100/70 text-xs text-slate-800 leading-relaxed font-medium">
        {isLoading ? (
          <div className="flex items-center gap-2 text-emerald-800 font-semibold text-xs py-1">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Özet hazırlanıyor...</span>
          </div>
        ) : (
          <p>{explanation || 'Temiz saat önerisi hesaplanıyor...'}</p>
        )}
      </div>
    </div>
  );
};
