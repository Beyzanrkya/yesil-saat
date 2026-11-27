import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Coins,
  CheckCircle,
  AlertTriangle,
  Package,
  Sparkles,
  Info,
  Clock,
  ArrowRight,
  ShieldCheck,
  Check,
  X,
} from 'lucide-react';
import { RewardItem, DemoOrder } from '../types/index.ts';

const REWARD_PRODUCTS: RewardItem[] = [
  {
    id: 'eco-detergent',
    name: 'Çevre dostu bulaşık deterjanı (örnek ürün)',
    pointsCost: 40,
    emoji: '🧽',
    category: 'Ev Temizliği',
    description: 'Doğada çözünür formüllü bitkisel bulaşık deterjanı (örnek prototip).',
    tag: 'ÖRNEK',
  },
  {
    id: 'wash-filter',
    name: 'Yıkanabilir çamaşır filtresi / mikroplastik tutucu torba (örnek ürün)',
    pointsCost: 30,
    emoji: '🧺',
    category: 'Su Koruma',
    description: 'Yıkama sırasında mikroplastik liflerin kanalizasyona karışmasını önler.',
    tag: 'ÖRNEK',
  },
  {
    id: 'tree-donation',
    name: 'Fidan bağışı: "Bir fidan senin adına dikilsin (örnek)"',
    pointsCost: 25,
    emoji: '🌱',
    category: 'Doğa & Karbon',
    description: 'Doğa koruma vakfı adına adınıza düzenlenmiş dijital fidan sertifikası.',
    tag: 'ÖRNEK',
  },
  {
    id: 'bill-discount',
    name: 'Elektrik faturasında temiz saat indirimi kuponu (örnek)',
    pointsCost: 60,
    emoji: '⚡',
    category: 'Enerji Faturası',
    description: 'Tedarikçi iş birliğiyle yeşil saat tüketimlerinde fatura mahsuplaşma indirimi.',
    tag: 'ÖRNEK',
  },
  {
    id: 'eco-package',
    name: 'Yeniden kullanılabilir bez filtre / sürdürülebilir ev ürünü paketi (örnek)',
    pointsCost: 50,
    emoji: '📦',
    category: 'Sıfır Atık',
    description: 'Yıkanabilir kahve-çay filtreleri ve organik pamuklu saklama keseleri.',
    tag: 'ÖRNEK',
  },
];

interface RewardStoreProps {
  userPoints: number;
  onSpendPoints: (points: number, order: DemoOrder) => boolean;
  orders: DemoOrder[];
  storageFallbackActive?: boolean;
}

