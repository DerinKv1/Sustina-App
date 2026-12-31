/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareByProduct, formatWeeklyQuantity } from '@/features/by-product-market/data/byProductMatching';
import type { ByProductStream, DemoBuyerProfile } from '@/shared/types';

function makeStream(overrides: Partial<ByProductStream> = {}): ByProductStream {
  return {
    id: 'stream-1',
    name: 'Meyve posası akışı',
    material: 'Meyve posası',
    facility: { id: 'maslak', name: 'Maslak', region: 'İstanbul' },
    weeklyQuantityKg: 120,
    frequency: 'Haftalık',
    moisturePercent: 65,
    ...overrides,
  };
}

function makeBuyer(overrides: Partial<DemoBuyerProfile> = {}): DemoBuyerProfile {
  return {
    id: 'buyer-1',
    name: 'Demo Alıcı',
    material: 'Meyve posası',
    regions: ['İstanbul', 'Kocaeli'],
    frequency: 'Haftalık',
    minimumWeeklyKg: 100,
    maximumMoisturePercent: 70,
    ...overrides,
  };
}

test('formatWeeklyQuantity handles null, zero, grouping, and decimal formatting', () => {
  assert.equal(formatWeeklyQuantity(null), 'Miktar bilinmiyor');
  assert.equal(formatWeeklyQuantity(0), '0 kg/hafta');
  assert.equal(formatWeeklyQuantity(120), '120 kg/hafta');
  assert.equal(formatWeeklyQuantity(1250), '1.250 kg/hafta');
  assert.equal(formatWeeklyQuantity(12.5), '12,5 kg/hafta');
});

test('compareByProduct returns met on exact boundaries including zero moisture limit', () => {
  const buyer = makeBuyer({ minimumWeeklyKg: 120, maximumMoisturePercent: 65 });
  const stream = makeStream({ weeklyQuantityKg: 120, moisturePercent: 65 });
  const result = compareByProduct(stream, buyer);

  assert.equal(result.buyer, buyer);
  assert.equal(result.status, 'met');
  assert.deepEqual(result.conditions, [
    {
      label: 'Yan ürün türü',
      required: 'Meyve posası',
      offered: 'Meyve posası',
      status: 'met',
    },
    {
      label: 'Haftalık miktar',
      required: 'En az 120 kg/hafta',
      offered: '120 kg/hafta',
      status: 'met',
      followUp: 'Haftalık miktarı tartım kayıtlarından doğrulayın.',
    },
    {
      label: 'Teslim sıklığı',
      required: 'Haftalık',
      offered: 'Haftalık',
      status: 'met',
    },
    {
      label: 'Kabul bölgesi',
      required: 'İstanbul, Kocaeli',
      offered: 'İstanbul',
      status: 'met',
    },
    {
      label: 'Nem oranı',
      required: 'En çok %65',
      offered: '%65',
      status: 'met',
      followUp: 'Nem oranını ölçün ve %65 üst sınırıyla karşılaştırın.',
    },
  ]);

  const dryBuyer = makeBuyer({ maximumMoisturePercent: 0 });
  const dryStream = makeStream({ moisturePercent: 0 });
  const dryResult = compareByProduct(dryStream, dryBuyer);

  assert.equal(dryResult.status, 'met');
  assert.equal(dryResult.conditions.length, 5);
  assert.deepEqual(dryResult.conditions[4], {
    label: 'Nem oranı',
    required: 'En çok %0',
    offered: '%0',
    status: 'met',
    followUp: 'Nem oranını ölçün ve %0 üst sınırıyla karşılaştırın.',
  });
});

test('compareByProduct omits moisture condition when buyer has no moisture limit', () => {
  const buyer = makeBuyer({ maximumMoisturePercent: undefined });
  const stream = makeStream({ moisturePercent: null });
  const result = compareByProduct(stream, buyer);

  assert.equal(result.status, 'met');
  assert.equal(result.conditions.length, 4);
  assert.equal(result.conditions.some((condition) => condition.label === 'Nem oranı'), false);
});

test('compareByProduct returns missing when quantity or moisture is null without blockers', () => {
  const buyer = makeBuyer();

  const missingQuantity = compareByProduct(makeStream({ weeklyQuantityKg: null }), buyer);
  assert.equal(missingQuantity.status, 'missing');
  assert.deepEqual(missingQuantity.conditions[1], {
    label: 'Haftalık miktar',
    required: 'En az 100 kg/hafta',
    offered: 'Miktar bilinmiyor',
    status: 'missing',
    followUp: 'Haftalık miktarı tartım kayıtlarından doğrulayın.',
  });
  assert.equal(missingQuantity.conditions[4].status, 'met');

  const missingMoisture = compareByProduct(makeStream({ moisturePercent: null }), buyer);
  assert.equal(missingMoisture.status, 'missing');
  assert.equal(missingMoisture.conditions[1].status, 'met');
  assert.deepEqual(missingMoisture.conditions[4], {
    label: 'Nem oranı',
    required: 'En çok %70',
    offered: 'Ölçüm yok',
    status: 'missing',
    followUp: 'Nem oranını ölçün ve %70 üst sınırıyla karşılaştırın.',
  });

  const missingBoth = compareByProduct(makeStream({ weeklyQuantityKg: null, moisturePercent: null }), buyer);
  assert.equal(missingBoth.status, 'missing');
  assert.equal(missingBoth.conditions[1].status, 'missing');
  assert.equal(missingBoth.conditions[4].status, 'missing');
});

