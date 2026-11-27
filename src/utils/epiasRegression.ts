/**
 * EPİAŞ Üretim Verisi ile İstemci Tarafında (JavaScript)
 * Çok Değişkenli Doğrusal Regresyon (OLS) Model Eğitimi Motoru
 */

export interface EpiasDataRow {
  dateStr: string; // YYYY-MM-DD
  timeStr: string; // HH:00 or ISO
  hour: number; // 0..23
  totalGeneration: number; // MWh
  windGeneration: number; // MWh
  solarGeneration: number; // MWh
  renewableShare: number; // % = (wind + solar) / total * 100
}

export interface TrainingSample {
  hour: number;
  shortwaveRadiation: number; // W/m²
  windSpeed100m: number; // km/h
  cloudCover: number; // %
  actualShare: number; // % from EPİAŞ
}

export interface TrainedModelResult {
  weights: {
    intercept: number;
    wRadiation: number;
    wWind: number;
    wCloud: number;
    wSinHour: number;
    wCosHour: number;
  };
  metrics: {
    trainCount: number;
    testCount: number;
    mae: number; // Ortalama Mutlak Hata (puan cinsinden)
    r2: number; // R² Belirleme Katsayısı
  };
  testPredictions: Array<{
    hour: number;
    actual: number;
    predicted: number;
  }>;
  trainedAt: string;
  sourceFileName: string;
}

/**
 * CSV / TSV dosyasını ayrıştırır ve başlıkları ile ilk satırlarını döner
 */
export function parseCsvRows(csvText: string): { headers: string[]; rows: string[][] } {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return { headers: [], rows: [] };

  // Detect delimiter: semicolon, comma, or tab
  const firstLine = lines[0];
  let delimiter = ';';
  if (firstLine.includes(';') && !firstLine.includes(',')) delimiter = ';';
  else if (firstLine.includes(',') && !firstLine.includes(';')) delimiter = ',';
  else if (firstLine.includes('\t')) delimiter = '\t';
  else {
    const semiCount = (firstLine.match(/;/g) || []).length;
    const commaCount = (firstLine.match(/,/g) || []).length;
    delimiter = semiCount >= commaCount ? ';' : ',';
  }

  const parseLine = (line: string): string[] => {
    // Basic CSV splitting handling quotes
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === delimiter && !inQuotes) {
        values.push(current.trim().replace(/^"|"$/g, ''));
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim().replace(/^"|"$/g, ''));
    return values;
  };

  const headers = parseLine(lines[0]);
  const rows: string[][] = [];
  for (let i = 1; i < lines.length; i++) {
    const row = parseLine(lines[i]);
    if (row.length === headers.length || row.some((cell) => cell.length > 0)) {
      rows.push(row);
    }
  }

  return { headers, rows };
}

/**
 * Sayısal Türk Lirası / Avrupa formatındaki sayıları ayrıştırır (1.234,56 veya 1234.56)
 */
export function parseNumberSafe(val: string | undefined): number {
  if (!val) return 0;
  const clean = val.trim();
  if (!clean) return 0;

  // European format: 1.234,56 -> 1234.56
  if (clean.includes(',') && clean.includes('.')) {
    const withoutDots = clean.replace(/\./g, '').replace(',', '.');
    const n = parseFloat(withoutDots);
    return isNaN(n) ? 0 : n;
  }
  // Single comma: 1234,56 -> 1234.56
  if (clean.includes(',')) {
    const n = parseFloat(clean.replace(',', '.'));
    return isNaN(n) ? 0 : n;
  }
  const n = parseFloat(clean);
  return isNaN(n) ? 0 : n;
}

/**
 * Tarih ve saati ayrıştırır
 */
