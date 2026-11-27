/**
 * Pilot Ölçek Büyüklük Hesaplayıcısı ve Eşdeğerlik Dönüştürücüleri
 * Bölüm 1 ve Bölüm 2 gereksinimlerine göre saf matematiksel fonksiyonlar.
 */

export interface PilotScaleParams {
  households: number; // Varsayılan: 100
  shiftRatePercent: number; // Varsayılan: 50 (kaydırma oranı %)
  weeklyWashing: number; // Varsayılan: 4 (haftalık çamaşır sayısı)
  weeklyDishwasher: number; // Varsayılan: 3 (haftalık bulaşık sayısı)
  shareIncreasePoints: number; // Varsayılan: 20 (ortalama pay artışı puan)
  durationWeeks: number; // Varsayılan: 13 (süre hafta)
}

export interface PilotScaleResult {
  weeklyShiftedKwhPerHouse: number;
  emissionDiffPerKwh: number;
  householdWeeklyGainGrams: number;
  totalGainGrams: number;
  totalGainKg: number;
  totalGainTonsStr: string;
}

export const DEFAULT_PILOT_PARAMS: PilotScaleParams = {
  households: 100,
  shiftRatePercent: 50,
  weeklyWashing: 4,
  weeklyDishwasher: 3,
  shareIncreasePoints: 20,
  durationWeeks: 13,
};

/**
 * Kullanıcı tarafından ayarlanabilen pilot büyüklük hesaplayıcısı:
 * - haftalık kaydırılan kWh = çamaşır × 1 + bulaşık × 1.2
 * - emisyon farkı = 6 × pay artışı g CO2/kWh
 * - hane başı haftalık kazanç = kWh × fark × (kaydırma oranı / 100)
 * - toplam = hane başı × hane sayısı × hafta
 * Varsayılan değerlerle sonuç yaklaşık 593 kg CO2 (≈0,6 ton) çıkar.
 */
export function calculatePilotScale(params: PilotScaleParams): PilotScaleResult {
  const safeHouseholds = Math.max(1, params.households || 0);
  const safeShiftRate = Math.max(0, Math.min(100, params.shiftRatePercent || 0)) / 100;
  const safeWashing = Math.max(0, params.weeklyWashing || 0);
  const safeDishwasher = Math.max(0, params.weeklyDishwasher || 0);
  const safeSharePoints = Math.max(0, params.shareIncreasePoints || 0);
  const safeWeeks = Math.max(1, params.durationWeeks || 0);

  // haftalık kaydırılan kWh = çamaşır × 1 + bulaşık × 1.2
  const weeklyShiftedKwhPerHouse = Math.round((safeWashing * 1.0 + safeDishwasher * 1.2) * 10) / 10;

  // emisyon farkı = 6 × pay artışı g CO2/kWh
  const emissionDiffPerKwh = 6 * safeSharePoints;

  // hane başı haftalık kazanç = kWh × fark × kaydırma oranı
  const householdWeeklyGainGrams = Math.round(
    weeklyShiftedKwhPerHouse * emissionDiffPerKwh * safeShiftRate * 10
  ) / 10;

  // toplam = hane başı × hane sayısı × hafta
  const totalGainGrams = Math.round(householdWeeklyGainGrams * safeHouseholds * safeWeeks);
  const totalGainKg = Math.round(totalGainGrams / 1000);

  // Ton cinsinden gösterim: "≈0,6"
  const tons = totalGainKg / 1000;
  const totalGainTonsStr = tons.toLocaleString('tr-TR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return {
    weeklyShiftedKwhPerHouse,
    emissionDiffPerKwh,
    householdWeeklyGainGrams,
    totalGainGrams,
    totalGainKg,
    totalGainTonsStr,
  };
}

export interface TodayGainEquivalents {
  savedGrams: number;
  carKm: number;
  phoneCharges: number;
  treeHours: number;
  showCar: boolean;
  isZero: boolean;
}

/**
 * "Bugünkü kazancın" karşılıkları:
 * - 170 g CO2 = 1 km benzinli araç yolculuğu
 * - 8 g CO2 = 1 telefonun tam şarjı
 * - bir ağaç günde yaklaşık 58 g CO2 emer (saatte 58/24 g) -> "bir ağacın yaklaşık X saatlik emilimi"
 * - Kazanç 20 g altındaysa araç karşılığını gösterme.
 * - Kazanç 0 ise "Alışkanlığın zaten iyi" yaz, karşılık gösterme.
 * - Sayıları yuvarla.
 */
export function getTodayGainEquivalents(savedGrams: number): TodayGainEquivalents {
  const roundedGrams = Math.max(0, Math.round(savedGrams || 0));

  if (roundedGrams === 0) {
    return {
      savedGrams: 0,
      carKm: 0,
      phoneCharges: 0,
      treeHours: 0,
      showCar: false,
      isZero: true,
    };
  }

  const carKm = Math.round(roundedGrams / 170);
  const phoneCharges = Math.round(roundedGrams / 8);
  const treeHours = Math.round(roundedGrams / (58 / 24));
  const showCar = roundedGrams >= 20;

  return {
    savedGrams: roundedGrams,
    carKm,
    phoneCharges,
    treeHours,
    showCar,
    isZero: false,
  };
}