export const RewardStore: React.FC<RewardStoreProps> = ({
  userPoints,
  onSpendPoints,
  orders,
  storageFallbackActive = false,
}) => {
  const [selectedProduct, setSelectedProduct] = useState<RewardItem | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [successOrder, setSuccessOrder] = useState<DemoOrder | null>(null);
  const [activeTab, setActiveTab] = useState<'catalog' | 'orders'>('catalog');

  const handleOpenDetail = (product: RewardItem) => {
    setSelectedProduct(product);
    setShowConfirmModal(false);
  };

  const handleStartPurchase = (product: RewardItem) => {
    setSelectedProduct(product);
    setShowConfirmModal(true);
  };

  const handleConfirmPurchase = () => {
    if (!selectedProduct) return;
    if (userPoints < selectedProduct.pointsCost) return;

    const newOrder: DemoOrder = {
      id: `DEMO-ORD-${Date.now().toString().slice(-6)}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      emoji: selectedProduct.emoji,
      pointsCost: selectedProduct.pointsCost,
      orderedAt: new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
        day: 'numeric',
        month: 'short',
      }),
      isDemo: true,
    };

    const success = onSpendPoints(selectedProduct.pointsCost, newOrder);
    if (success) {
      setShowConfirmModal(false);
      setSuccessOrder(newOrder);
    }
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-6 shadow-xs space-y-5">
      {/* 2) Header with large DEMO badge and single line disclaimer */}
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <ShoppingBag className="w-5 h-5 text-amber-700" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Ödül Mağazası</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-black tracking-wider uppercase">
                  DEMO
                </span>
              </div>
            </div>
          </div>

          {/* User Points Badge */}
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-2xl">
            <Coins className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-950">Mevcut Bakiyen:</span>
            <span className="text-sm font-black text-emerald-700">{userPoints} Puan</span>
          </div>
        </div>

        {/* Required single line statement */}
        <p className="text-xs text-slate-500 font-medium">
          Bu mağaza vizyon prototipidir: puanlar harcanır ama gerçek sipariş oluşmaz.
        </p>

        {storageFallbackActive && (
          <p className="text-[11px] text-amber-700 mt-1">
            (Tarayıcı yerel depolaması kısıtlı olduğundan puanlar ve siparişler oturum belleğinde tutulmaktadır.)
          </p>
        )}

        {/* Tab switch */}
        <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-100 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Örnek Ürünler ({REWARD_PRODUCTS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>Siparişlerim</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-800 text-[10px]">
              {orders.length}
            </span>
          </button>
        </div>
      </div>

      {/* Product Catalog */}
      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {REWARD_PRODUCTS.map((product) => {
            const hasEnough = userPoints >= product.pointsCost;
            const diffNeeded = product.pointsCost - userPoints;

            return (
              <div
                key={product.id}
                className="relative bg-slate-50/70 hover:bg-slate-50 border border-slate-200/90 hover:border-emerald-300 rounded-2xl p-4 transition-all flex flex-col justify-between"
              >
                {/* 3) Required ÖRNEK tag */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-2xl">{product.emoji}</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-700 text-[10px] font-black uppercase tracking-wider">
                    {product.tag}
                  </span>
                </div>

                <div className="space-y-1 mb-3">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    {product.category}
                  </span>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug">
                    {product.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {product.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2 mt-auto">
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-black text-amber-700">{product.pointsCost}</span>
                    <span className="text-[10px] font-bold text-slate-500">puan</span>
                  </div>

                  <button
                    type="button"
                    disabled={!hasEnough}
                    onClick={() => handleStartPurchase(product)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      hasEnough
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {hasEnough ? 'Puanla al' : `${diffNeeded} puan daha lazım`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Orders List */}
      {activeTab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl space-y-2">
              <Package className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-600">Henüz siparişin yok</p>
              <p className="text-[11px] text-slate-400">
                Temiz saatte çamaşır veya bulaşık çalıştırıp kazandığın puanlarla örnek ürünleri test edebilirsin.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{ord.emoji}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{ord.productName}</span>
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-black uppercase">
                          DEMO sipariş
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                        <span>{ord.id}</span>
                        <span>•</span>
                        <span>{ord.orderedAt}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-bold text-amber-700">-{ord.pointsCost} puan</span>
                    <div className="text-[10px] text-emerald-600 font-medium">Onaylandı (Simüle)</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5) Dürüst Çerçeve Note */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] text-slate-600 flex items-start gap-2">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Dürüst Çerçeve:</strong> Gerçek sürümde puan, kullanıcının kendi beyanına değil bağlantılı cihazın doğrulamasına dayanacak ve ödüller sponsor iş birlikleriyle sağlanacak. Bu özellikler henüz geliştirilmedi.
        </p>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{selectedProduct.emoji}</span>
                <div>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-black">
                    {selectedProduct.tag}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedProduct.name}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Warning Box */}
            <div className="p-3 bg-amber-50 border border-amber-200/90 rounded-2xl text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Demo İşlem Onayı</span>
              </div>
              <p className="text-amber-800 text-[11px] leading-relaxed">
                Bu bir demo: puanın düşecek ({selectedProduct.pointsCost} puan) ama gerçek sipariş oluşmayacak. Devam edilsin mi?
              </p>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600 px-1">
              <span>İşlem sonrası kalan puan:</span>
              <span className="font-black text-slate-900">
                {userPoints - selectedProduct.pointsCost} puan
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Onayla ve Al</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {successOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95 text-center">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-900">Tebrikler! Puan Harcandı</h4>
              <p className="text-xs font-medium text-emerald-700">
                {successOrder.pointsCost} puan başarıyla kullanıldı.
              </p>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-700 space-y-1">
              <div className="font-bold">{successOrder.productName}</div>
              <div className="text-[10px] text-slate-500">Sipariş Kodu: {successOrder.id}</div>
              <div className="pt-1.5 border-t border-slate-200/80 font-bold text-rose-600 text-[11px]">
                Gerçek sipariş oluşturulmadı (Demo Prototip)
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSuccessOrder(null);
                setActiveTab('orders');
              }}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              Tamam, Siparişlerime Git
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
