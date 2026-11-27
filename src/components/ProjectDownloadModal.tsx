import React, { useState } from 'react';
import {
  Download,
  X,
  FileArchive,
  CheckCircle,
  Copy,
  ExternalLink,
  FolderGit2,
  Sparkles,
  Info,
  Check,
  FileCode,
} from 'lucide-react';

interface ProjectDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectDownloadModal: React.FC<ProjectDownloadModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  if (!isOpen) return null;

  const handleDownload = () => {
    setDownloadStarted(true);
    // Trigger download of zip file from /api/download-zip (or public/yesilsaat_project.zip)
    const link = document.createElement('a');
    link.href = '/api/download-zip';
    link.setAttribute('download', 'yesilsaat_project.zip');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setDownloadStarted(false);
    }, 4000);
  };

  const claudePromptTemplate = `Bu, Türkiye illeri için Open-Meteo canlı hava tahminleriyle yenilenebilir enerji payını ve cihaz çalıştırma saatini optimize eden "Yeşil Saat" projesidir (React + TypeScript + Tailwind CSS + Express).

Önemli dosyalar:
- src/App.tsx: Ana uygulama, saatlik çizelge, öneri akışı, puan ve mağaza entegrasyonu
- src/components/RewardStore.tsx: Ödül Mağazası (Demo prototip, puan harcama)
- src/components/PilotSection.tsx: Pilot planı (Isparta 100 hane) & Hızlı kullanıcı testi
- src/components/HypotheticalScaleCalculator.tsx: Pilot büyüklük hesaplayıcı (varsayımsal 593 kg CO2)
- src/utils/calculator.ts: Yenilenebilir pay formülü (3..90), emisyon yoğunluğu (700 - 6*pay)
- src/utils/pilotCalculator.ts: Karşılıklar (araç, telefon, ağaç)
- server.ts: Express API ve Gemini sunucu taraflı entegrasyonu

Lütfen şu geliştirmeyi yap: [İsteğinizi buraya yazın]`;

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(claudePromptTemplate);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
              <FileArchive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Proje Kodlarını İndir (.ZIP)</h3>
              <p className="text-xs text-slate-500">Claude veya yerel çalışma ortamı için hazır paket</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1-Click Download Button */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-emerald-50 border border-indigo-100/80 text-center space-y-3">
          <div className="text-xs text-slate-700 font-medium leading-relaxed">
            Tüm kaynak kodlar (React, TypeScript, CSS, Testler ve Express sunucu dosyaları) <strong>node_modules</strong> ve gereksiz dosyalar hariç tutularak yaklaşık <strong>100 KB</strong> boyutunda temiz bir ZIP olarak hazırlanmıştır.
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer transition-all active:scale-[0.99]"
          >
            {downloadStarted ? (
              <>
                <CheckCircle className="w-4 h-4 text-emerald-300" />
                <span>İndirme Başlatıldı! (yesilsaat_project.zip)</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Tek Tıkla ZIP Olarak İndir (yesilsaat_project.zip)</span>
              </>
            )}
          </button>
        </div>

        {/* Claude aktarım ipuçları */}
        <div className="space-y-2.5 text-xs text-slate-700">
          <div className="flex items-center gap-1.5 font-bold text-slate-900">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Claude'a Nasıl Aktarılır?</span>
          </div>

          <div className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-[11px] leading-relaxed">
            <p>
              <strong>1. Yöntem (En Kolay):</strong> İndirdiğin <code className="px-1.5 py-0.5 bg-white border rounded text-slate-800">yesilsaat_project.zip</code> dosyasını doğrudan Claude sohbet ekranına sürükleyip bırak. Claude ZIP içindeki dosyaları açıp okuyabilir.
            </p>
            <p>
              <strong>2. Yöntem:</strong> ZIP içindeki ana dosyaları (özellikle <code className="px-1 py-0.5 bg-white border rounded">src/App.tsx</code> ve <code className="px-1 py-0.5 bg-white border rounded">src/components/</code>) tek tek seçip gönderebilirsin.
            </p>
            <p>
              <strong>3. Alternatif:</strong> Ekranın sağ üst köşesindeki <strong>"Export" / "GitHub"</strong> butonunu kullanarak projeyi doğrudan GitHub deponuza aktarabilirsiniz.
            </p>
          </div>
        </div>

        {/* Claude Prompt Şablonu */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700">Claude İçin Hazır Proje Tanıtım Metni:</span>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="text-[10px] font-bold text-indigo-700 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              {copiedPrompt ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-700">Kopyalandı!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Metni Kopyala</span>
                </>
              )}
            </button>
          </div>
          <textarea
            readOnly
            rows={4}
            value={claudePromptTemplate}
            className="w-full p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-mono text-slate-700 resize-none select-all"
          />
        </div>

        {/* Proje İstatistikleri */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>14/14 Node.js Birim Testi Dahil</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