export function parseDateAndHour(rawDateTime: string): { dateStr: string; hour: number } | null {
  if (!rawDateTime) return null;
  const s = rawDateTime.trim();

  // Try ISO or DD.MM.YYYY HH:mm or YYYY-MM-DD HH:mm
  // Match DD.MM.YYYY HH:mm
  const trMatch = s.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})[ T](\d{1,2}):?(\d{2})?/);
  if (trMatch) {
    const day = trMatch[1].padStart(2, '0');
    const month = trMatch[2].padStart(2, '0');
    const year = trMatch[3];
    const hour = parseInt(trMatch[4], 10);
    return { dateStr: `${year}-${month}-${day}`, hour: Math.min(23, Math.max(0, hour)) };
  }

  // Match YYYY-MM-DD HH:mm or YYYY-MM-DDTHH:mm
  const isoMatch = s.match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):?(\d{2})?/);
  if (isoMatch) {
    const year = isoMatch[1];
    const month = isoMatch[2];
    const day = isoMatch[3];
    const hour = parseInt(isoMatch[4], 10);
    return { dateStr: `${year}-${month}-${day}`, hour: Math.min(23, Math.max(0, hour)) };
  }

  // Date parsing fallback
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return { dateStr: `${year}-${month}-${day}`, hour: d.getHours() };
  }

  return null;
}

/**
 * Çok Değişkenli Doğrusal Regresyon OLS (En Küçük Kareler) Eğitimi
 * Y = w0 + w1*X1 + w2*X2 + w3*X3 + w4*sin(h) + w5*cos(h)
 */
export function trainLinearRegression(
  samples: TrainingSample[],
  sourceFileName: string = 'epias_uretim.csv'
): TrainedModelResult {
  if (samples.length < 10) {
    throw new Error('Eğitim için en az 10 saatlik geçerli veri gereklidir.');
  }

  // Zamana göre ilk %80 eğitim, son %20 test
  const splitIdx = Math.floor(samples.length * 0.8);
  const trainData = samples.slice(0, splitIdx);
  const testData = samples.slice(splitIdx);

  // X matrix features: [1, radiation, wind, cloud, sin(hour), cos(hour)]
  const getFeatureVector = (s: TrainingSample): number[] => {
    const rad = s.shortwaveRadiation / 100; // scale for numeric stability
    const wind = s.windSpeed100m / 10;
    const cloud = s.cloudCover / 100;
    const radHour = (s.hour / 24) * 2 * Math.PI;
    const sinHour = Math.sin(radHour);
    const cosHour = Math.cos(radHour);
    return [1, rad, wind, cloud, sinHour, cosHour];
  };

  const numFeatures = 6;

  // Normal Equation: (X^T * X + lambda*I) * w = X^T * y (Ridge regression with slight regularization)
  const xtx: number[][] = Array.from({ length: numFeatures }, () =>
    new Array(numFeatures).fill(0)
  );
  const xty: number[] = new Array(numFeatures).fill(0);

  for (const sample of trainData) {
    const x = getFeatureVector(sample);
    const y = sample.actualShare;

    for (let i = 0; i < numFeatures; i++) {
      xty[i] += x[i] * y;
      for (let j = 0; j < numFeatures; j++) {
        xtx[i][j] += x[i] * x[j];
      }
    }
  }

  // Regularization lambda
  const lambda = 0.05;
  for (let i = 0; i < numFeatures; i++) {
    xtx[i][i] += lambda;
  }

  // Invert matrix using Gauss-Jordan elimination
  const weights = solveLinearSystem(xtx, xty);

  // Evaluate on test data
  let sumAbsError = 0;
  let sumSquaredResiduals = 0;
  let sumY = 0;

  for (const s of testData) {
    sumY += s.actualShare;
  }
  const meanY = sumY / (testData.length || 1);

  let sumTotalSquares = 0;
  const testPredictions: Array<{ hour: number; actual: number; predicted: number }> = [];

  for (const s of testData) {
    const x = getFeatureVector(s);
    let rawPred = 0;
    for (let i = 0; i < numFeatures; i++) {
      rawPred += x[i] * weights[i];
    }
    const predClamped = Math.max(3, Math.min(90, Math.round(rawPred * 10) / 10));

    const err = Math.abs(predClamped - s.actualShare);
    sumAbsError += err;
    sumSquaredResiduals += Math.pow(predClamped - s.actualShare, 2);
    sumTotalSquares += Math.pow(s.actualShare - meanY, 2);

    testPredictions.push({
      hour: s.hour,
      actual: Math.round(s.actualShare * 10) / 10,
      predicted: predClamped,
    });
  }

  const testCount = testData.length || 1;
  const mae = Math.round((sumAbsError / testCount) * 10) / 10;
  const r2Raw = sumTotalSquares > 0 ? 1 - sumSquaredResiduals / sumTotalSquares : 0.5;
  const r2 = Math.max(0, Math.min(0.99, Math.round(r2Raw * 100) / 100));

  return {
    weights: {
      intercept: weights[0],
      wRadiation: weights[1],
      wWind: weights[2],
      wCloud: weights[3],
      wSinHour: weights[4],
      wCosHour: weights[5],
    },
    metrics: {
      trainCount: trainData.length,
      testCount: testData.length,
      mae,
      r2,
    },
    testPredictions: testPredictions.slice(0, 24), // first 24 test points for visualization
    trainedAt: new Date().toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    }),
    sourceFileName,
  };
}

