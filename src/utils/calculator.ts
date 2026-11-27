/**
 * Yeşil Saat - Temiz Enerji ve Emisyon Hesaplama Motoru
 * Formüller ve algoritmalar şartnameye birebir uygun hazırlanmıştır.
 */

export interface HourlyForecastItem {
  time: string; // ISO string e.g. "2026-10-23T14:00"
  hour: number; // 0..23
  temperature: number; // °C
  cloudCover: number; // %
  shortwaveRadiation: number; // W/m²
  windSpeed100m: number; // km/h
  renewableShare: number; // % (3 - 90)
  solarShare: number; // %
  windShare: number; // %
  baseShare: number; // %
  emissionFactor: number; // g CO2/kWh
  tier: 'green' | 'yellow' | 'red';
}

export interface AppliancePreset {
  id: string;
  name: string;
  category: string;
  kwh: number;
  duration: number; // hours
  icon: string;
  description: string;
}

export const APPLIANCE_PRESETS: AppliancePreset[] = [
  {
    id: 'washing',
    name: 'Çamaşır Makinesi',
    category: 'Ev Aleti',
    kwh: 1.0,
    duration: 2,
    icon: 'washing-machine',
    description: '1.0 kWh / 2 saat döngü',
  },
  {
    id: 'dishwasher',
    name: 'Bulaşık Makinesi',
    category: 'Ev Aleti',
    kwh: 1.2,
    duration: 2,
    icon: 'utensils',
    description: '1.2 kWh / 2 saat eko program',
  },
  {
    id: 'dryer',
    name: 'Kurutma Makinesi',
    category: 'Ev Aleti',
    kwh: 2.5,
    duration: 2,
    icon: 'wind',
    description: '2.5 kWh / 2 saat kurutma',
  },
  {
    id: 'ev',
    name: 'Elektrikli Araç (EV)',
    category: 'Ulaşım',
    kwh: 10.0,
    duration: 4,
    icon: 'car',
    description: '10.0 kWh / 4 saat şarj seansı',
  },
];

/**
 * Yenilenebilir pay formülü:
 * pay = 8 + (shortwave_radiation / 900 × 38) + (min(wind_speed_100m, 40) / 40 × 35)
 * Sınır: 3 - 90 arası.
 */
export function calculateRenewableShare(
  shortwaveRadiation: number,
  windSpeed100m: number
): {
  total: number;
  solar: number;
  wind: number;
  base: number;
} {
  const safeRadiation = Math.max(0, shortwaveRadiation || 0);
  const safeWind = Math.max(0, windSpeed100m || 0);

  const base = 8;
  const solar = (safeRadiation / 900) * 38;
  const wind = (Math.min(safeWind, 40) / 40) * 35;

  const rawTotal = base + solar + wind;
  const boundedTotal = Math.max(3, Math.min(90, Math.round(rawTotal * 10) / 10));

  return {
    total: boundedTotal,
    solar: Math.round(solar * 10) / 10,
    wind: Math.round(wind * 10) / 10,
    base,
  };
}

/**
 * g CO2/kWh = 700 - 6 × pay (Varsayım)
 */
export function calculateEmissionFactor(renewableShare: number): number {
  const factor = 700 - 6 * renewableShare;
  return Math.max(0, Math.round(factor * 10) / 10);
}

/**
 * 24 saatin renk sınıflandırması:
 * En temiz 8 saat -> yeşil
 * En kirli 8 saat -> kırmızı
 * Kalan 8 saat -> sarı
 */
export function classify24Hours<T extends { renewableShare: number }>(
  items: T[]
): Array<T & { tier: 'green' | 'yellow' | 'red' }> {
  if (items.length !== 24) {
    // Fallback if not exactly 24
    return items.map((item) => ({
      ...item,
      tier: item.renewableShare > 50 ? 'green' : item.renewableShare > 30 ? 'yellow' : 'red',
    }));
  }

  // Create indexed list to sort without mutating original order
  const indexed = items.map((item, idx) => ({ item, idx, share: item.renewableShare }));

  // Sort descending by renewable share
  indexed.sort((a, b) => b.share - a.share);

  const tiers = new Array<'green' | 'yellow' | 'red'>(24);

  // Top 8 highest renewable share = green
  for (let i = 0; i < 8; i++) {
    tiers[indexed[i].idx] = 'green';
  }
  // Next 8 = yellow
  for (let i = 8; i < 16; i++) {
    tiers[indexed[i].idx] = 'yellow';
  }
  // Bottom 8 = red
  for (let i = 16; i < 24; i++) {
    tiers[indexed[i].idx] = 'red';
  }

  return items.map((item, idx) => ({
    ...item,
    tier: tiers[idx],
  }));
}

export interface OptimizationResult {
  bestStartHour: number;
  bestEndHour: number;
  bestAvgShare: number;
  bestAvgEmissionFactor: number;
  bestTotalCO2Grams: number;
  usualStartHour: number;
  usualEndHour: number;
  usualAvgShare: number;
  usualAvgEmissionFactor: number;
  usualTotalCO2Grams: number;
  savedCO2Grams: number;
  savedPercent: number;
  validCandidatesCount: number;
}

/**
 * Verilen saat aralığında cihazın çalışması için en temiz başlangıç saatini ve
 * alışılmış saate göre önlenen karbon salımını hesaplar.
 */
