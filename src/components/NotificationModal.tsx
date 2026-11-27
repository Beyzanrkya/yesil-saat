import React, { useState } from 'react';
import { Bell, Sparkles, X, Check, Smartphone, AlertTriangle } from 'lucide-react';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  cityName: string;
  tomorrowDateStr: string;
  bestStartHour: number;
  bestEndHour: number;
  bestShare: number;
  applianceName: string;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  cityName,
  tomorrowDateStr,
  bestStartHour,
  bestEndHour,
  bestShare,
  applianceName,
}) => {
  const [browserNoticeSent, setBrowserNoticeSent] = useState(false);

  if (!isOpen) return null;

  const handleSendBrowserNotification = async () => {
    if ('Notification' in window) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          new Notification('🌱 Yeşil Saat: Yarının En Temiz Saati', {
            body: `${cityName} için yarın saat ${String(bestStartHour).padStart(2, '0')}:00–${String(
              bestEndHour
            ).padStart(2, '0')}:00 arası yenilenebilir pay %${bestShare}. ${applianceName} cihazını bu saatte çalıştırman önerilir!`,
            icon: '/favicon.ico',
          });
          setBrowserNoticeSent(true);
          setTimeout(() => setBrowserNoticeSent(false), 3000);
        } else {
          alert('Tarayıcı bildirim izni verilmedi.');
        }
      } catch (err) {
        console.warn('Notification error:', err);
      }
    }
  };

  const recTimeStr = `${String(bestStartHour).padStart(2, '0')}:00 – ${String(bestEndHour).padStart(2, '0')}:00`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-150">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 rounded-xl bg-amber-500 text-white shadow-xs">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">
              Akşam 21:00 Bildirim Simülasyonu
            </div>
            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase tracking-wide">
              DEMO: gerçek zamanlı push bildirim altyapısı yok
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
          Kullanıcılar her akşam 21:00'de yarının hava durumuna göre otomatik olarak ertesi günün en temiz elektrik saatini telefon kilit ekranında görürler.
        </p>

        {/* Simulated Mobile Lockscreen Push Card */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-inner border border-slate-700/80 mb-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2 border-b border-slate-800 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center text-[8px] font-bold text-slate-950">
                🌱
              </span>
              <span className="font-semibold text-slate-200">Yeşil Saat</span>
              <span>•</span>
              <span>21:00</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-mono">Yarının Planı</span>
          </div>

          <div className="font-bold text-sm text-white mb-1">
            Yarın {cityName} İçin En Temiz Saat: {recTimeStr}
          </div>

          <p className="text-xs text-slate-300 leading-snug">
            Yenilenebilir enerji payı <strong className="text-emerald-400 font-mono">%{bestShare}</strong> seviyesine ulaşıyor. {applianceName} cihazınızı bu saatte çalıştırarak karbon salımınızı azaltabilirsiniz.
          </p>

          <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
            <span>Uygulamayı açmak için dokunun</span>
            <span className="text-emerald-400 font-medium">Yeşil Saat</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {'Notification' in window && (
            <button
              type="button"
              onClick={handleSendBrowserNotification}
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              {browserNoticeSent ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Tarayıcı Bildirimi Yollandı!</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-4 h-4" />
                  <span>Gerçek Tarayıcı Bildirimi Olarak Gönder</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-xs transition-all cursor-pointer"
          >
            Kapat
          </button>
        </div>

        <div className="mt-3 text-[10px] text-slate-500 flex items-start gap-1">
          <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0 mt-0.5" />
          <span>
            Arka plan cron/push bildirim sunucusu henüz devrede değildir. Bu ekran bildirim deneyimini kullanıcıya tanıtmak amacıyla simüle edilmiştir.
          </span>
        </div>
      </div>
    </div>
  );
};
