import test from 'node:test';
import assert from 'node:assert';
import {
  calculateRenewableShare,
  calculateEmissionFactor,
  classify24Hours,
  optimizeSchedule,
  getEmissionEquivalents,
  calculateAnnualProjection,
} from '../src/utils/calculator.ts';

test('calculateRenewableShare clamps within 3 and 90', () => {
  // Extreme low: 0 radiation, 0 wind => 8 + 0 + 0 = 8
  const low = calculateRenewableShare(0, 0);
  assert.strictEqual(low.total, 8);

  // Maximum test: radiation 1000, wind 80 => 8 + (1000/900*38) + 35 = 8 + 42.2 + 35 = 85.2
  const high = calculateRenewableShare(1000, 80);
  assert.ok(high.total <= 90);
  assert.ok(high.total >= 3);

  // Negative safety test
  const neg = calculateRenewableShare(-50, -10);
  assert.strictEqual(neg.total, 8);
});

test('calculateEmissionFactor matches formula 700 - 6 * pay', () => {
  // At 50% renewable share: 700 - 6 * 50 = 400 g CO2/kWh
  assert.strictEqual(calculateEmissionFactor(50), 400);
  // At 90%: 700 - 6 * 90 = 160 g CO2/kWh
  assert.strictEqual(calculateEmissionFactor(90), 160);
  // At 10%: 700 - 6 * 10 = 640 g CO2/kWh
  assert.strictEqual(calculateEmissionFactor(10), 640);
});

test('classify24Hours marks exactly 8 green, 8 yellow, 8 red', () => {
  const dummyHours = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    renewableShare: i * 3.5, // 0 to 80.5
  }));

  const classified = classify24Hours(dummyHours);
  const greens = classified.filter((h) => h.tier === 'green');
  const yellows = classified.filter((h) => h.tier === 'yellow');
  const reds = classified.filter((h) => h.tier === 'red');

  assert.strictEqual(greens.length, 8);
  assert.strictEqual(yellows.length, 8);
  assert.strictEqual(reds.length, 8);

  // Highest hours should be green
  assert.strictEqual(greens.some((h) => h.hour === 23), true);
  // Lowest hours should be red
  assert.strictEqual(reds.some((h) => h.hour === 0), true);
});

test('optimizeSchedule selects the cleanest start hour in window and computes saved CO2', () => {
  // Mock day where hours 12..14 are very clean (70% share) and 20..22 are dirty (20% share)
  const hourlyData = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    renewableShare: i >= 11 && i <= 15 ? 70 : 20,
  }));

  // Washing machine: 1 kWh, 2 hours, window 08:00 - 22:00, usual hour 20:00
  const result = optimizeSchedule(hourlyData, 2, 1.0, 8, 22, 20);

  // Best start hour should be within 11..13
  assert.ok(result.bestStartHour >= 11 && result.bestStartHour <= 14);
  assert.strictEqual(result.bestAvgShare, 70);
  assert.strictEqual(result.usualAvgShare, 20);
  assert.ok(result.savedCO2Grams > 0);
  assert.ok(result.savedPercent > 0);
});

test('getEmissionEquivalents converts correctly with integer rounding and 20g threshold', () => {
  // 170g test
  const eq170 = getEmissionEquivalents(170);
  assert.strictEqual(eq170.carKm, 1);
  assert.strictEqual(eq170.phoneCharges, 21); // 170 / 8 = 21.25 -> 21
  assert.strictEqual(eq170.treeHours, 70); // 170 / (58/24) = 70.34 -> 70
  assert.strictEqual(eq170.showCar, true);

  // Small difference (<20g) should hide car
  const eq15 = getEmissionEquivalents(15);
  assert.strictEqual(eq15.showCar, false);
  assert.strictEqual(eq15.phoneCharges, 2); // 15 / 8 = 1.875 -> 2
  assert.strictEqual(eq15.treeHours, 6); // 15 / (58/24) = 6.2 -> 6
});

test('calculateAnnualProjection computes weekly 4 wash + 3 dish scaled to year', () => {
  // Delta of 137.4 g CO2/kWh: 52 * 7.6 * 137.4 / 1000 = ~54.3 kg -> 54 kg
  const proj = calculateAnnualProjection(137.4);
  assert.ok(proj >= 50 && proj <= 60);
});

test('points calculation: 1 point per 10g CO2, minimum 1 point, rounded', () => {
  const calcPoints = (savedGrams: number) => Math.max(1, Math.round(savedGrams / 10));
  assert.strictEqual(calcPoints(4), 1); // min 1 point
  assert.strictEqual(calcPoints(10), 1);
  assert.strictEqual(calcPoints(24), 2);
  assert.strictEqual(calcPoints(174), 17);
  assert.strictEqual(calcPoints(0), 1); // minimum 1 point on Yaptım
});
