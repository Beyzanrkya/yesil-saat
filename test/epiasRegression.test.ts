import test from 'node:test';
import assert from 'node:assert';
import {
  parseCsvRows,
  parseNumberSafe,
  parseDateAndHour,
  trainLinearRegression,
  predictWithTrainedModel,
  TrainingSample,
} from '../src/utils/epiasRegression.ts';

test('parseCsvRows handles semicolon and comma delimiters properly', () => {
  const csv = `Tarih;Toplam;Ruzgar;Gunes\n2026-10-15 00:00;30000;4000;0\n2026-10-15 01:00;29000;4200;0`;
  const parsed = parseCsvRows(csv);
  assert.strictEqual(parsed.headers.length, 4);
  assert.strictEqual(parsed.rows.length, 2);
  assert.strictEqual(parsed.headers[0], 'Tarih');
});

test('parseNumberSafe parses European and dot notations correctly', () => {
  assert.strictEqual(parseNumberSafe('1.234,56'), 1234.56);
  assert.strictEqual(parseNumberSafe('1234,5'), 1234.5);
  assert.strictEqual(parseNumberSafe('1234.5'), 1234.5);
  assert.strictEqual(parseNumberSafe('0'), 0);
  assert.strictEqual(parseNumberSafe(''), 0);
});

test('parseDateAndHour extracts valid date and hour 0..23', () => {
  const d1 = parseDateAndHour('15.10.2026 14:00');
  assert.ok(d1);
  assert.strictEqual(d1.dateStr, '2026-10-15');
  assert.strictEqual(d1.hour, 14);

  const d2 = parseDateAndHour('2026-10-15 08:30');
  assert.ok(d2);
  assert.strictEqual(d2.dateStr, '2026-10-15');
  assert.strictEqual(d2.hour, 8);
});

test('trainLinearRegression trains and predicts within 3..90 share range', () => {
  const dummySamples: TrainingSample[] = [];
  for (let i = 0; i < 50; i++) {
    const hour = i % 24;
    const rad = hour >= 7 && hour <= 18 ? 600 : 0;
    const wind = 20;
    const actual = 10 + (rad / 900) * 35 + (wind / 40) * 30;
    dummySamples.push({
      hour,
      shortwaveRadiation: rad,
      windSpeed100m: wind,
      cloudCover: 10,
      actualShare: actual,
    });
  }

  const result = trainLinearRegression(dummySamples, 'test.csv');
  assert.ok(result.metrics.mae >= 0);
  assert.ok(result.metrics.r2 >= 0 && result.metrics.r2 <= 1);

  const pred = predictWithTrainedModel(result, 500, 25, 20, 12);
  assert.ok(pred >= 3 && pred <= 90);
});
