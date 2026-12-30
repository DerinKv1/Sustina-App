import { LOSS_CATEGORIES, PRODUCT_GROUPS } from '@/shared/data/mockData';
import type { LossCategory } from '@/shared/types';

export const LOSS_DEMO_REFERENCE_DATE = '2024-12-31';
export const LOSS_DATE_RANGES = ['01 – 31 Ara 2024', '01 – 30 Kas 2024', 'Son 30 Gün', 'Son 90 Gün'] as const;

type LossFilters = { facilityId: string; productGroupId: string; dateRange: string };
type DateRange = { start: string; end: string };

export type LossMeasurement = {
  date: string;
  facilityId: string;
  productGroupId: string;
  processedKg: number | null;
  categoryLossKg: Readonly<Partial<Record<string, number>>>;
};

export type LossAnalyticsCategory = LossCategory & {
  lossKg: number;
  previousLossKg: number | null;
  changeKg: number | null;
  changePercent: number | null;
  cumulativePercent: number;
};

export type LossAnalyticsPoint = {
  date: string;
  totalLossKg: number;
  lossRatePercent: number | null;
  categoryLossKg: Record<string, number>;
};

const DAY_MS = 86_400_000;
const groupIds = PRODUCT_GROUPS.filter(({ id }) => id !== 'all').map(({ id }) => id);
const december: DateRange = { start: '2024-12-01', end: LOSS_DEMO_REFERENCE_DATE };
const november: DateRange = { start: '2024-11-01', end: '2024-11-30' };

function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
}

function dayCount({ start, end }: DateRange) {
  return (Date.parse(end) - Date.parse(start)) / DAY_MS + 1;
}

function rollingRange(days: number): DateRange {
  return { start: addDays(LOSS_DEMO_REFERENCE_DATE, 1 - days), end: LOSS_DEMO_REFERENCE_DATE };
}

function rangeFor(label: string): DateRange {
  switch (label) {
    case '01 – 30 Kas 2024':
    case '1 – 30 Kas 2024':
      return november;
    case 'Son 30 Gün':
      return rollingRange(30);
    case 'Son 90 Gün':
      return rollingRange(90);
    default:
      return december;
  }
}

function splitKg(totalKg: number, weights: number[]) {
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  let cumulativeWeight = 0;
  let allocated = 0;
  return weights.map((weight) => {
    cumulativeWeight += weight;
    const nextTotal = Math.round(totalKg * cumulativeWeight / totalWeight);
    const kg = nextTotal - allocated;
    allocated = nextTotal;
    return kg;
  });
}

// Fixed demo measurements, apportioned from category totals into dated facility and product observations.
const demoMonths = [
  { start: '2024-10-01', end: '2024-10-31', lossKg: [4750, 2900, 1570, 1460, 970], processedKg: 356_000 },
  { ...november, lossKg: [4560, 3100, 1700, 1350, 900], processedKg: 362_000 },
  { ...december, lossKg: [5100, 2800, 1900, 1400, 1200], processedKg: 400_000 },
];

const demoMeasurements = demoMonths.flatMap(({ start, end, lossKg, processedKg }, monthIndex) => {
  const days = Array.from({ length: dayCount({ start, end }) }, (_, index) => addDays(start, index));
  return [{ id: 'maslak', scale: 1 }, { id: 'test', scale: 0.8 }].flatMap(({ id, scale }) => {
    const groupWeights = [65, 15, 12, 8];
    const lossByGroup = lossKg.map((kg) => splitKg(Math.round(kg * scale), groupWeights));
    const processedByGroup = splitKg(Math.round(processedKg * scale), groupWeights);
    return groupIds.flatMap((productGroupId, groupIndex) => {
      const weights = (series: number) => days.map((_, day) =>
        8 + ((day * (3 + series) + series * 5 + groupIndex + monthIndex * 3) % 17));
      const categoryDailyKg = lossByGroup.map((groups, index) => splitKg(groups[groupIndex], weights(index)));
      const dailyProcessedKg = splitKg(processedByGroup[groupIndex], weights(5));
      return days.map((date, index): LossMeasurement => ({
        date,
        facilityId: id,
        productGroupId,
        processedKg: dailyProcessedKg[index],
        categoryLossKg: Object.fromEntries(LOSS_CATEGORIES.map((category, categoryIndex) =>
          [category.id, categoryDailyKg[categoryIndex][index]])),
      }));
    });
  });
});

function summarize(records: readonly LossMeasurement[], expectedCount: number) {
  const categoryLossKg: Record<string, number> = {};
  for (const { id } of LOSS_CATEGORIES) {
    categoryLossKg[id] = records.reduce((sum, row) => sum + (row.categoryLossKg[id] ?? 0), 0);
  }

  const totalLossKg = Object.values(categoryLossKg).reduce((sum, kg) => sum + kg, 0);
  const complete = records.length === expectedCount
    && new Set(records.map((row) => row.date + '/' + row.productGroupId)).size === expectedCount;
  const processedKg = complete && records.every((row) => row.processedKg !== null)
    ? records.reduce((sum, row) => sum + (row.processedKg ?? 0), 0)
    : null;

  return {
    categoryLossKg,
    totalLossKg,
    processedKg,
    complete,
    lossRatePercent: processedKg && processedKg > 0 ? (totalLossKg / processedKg) * 100 : null,
  };
}

