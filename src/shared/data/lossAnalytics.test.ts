/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectLossAnalytics, type LossMeasurement } from '@/shared/data/lossAnalytics';

const filters = { facilityId: 'maslak', productGroupId: 'all', dateRange: '01 – 31 Ara 2024' };

test('December starts from measured kilograms and crosses 80% in the fourth category', () => {
  const result = selectLossAnalytics(filters);
  assert.equal(result.totalLossKg, 12_400);
  assert.equal(result.totalFinancialImpactTry, 620_000);
  assert.equal(result.largestCategory?.id, 'asiri-uretim');
  assert.equal(result.thresholdCategory?.id, 'ellecleme-depolama');
  assert.equal(result.categories.at(-1)?.cumulativePercent, 100);
  assert.deepEqual(result.previousRange, { start: '2024-10-31', end: '2024-11-30' });
});

test('facility, product and date constrain the same measurements across weekly and daily views', () => {
  const result = selectLossAnalytics({ ...filters, productGroupId: 'hot' });
  assert.equal(result.totalLossKg, 8_060);
  assert.equal(result.daily.length, 31);
  assert.equal(result.weekly.length, 6);
  assert.equal(result.weekly[0].date, '2024-12-01');
  assert.equal(result.weekly[1].date, '2024-12-02');
  assert.equal(result.weekly.reduce((sum, point) => sum + point.totalLossKg, 0), 8_060);
  assert.equal(selectLossAnalytics({ ...filters, facilityId: 'test' }).totalLossKg, 9_920);
  const rolling = selectLossAnalytics({ ...filters, dateRange: 'Son 30 Gün' });
  assert.deepEqual(rolling.range, { start: '2024-12-02', end: '2024-12-31' });
  assert.ok(rolling.totalLossKg < 12_400);
});

test('missing measurements are separate from measured zero', () => {
  const empty = selectLossAnalytics({ ...filters, facilityId: 'kartal' });
  assert.equal(empty.hasData, false);
  assert.equal(empty.lossRatePercent, null);
  assert.deepEqual(empty.categories, []);
  assert.deepEqual(empty.daily, []);
  const oneDay: LossMeasurement[] = [{
    facilityId: 'maslak', productGroupId: 'hot', date: '2024-12-31',
    processedKg: 0, categoryLossKg: {},
  }];
  const zero = selectLossAnalytics({ ...filters, productGroupId: 'hot' }, oneDay);
  assert.equal(zero.hasData, true);
  assert.equal(zero.totalLossKg, 0);
  assert.equal(zero.lossRatePercent, null);
  assert.equal(zero.previousTotalLossKg, null);
  assert.equal(zero.largestCategory, null);
});

test('rate uses processed kg once per measurement, and growth from zero has no percentage', () => {
  const measurements: LossMeasurement[] = Array.from({ length: 60 }, (_, i) => ({
    date: new Date(Date.UTC(2024, 10, 2 + i)).toISOString().slice(0, 10),
    facilityId: 'maslak',
    productGroupId: 'hot',
    processedKg: i === 59 ? 400 : 200,
    categoryLossKg: i === 59 ? { 'asiri-uretim': 20, 'fire-bozulma': 10 } : {},
  }));
  const result = selectLossAnalytics({ ...filters, productGroupId: 'hot', dateRange: 'Son 30 Gün' }, measurements);
  assert.equal(result.processedKg, 6_200);
  assert.equal(result.lossRatePercent, (30 / 6_200) * 100);
  assert.equal(result.previousLossRatePercent, 0);
  assert.equal(result.fastestIncreasingCategory?.id, 'asiri-uretim');
  assert.equal(result.fastestIncreasingCategory?.changeKg, 20);
  assert.equal(result.fastestIncreasingCategory?.changePercent, null);
});