test('compareByProduct returns unmet for quantity, frequency, region, moisture, and material blockers', () => {
  const buyer = makeBuyer();

  const zeroQuantity = compareByProduct(makeStream({ weeklyQuantityKg: 0 }), buyer);
  assert.equal(zeroQuantity.status, 'unmet');
  assert.equal(zeroQuantity.conditions[1].offered, '0 kg/hafta');
  assert.equal(zeroQuantity.conditions[1].status, 'unmet');

  const lowQuantity = compareByProduct(makeStream({ weeklyQuantityKg: 99 }), buyer);
  assert.equal(lowQuantity.status, 'unmet');
  assert.equal(lowQuantity.conditions[1].offered, '99 kg/hafta');
  assert.equal(lowQuantity.conditions[1].status, 'unmet');

  const frequencyMismatch = compareByProduct(makeStream({ frequency: 'Aylık' }), buyer);
  assert.equal(frequencyMismatch.status, 'unmet');
  assert.deepEqual(frequencyMismatch.conditions[2], {
    label: 'Teslim sıklığı',
    required: 'Haftalık',
    offered: 'Aylık',
    status: 'unmet',
  });

  const regionMismatch = compareByProduct(
    makeStream({ facility: { id: 'izmir', name: 'İzmir', region: 'İzmir' } }),
    buyer,
  );
  assert.equal(regionMismatch.status, 'unmet');
  assert.deepEqual(regionMismatch.conditions[3], {
    label: 'Kabul bölgesi',
    required: 'İstanbul, Kocaeli',
    offered: 'İzmir',
    status: 'unmet',
  });

  const emptyRegions = compareByProduct(makeStream(), makeBuyer({ regions: [] }));
  assert.equal(emptyRegions.status, 'unmet');
  assert.deepEqual(emptyRegions.conditions[3], {
    label: 'Kabul bölgesi',
    required: '',
    offered: 'İstanbul',
    status: 'unmet',
  });

  const highMoisture = compareByProduct(makeStream({ moisturePercent: 70.1 }), buyer);
  assert.equal(highMoisture.status, 'unmet');
  assert.deepEqual(highMoisture.conditions[4], {
    label: 'Nem oranı',
    required: 'En çok %70',
    offered: '%70,1',
    status: 'unmet',
    followUp: 'Nem oranını ölçün ve %70 üst sınırıyla karşılaştırın.',
  });

  const materialMismatch = compareByProduct(makeStream({ material: 'Kahve telvesi' }), buyer);
  assert.equal(materialMismatch.status, 'unmet');
  assert.deepEqual(materialMismatch.conditions[0], {
    label: 'Yan ürün türü',
    required: 'Meyve posası',
    offered: 'Kahve telvesi',
    status: 'unmet',
  });
});

test('compareByProduct prioritizes unmet blockers over missing data', () => {
  const buyer = makeBuyer();

  const quantityMissingFrequencyUnmet = compareByProduct(
    makeStream({ weeklyQuantityKg: null, frequency: 'Aylık' }),
    buyer,
  );
  assert.equal(quantityMissingFrequencyUnmet.conditions[1].status, 'missing');
  assert.equal(quantityMissingFrequencyUnmet.conditions[2].status, 'unmet');
  assert.equal(quantityMissingFrequencyUnmet.status, 'unmet');

  const moistureMissingRegionUnmet = compareByProduct(
    makeStream({
      moisturePercent: null,
      facility: { id: 'bursa', name: 'Bursa', region: 'Bursa' },
    }),
    buyer,
  );
  assert.equal(moistureMissingRegionUnmet.conditions[3].status, 'unmet');
  assert.equal(moistureMissingRegionUnmet.conditions[4].status, 'missing');
  assert.equal(moistureMissingRegionUnmet.status, 'unmet');
});

test('compareByProduct trims and normalizes material and regions using Turkish casing', () => {
  const matched = compareByProduct(
    makeStream({
      material: '  MEYVE POSASI  ',
      facility: { id: 'ist', name: 'İstanbul', region: '  İSTANBUL  ' },
    }),
    makeBuyer({
      material: 'meyve posası',
      regions: ['  istanbul '],
    }),
  );
  assert.equal(matched.status, 'met');
  assert.equal(matched.conditions[0].status, 'met');
  assert.equal(matched.conditions[3].status, 'met');

  const dotlessMatched = compareByProduct(
    makeStream({
      material: 'ILIK POSA',
      facility: { id: 'isp', name: 'Isparta', region: 'ISPARTA' },
    }),
    makeBuyer({
      material: 'ılık posa',
      regions: ['ısparta'],
    }),
  );
  assert.equal(dotlessMatched.status, 'met');
  assert.equal(dotlessMatched.conditions[0].status, 'met');
  assert.equal(dotlessMatched.conditions[3].status, 'met');

  const dottedMismatch = compareByProduct(
    makeStream({
      facility: { id: 'ist', name: 'İstanbul', region: 'İSTANBUL' },
    }),
    makeBuyer({ regions: ['ıstanbul'] }),
  );
  assert.equal(dottedMismatch.status, 'unmet');
  assert.equal(dottedMismatch.conditions[3].status, 'unmet');

  const dotlessMismatch = compareByProduct(
    makeStream({
      facility: { id: 'isp', name: 'Isparta', region: 'ISPARTA' },
    }),
    makeBuyer({ regions: ['isparta'] }),
  );
  assert.equal(dotlessMismatch.status, 'unmet');
  assert.equal(dotlessMismatch.conditions[3].status, 'unmet');
});
