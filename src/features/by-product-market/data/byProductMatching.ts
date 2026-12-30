import type { ByProductStream, DemoBuyerProfile } from '@/shared/types';

export type MatchStatus = 'met' | 'missing' | 'unmet';

interface MatchCondition {
  label: string;
  required: string;
  offered: string;
  status: MatchStatus;
  followUp?: string;
}

const numberFormat = new Intl.NumberFormat('tr-TR');

function normalizeLabel(value: string) {
  return value.trim().toLocaleLowerCase('tr-TR');
}

export function formatWeeklyQuantity(kg: number | null) {
  return kg === null ? 'Miktar bilinmiyor' : `${numberFormat.format(kg)} kg/hafta`;
}

export function compareByProduct(stream: ByProductStream, buyer: DemoBuyerProfile) {
  const quantity = stream.weeklyQuantityKg;
  const conditions: MatchCondition[] = [
    {
      label: 'Yan ürün türü',
      required: buyer.material,
      offered: stream.material,
      status: normalizeLabel(stream.material) === normalizeLabel(buyer.material) ? 'met' : 'unmet',
    },
    {
      label: 'Haftalık miktar',
      required: `En az ${formatWeeklyQuantity(buyer.minimumWeeklyKg)}`,
      offered: formatWeeklyQuantity(quantity),
      status: quantity === null ? 'missing' : quantity >= buyer.minimumWeeklyKg ? 'met' : 'unmet',
      followUp: 'Haftalık miktarı tartım kayıtlarından doğrulayın.',
    },
    {
      label: 'Teslim sıklığı',
      required: buyer.frequency,
      offered: stream.frequency,
      status: stream.frequency === buyer.frequency ? 'met' : 'unmet',
    },
    {
      label: 'Kabul bölgesi',
      required: buyer.regions.join(', '),
      offered: stream.facility.region,
      status: buyer.regions.some((region) => normalizeLabel(region) === normalizeLabel(stream.facility.region)) ? 'met' : 'unmet',
    },
  ];

  const maximum = buyer.maximumMoisturePercent;
  if (maximum !== undefined) {
    const moisture = stream.moisturePercent;
    const limit = `%${numberFormat.format(maximum)}`;
    conditions.push({
      label: 'Nem oranı',
      required: `En çok ${limit}`,
      offered: moisture === null ? 'Ölçüm yok' : `%${numberFormat.format(moisture)}`,
      status: moisture === null ? 'missing' : moisture <= maximum ? 'met' : 'unmet',
      followUp: `Nem oranını ölçün ve ${limit} üst sınırıyla karşılaştırın.`,
    });
  }

  // A known blocker rules out the profile even when another condition needs more data.
  let status: MatchStatus = 'met';
  if (conditions.some((condition) => condition.status === 'unmet')) {
    status = 'unmet';
  } else if (conditions.some((condition) => condition.status === 'missing')) {
    status = 'missing';
  }

  return { buyer, conditions, status };
}
