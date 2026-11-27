import test from 'node:test';
import assert from 'node:assert';
import {
  calculatePilotScale,
  DEFAULT_PILOT_PARAMS,
  getTodayGainEquivalents,
} from '../src/utils/pilotCalculator.ts';

test('calculatePilotScale produces exactly ~593 kg CO2 (≈0,6 ton) with default params', () => {
  const result = calculatePilotScale(DEFAULT_PILOT_PARAMS);

  // weekly shifted kWh = 4 * 1 + 3 * 1.2 = 7.6 kWh
  assert.strictEqual(result.weeklyShiftedKwhPerHouse, 7.6);

  // emission diff = 6 * 20 = 120 g CO2/kWh
  assert.strictEqual(result.emissionDiffPerKwh, 120);

  // household weekly gain = 7.6 * 120 * 0.50 = 456 g CO2
  assert.strictEqual(result.householdWeeklyGainGrams, 456);

  // total = 456 * 100 * 13 = 592800 g = 592.8 kg -> rounds to 593 kg
  assert.strictEqual(result.totalGainKg, 593);
  assert.ok(result.totalGainTonsStr.includes('0,6') || result.totalGainTonsStr.includes('0.6'));
});

test('getTodayGainEquivalents handles zero gain correctly', () => {
  const zero = getTodayGainEquivalents(0);
  assert.strictEqual(zero.isZero, true);
  assert.strictEqual(zero.carKm, 0);
  assert.strictEqual(zero.phoneCharges, 0);
  assert.strictEqual(zero.treeHours, 0);
});

test('getTodayGainEquivalents suppresses car under 20g', () => {
  const under20 = getTodayGainEquivalents(18);
  assert.strictEqual(under20.isZero, false);
  assert.strictEqual(under20.showCar, false);
  assert.strictEqual(under20.phoneCharges, 2); // 18 / 8 = 2.25 -> 2
  assert.strictEqual(under20.treeHours, 7); // 18 / (58/24) = 7.4 -> 7
});

test('getTodayGainEquivalents shows car at 20g and above with rounded values', () => {
  const at170 = getTodayGainEquivalents(170);
  assert.strictEqual(at170.showCar, true);
  assert.strictEqual(at170.carKm, 1);
  assert.strictEqual(at170.phoneCharges, 21); // 170 / 8 = 21.25 -> 21
  assert.strictEqual(at170.treeHours, 70); // 170 / (58/24) = 70.3 -> 70
});