export function optimizeSchedule(
  hourlyData: Array<{ hour: number; renewableShare: number }>,
  duration: number,
  kwh: number,
  windowStart: number, // 0..23
  windowEnd: number, // 1..24
  usualStartHour: number // 0..23
): OptimizationResult {
  const n = hourlyData.length;
  const clampedDuration = Math.max(1, Math.min(24, Math.round(duration)));

  // Helper to get average share over [start, start + clampedDuration)
  const getWindowAvg = (start: number): { avgShare: number; avgEmission: number } => {
    let sumShare = 0;
    for (let i = 0; i < clampedDuration; i++) {
      const h = (start + i) % n;
      sumShare += hourlyData[h]?.renewableShare ?? 20;
    }
    const avgShare = sumShare / clampedDuration;
    const avgEmission = calculateEmissionFactor(avgShare);
    return { avgShare: Math.round(avgShare * 10) / 10, avgEmission: Math.round(avgEmission * 10) / 10 };
  };

  // Find candidate start hours inside the available window [windowStart, windowEnd]
  // Appliance must finish within windowEnd if possible.
  // E.g. window is 08:00 to 22:00, duration 2h => valid starts are 8, 9, ..., 20 (ends at 22:00).
  const candidateStarts: number[] = [];
  const maxStart = windowEnd - clampedDuration;

  if (maxStart >= windowStart) {
    for (let h = windowStart; h <= maxStart; h++) {
      candidateStarts.push(h);
    }
  } else {
    // If window is narrower than duration, use windowStart
    candidateStarts.push(windowStart);
  }

  let bestStart = candidateStarts[0] ?? 12;
  let bestAvg = -1;

  for (const h of candidateStarts) {
    const { avgShare } = getWindowAvg(h);
    if (avgShare > bestAvg) {
      bestAvg = avgShare;
      bestStart = h;
    }
  }

  const bestMetrics = getWindowAvg(bestStart);
  const bestTotalCO2 = Math.round(kwh * bestMetrics.avgEmission * 10) / 10;

  // Usual hour metrics
  const safeUsualStart = Math.max(0, Math.min(23, usualStartHour));
  const usualMetrics = getWindowAvg(safeUsualStart);
  const usualTotalCO2 = Math.round(kwh * usualMetrics.avgEmission * 10) / 10;

  const rawSaved = usualTotalCO2 - bestTotalCO2;
  const savedCO2Grams = Math.max(0, Math.round(rawSaved * 10) / 10);
  const savedPercent =
    usualTotalCO2 > 0 && savedCO2Grams > 0
      ? Math.round((savedCO2Grams / usualTotalCO2) * 1000) / 10
      : 0;

  return {
    bestStartHour: bestStart,
    bestEndHour: (bestStart + clampedDuration) % 24,
    bestAvgShare: bestMetrics.avgShare,
    bestAvgEmissionFactor: bestMetrics.avgEmission,
    bestTotalCO2Grams: bestTotalCO2,
    usualStartHour: safeUsualStart,
    usualEndHour: (safeUsualStart + clampedDuration) % 24,
    usualAvgShare: usualMetrics.avgShare,
    usualAvgEmissionFactor: usualMetrics.avgEmission,
    usualTotalCO2Grams: usualTotalCO2,
    savedCO2Grams,
    savedPercent,
    validCandidatesCount: candidateStarts.length,
  };
}

export interface EmissionEquivalents {
  savedGrams: number;
  carKm: number;
  phoneCharges: number;
  treeHours: number;
  showCar: boolean;
}

/**
 * Karbon salımını günlük hayattan somut karşılıklara çevirir:
 * - Araba: 170 g CO2 = 1 km benzinli araç yolculuğu
 * - Telefon şarjı: 8 g CO2 = 1 telefonun tam şarjı
 * - Ağaç: 1 ağaç yılda yaklaşık 21 kg CO2 tutar, günde yaklaşık 58 g (saatte ~2.42 g).
 *   Farkı "bir ağacın yaklaşık Y saatlik emilimi" olarak gösterir.
 * - Fark 20 g altındaysa araba gösterilmez.
 * - Sayılar tam sayıya yuvarlanır (ondalık kullanılmaz).
 */
export function getEmissionEquivalents(savedGrams: number): EmissionEquivalents {
  const roundedGrams = Math.max(0, Math.round(savedGrams));

  // 170 g CO2 = 1 km
  const carKm = Math.round(roundedGrams / 170);
  // 8 g CO2 = 1 telefon tam şarjı
  const phoneCharges = Math.round(roundedGrams / 8);
  // 58 g / 24 saat = ~2.4167 g/saat
  const treeHours = Math.round(roundedGrams / (58 / 24));

  const showCar = roundedGrams >= 20;

  return {
    savedGrams: roundedGrams,
    carKm,
    phoneCharges,
    treeHours,
    showCar,
  };
}

/**
 * Haftalık 4 çamaşır + 3 bulaşık varsayımıyla yıllık projeksiyon (kg CO2):
 * 4 çamaşır (1.0 kWh) + 3 bulaşık (1.2 kWh) = haftada 7.6 kWh kaydırma.
 */
export function calculateAnnualProjection(deltaPerKwh: number): number {
  const safeDelta = Math.max(0, deltaPerKwh);
  // Haftada 4 * (1.0 * safeDelta) + 3 * (1.2 * safeDelta) = 7.6 * safeDelta gram CO2/hafta
  // Yılda 52 hafta => (52 * 7.6 * safeDelta) / 1000 kg CO2/yıl
  // Eğer delta sıfır veya çok düşükse makul ortalama şebeke tasarruf farkı (~140 g/kWh) kullanılır
  const effectiveDelta = safeDelta > 10 ? safeDelta : 140;
  const annualGrams = 52 * (4 * 1.0 + 3 * 1.2) * effectiveDelta;
  return Math.max(1, Math.round(annualGrams / 1000));
}