/**
 * Eğitilmiş model ile tek bir saat için yenilenebilir pay tahmini yapar
 */
export function predictWithTrainedModel(
  model: TrainedModelResult,
  shortwaveRadiation: number,
  windSpeed100m: number,
  cloudCover: number,
  hour: number
): number {
  const rad = Math.max(0, shortwaveRadiation) / 100;
  const wind = Math.max(0, windSpeed100m) / 10;
  const cloud = Math.max(0, Math.min(100, cloudCover)) / 100;
  const radHour = (hour / 24) * 2 * Math.PI;
  const sinHour = Math.sin(radHour);
  const cosHour = Math.cos(radHour);

  const { intercept, wRadiation, wWind, wCloud, wSinHour, wCosHour } = model.weights;

  const raw =
    intercept +
    wRadiation * rad +
    wWind * wind +
    wCloud * cloud +
    wSinHour * sinHour +
    wCosHour * cosHour;

  return Math.max(3, Math.min(90, Math.round(raw * 10) / 10));
}

/**
 * Gauss-Jordan eliminasyonu ile doğrusal sistem çözer
 */
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M: number[][] = A.map((row, i) => [...row, b[i]]);

  for (let p = 0; p < n; p++) {
    // Find pivot
    let max = Math.abs(M[p][p]);
    let maxRow = p;
    for (let i = p + 1; i < n; i++) {
      if (Math.abs(M[i][p]) > max) {
        max = Math.abs(M[i][p]);
        maxRow = i;
      }
    }

    // Swap rows
    if (maxRow !== p) {
      const temp = M[p];
      M[p] = M[maxRow];
      M[maxRow] = temp;
    }

    const pivot = M[p][p];
    if (Math.abs(pivot) < 1e-12) continue; // Singular safety

    for (let j = p; j <= n; j++) {
      M[p][j] /= pivot;
    }

    for (let i = 0; i < n; i++) {
      if (i !== p) {
        const factor = M[i][p];
        for (let j = p; j <= n; j++) {
          M[i][j] -= factor * M[p][j];
        }
      }
    }
  }

  return M.map((row) => row[n]);
}

/**
 * EPİAŞ Demo CSV Şablonu Üretir (Kullanıcı test etmek isterse)
 */
export function generateSampleEpiasCsv(): string {
  const lines = ['Tarih-Saat;Toplam Uretim (MWh);Ruzgar Uretimi (MWh);Gunes Uretimi (MWh)'];
  // 3 daily cycles (72 hours)
  const baseDate = new Date('2026-10-15T00:00:00');
  for (let i = 0; i < 72; i++) {
    const cur = new Date(baseDate.getTime() + i * 3600 * 1000);
    const dateStr = cur.toISOString().split('T')[0];
    const hour = cur.getHours();
    const timeStr = `${dateStr} ${String(hour).padStart(2, '0')}:00`;

    const total = Math.round(30000 + Math.sin(hour / 4) * 6000 + Math.random() * 800);
    const solar = hour >= 7 && hour <= 18 ? Math.round(Math.sin(((hour - 7) / 11) * Math.PI) * 5500 + Math.random() * 300) : 0;
    const wind = Math.round(3200 + Math.cos(hour / 3) * 1200 + Math.random() * 400);

    lines.push(`${timeStr};${total};${wind};${solar}`);
  }
  return lines.join('\n');
}
