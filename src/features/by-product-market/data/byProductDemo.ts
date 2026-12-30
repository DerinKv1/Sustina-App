import type { ByProductStream, DemoBuyerProfile } from '@/shared/types';

const demoFacility = { name: 'Bursa Meyve İşleme Tesisi', region: 'Bursa' };

export const DEMO_LOSS_RECORD_STREAM: ByProductStream = {
  id: 'meyve-posasi-ana-akis',
  sourceRecordId: 'YP-001',
  name: 'Ana üretimden meyve posası',
  material: 'Meyve posası',
  facility: demoFacility,
  weeklyQuantityKg: 120,
  frequency: 'Haftalık',
  moisturePercent: null,
};

export const DEMO_BY_PRODUCT_STREAMS: ByProductStream[] = [
  DEMO_LOSS_RECORD_STREAM,
  {
    ...DEMO_LOSS_RECORD_STREAM,
    id: 'meyve-posasi-kucuk-akis',
    sourceRecordId: undefined,
    name: 'Küçük partiden meyve posası',
    weeklyQuantityKg: 20,
    moisturePercent: 65,
  },
  {
    id: 'kahve-telvesi',
    sourceRecordId: 'YP-002',
    name: 'Servisten ayrılan kahve telvesi',
    material: 'Kahve telvesi',
    facility: { name: 'Bursa Servis Tesisi', region: 'Bursa' },
    weeklyQuantityKg: 45,
    frequency: 'Haftalık',
    moisturePercent: null,
  },
  {
    id: 'maslak-kahve-telvesi',
    sourceRecordId: 'YP-004',
    name: 'Maslak mutfağından ayrılan kahve telvesi',
    material: 'Kahve telvesi',
    facility: { id: 'maslak', name: 'Merkez Üretim Mutfağı - Maslak', region: 'İstanbul' },
    weeklyQuantityKg: 40,
    frequency: 'Haftalık',
    moisturePercent: null,
  },
  {
    id: 'sebze-artiklari',
    sourceRecordId: 'YP-003',
    name: 'Hazırlık hattından sebze artıkları',
    material: 'Sebze artığı',
    facility: { name: 'Bursa Sebze Hazırlık Tesisi', region: 'Bursa' },
    weeklyQuantityKg: 90,
    frequency: 'Haftalık',
    moisturePercent: null,
  },
];

export function demoStreamForFacility(facilityId: string) {
  return DEMO_BY_PRODUCT_STREAMS.find((stream) => stream.facility.id === facilityId && stream.sourceRecordId);
}

export const DEMO_BUYER_PROFILES: DemoBuyerProfile[] = [
  {
    id: 'lif-hammaddesi',
    name: 'Lif hammaddesi üreticisi',
    material: 'Meyve posası',
    regions: ['Bursa'],
    frequency: 'Haftalık',
    minimumWeeklyKg: 80,
    maximumMoisturePercent: 70,
  },
  {
    id: 'posa-isleme',
    name: 'Posa işleme tesisi',
    material: 'Meyve posası',
    regions: ['Bursa', 'Yalova'],
    frequency: 'Haftalık',
    minimumWeeklyKg: 100,
  },
  {
    id: 'endustriyel-isleme',
    name: 'Endüstriyel hammadde işleyicisi',
    material: 'Meyve posası',
    regions: ['Bursa'],
    frequency: 'Haftalık',
    minimumWeeklyKg: 200,
  },
  {
    id: 'kahve-biyomalzeme',
    name: 'Biyomalzeme üreticisi',
    material: 'Kahve telvesi',
    regions: ['İstanbul'],
    frequency: 'Haftalık',
    minimumWeeklyKg: 30,
  },
  {
    id: 'kahve-endustriyel',
    name: 'Endüstriyel kahve telvesi işleyicisi',
    material: 'Kahve telvesi',
    regions: ['İstanbul'],
    frequency: 'Haftalık',
    minimumWeeklyKg: 80,
  },
];
