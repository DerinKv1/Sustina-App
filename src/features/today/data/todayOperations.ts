import { SHIFTS, TODAY_HOURLY_LOSS } from '@/shared/data/mockData';

export const TODAY_PILOT = {
  facilityId: 'maslak',
  date: '2024-10-24',
};

const kgFormatter = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
export const formatTodayKg = (kg: number) => `${kgFormatter.format(kg)} kg`;

const shiftForHour = (hour: string) => SHIFTS.find((shift) => {
  if (shift.id === 'all') return false;
  if (shift.startTime < shift.endTime) return hour >= shift.startTime && hour < shift.endTime;
  return hour >= shift.startTime || hour < shift.endTime;
});

const measurements = TODAY_HOURLY_LOSS.map(({ hour, actualKg, thresholdKg }) => ({
  hour,
  actualKg,
  thresholdKg,
  date: new Date(`${TODAY_PILOT.date}T${hour}:00+03:00`),
  shiftId: shiftForHour(hour)?.id,
}));

const peak = measurements.find(({ actualKg, thresholdKg }) => actualKg > thresholdKg);

// The pilot fixture links the measured exceedance to a synthetic station event.
export const TODAY_PILOT_EVENT = peak ? {
  id: 'today-demo-threshold',
  date: '24 Eki 2024',
  time: peak.hour,
  product: 'Sıcak yemek',
  lossCategory: 'Aşırı Üretim',
  quantityKg: peak.actualKg,
  possibleCause: 'Öğle servisi için fazla parti üretimi (demo)',
  stationId: 'hazirlik',
  shiftId: peak.shiftId ?? '',
} : null;

export function selectTodayOperations(facilityId: string, shiftId: string) {
  const rows = facilityId === TODAY_PILOT.facilityId
    ? measurements.filter((point) => shiftId === 'all' || point.shiftId === shiftId)
    : [];
  const exceedances = rows.filter(({ actualKg, thresholdKg }) => actualKg > thresholdKg);
  return {
    rows,
    exceedances,
    totalKg: rows.reduce((sum, row) => sum + row.actualKg, 0),
    peak: rows.reduce<(typeof rows)[number] | null>((best, row) => !best || row.actualKg > best.actualKg ? row : best, null),
  };
}