function makeSeries(
  records: readonly LossMeasurement[],
  range: DateRange,
  groupCount: number,
  weekly: boolean,
): LossAnalyticsPoint[] {
  const buckets = new Map<string, { days: number; rows: LossMeasurement[] }>();
  const duration = dayCount(range);
  for (let offset = 0; offset < duration; offset += 1) {
    const day = addDays(range.start, offset);
    const weekday = new Date(day).getUTCDay();
    const monday = addDays(day, -((weekday + 6) % 7));
    const bucketDate = weekly ? (monday < range.start ? range.start : monday) : day;
    const bucket = buckets.get(bucketDate) ?? { days: 0, rows: [] };
    bucket.days += 1;
    bucket.rows.push(...records.filter((row) => row.date === day));
    buckets.set(bucketDate, bucket);
  }
  return Array.from(buckets).flatMap(([date, { days, rows }]) => {
    if (!rows.length) return [];
    const { totalLossKg, lossRatePercent, categoryLossKg } = summarize(rows, days * groupCount);
    return [{ date, totalLossKg, lossRatePercent, categoryLossKg }];
  });
}

export function selectLossAnalytics(
  { facilityId, productGroupId, dateRange }: LossFilters,
  measurements: readonly LossMeasurement[] = demoMeasurements,
) {
  const range = rangeFor(dateRange);
  const duration = dayCount(range);
  const previousRange = { start: addDays(range.start, -duration), end: addDays(range.start, -1) };
  const groupCount = productGroupId === 'all' ? groupIds.length : 1;
  const matching = measurements.filter((row) =>
    row.facilityId === facilityId && (productGroupId === 'all' ? groupIds.includes(row.productGroupId) : row.productGroupId === productGroupId));
  const inRange = (window: DateRange) => matching.filter((row) => row.date >= window.start && row.date <= window.end);
  const currentRows = inRange(range);
  const previousRows = inRange(previousRange);
  const current = summarize(currentRows, duration * groupCount);
  const previous = summarize(previousRows, duration * groupCount);
  const comparable = current.complete && previous.complete;
  const hasData = currentRows.length > 0;
  const totalLossKg = current.totalLossKg;

  let cumulativeKg = 0;
  const categories: LossAnalyticsCategory[] = hasData ? [...LOSS_CATEGORIES]
    .sort((a, b) => current.categoryLossKg[b.id] - current.categoryLossKg[a.id])
    .map((category): LossAnalyticsCategory => {
      const lossKg = current.categoryLossKg[category.id];
      const previousLossKg = comparable ? previous.categoryLossKg[category.id] : null;
      const changeKg = previousLossKg === null ? null : lossKg - previousLossKg;
      const changePercent = previousLossKg && changeKg !== null ? (changeKg / previousLossKg) * 100 : null;
      const trendDirection = (changeKg ?? 0) > 0 ? 'up' : (changeKg ?? 0) < 0 ? 'down' : 'neutral';
      cumulativeKg += lossKg;
      return {
        ...category,
        lossKg,
        previousLossKg,
        changeKg,
        changePercent,
        quantityTon: lossKg / 1_000,
        percentage: totalLossKg ? (lossKg / totalLossKg) * 100 : 0,
        cumulativePercent: totalLossKg ? (cumulativeKg / totalLossKg) * 100 : 0,
        financialImpactTry: Math.round(lossKg * category.financialImpactTry / (category.quantityTon * 1_000)),
        trend: trendDirection === 'up' ? 'Artış Eğiliminde' : trendDirection === 'down' ? 'Dalgalı' : 'Dengeli',
        trendDirection,
      };
    }) : [];

  const fastestIncreasingCategory = categories
    .filter((category) => (category.changePercent ?? 0) > 0)
    .sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0) || (b.changeKg ?? 0) - (a.changeKg ?? 0))[0]
    ?? categories.filter((category) => category.previousLossKg === 0 && (category.changeKg ?? 0) > 0)
      .sort((a, b) => (b.changeKg ?? 0) - (a.changeKg ?? 0))[0]
    ?? null;

  return {
    range,
    previousRange,
    hasData,
    totalLossKg,
    previousTotalLossKg: comparable ? previous.totalLossKg : null,
    processedKg: current.processedKg,
    lossRatePercent: current.lossRatePercent,
    previousLossRatePercent: comparable ? previous.lossRatePercent : null,
    totalFinancialImpactTry: categories.reduce((sum, category) => sum + category.financialImpactTry, 0),
    categories,
    daily: makeSeries(currentRows, range, groupCount, false),
    weekly: makeSeries(currentRows, range, groupCount, true),
    comparisonDays: comparable ? makeSeries(previousRows, previousRange, groupCount, false) : [],
    largestCategory: totalLossKg ? categories[0] : null,
    fastestIncreasingCategory,
    thresholdCategory: categories.find((category) => category.cumulativePercent >= 80) ?? null,
  };
}

export type LossAnalytics = ReturnType<typeof selectLossAnalytics>;
