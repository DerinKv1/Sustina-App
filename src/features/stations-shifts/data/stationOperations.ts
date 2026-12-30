import { LOSS_CATEGORIES, RECENT_LOSS_EVENTS } from '@/shared/data/mockData';
import { TODAY_PILOT, TODAY_PILOT_EVENT } from '@/features/today/data/todayOperations';
import { LOSS_DEMO_REFERENCE_DATE } from '@/shared/data/lossAnalytics';

export const STATION_DEMO_DAY = '24 Eki 2024';

const stationPeriods: Record<string, { start: string; end: string }> = {
  [STATION_DEMO_DAY]: { start: TODAY_PILOT.date, end: TODAY_PILOT.date },
  '01 – 31 Ara 2024': { start: '2024-12-01', end: LOSS_DEMO_REFERENCE_DATE },
  '01 – 30 Kas 2024': { start: '2024-11-01', end: '2024-11-30' },
  'Son 30 Gün': { start: '2024-12-02', end: LOSS_DEMO_REFERENCE_DATE },
  'Son 90 Gün': { start: '2024-10-03', end: LOSS_DEMO_REFERENCE_DATE },
};

const productGroups: Record<string, string> = {
  'evt-1': 'hot',
  'evt-2': 'hot',
  'evt-3': 'cold',
  'evt-4': 'hot',
  'evt-5': 'bakery',
  'evt-6': 'cold',
  'evt-7': 'meat',
};

const records = [
  ...RECENT_LOSS_EVENTS.map((event) => ({
    ...event,
    isoDate: `2024-12-${event.date.split(' ')[0].padStart(2, '0')}`,
    productGroupId: productGroups[event.id],
  })),
  ...(TODAY_PILOT_EVENT ? [{ ...TODAY_PILOT_EVENT, isoDate: TODAY_PILOT.date, productGroupId: 'hot' }] : []),
].map((event) => ({
  ...event,
  categoryId: LOSS_CATEGORIES.find((category) => category.name === event.lossCategory)?.id ?? '',
}));

export function stationEventsFor({ facilityId, productGroupId, dateRange }: {
  facilityId: string;
  productGroupId: string;
  dateRange: string;
}) {
  const period = stationPeriods[dateRange.replace(/^1 /, '01 ')];
  if (facilityId !== TODAY_PILOT.facilityId || !period) return [];
  return records.filter((event) => {
    if (productGroupId !== 'all' && event.productGroupId !== productGroupId) return false;
    return event.isoDate >= period.start && event.isoDate <= period.end;
  });
}

export const sumEventKg = (rows: ReturnType<typeof stationEventsFor>) =>
  rows.reduce((sum, row) => sum + row.quantityKg, 0);
