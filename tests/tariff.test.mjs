import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTariffs } from '../tariff-intelligence/calculations.mjs';
const base = { value: 100000, originalRate: 15, correctedRate: 5, volume: 1 };
test('default illustrative scenario and monthly annualization', () => {
  const r = calculateTariffs(base);
  assert.equal(r.original, 15000); assert.equal(r.corrected, 5000);
  assert.equal(r.savings, 10000); assert.equal(r.annual, 120000);
  assert.equal(r.reduction.toFixed(1), '66.7');
});
test('higher corrected rates are negative savings, never fabricated savings', () => {
  const r = calculateTariffs({ ...base, correctedRate: 20 });
  assert.equal(r.savings, -5000); assert.equal(r.annual, -60000); assert.ok(r.reduction < 0);
});
test('zero baseline has no percentage reduction', () => {
  assert.equal(calculateTariffs({ ...base, originalRate: 0 }).reduction, null);
  assert.equal(calculateTariffs({ ...base, value: 0 }).annual, 0);
  assert.equal(calculateTariffs({ ...base, volume: 0 }).annual, 0);
});
test('equal rates and scaled volume', () => {
  assert.equal(calculateTariffs({ ...base, correctedRate: 15 }).savings, 0);
  assert.equal(calculateTariffs({ ...base, volume: 10 }).annual, 1200000);
});
test('invalid inputs are rejected', () => {
  for (const patch of [{ value: -1 }, { originalRate: NaN }, { correctedRate: 1001 }, { volume: 1.5 }, { value: Infinity }]) {
    assert.throws(() => calculateTariffs({ ...base, ...patch }), RangeError);
  }
});
