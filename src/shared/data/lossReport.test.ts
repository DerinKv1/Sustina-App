/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectLossAnalytics, type LossMeasurement } from '@/shared/data/lossAnalytics';
import { buildLossReport, lossReportCsv, type LossReportSnapshot } from '@/shared/data/lossReport';

const decemberMaslakFilters = {
  facilityId: 'maslak',
  productGroupId: 'all',
  dateRange: '01 – 31 Ara 2024',
};

function parseTurkishNumber(cell: string) {
  return Number(cell.replace(',', '.'));
}

test('buildLossReport clones range, preserves totals, strips extra category fields, and stays consistent', () => {
  const analytics = selectLossAnalytics(decemberMaslakFilters);
  const snapshot = buildLossReport(analytics, {
    facility: 'Maslak',
    productGroup: 'Tüm Ürün Grupları',
  });

  assert.equal(snapshot.facility, 'Maslak');
  assert.equal(snapshot.productGroup, 'Tüm Ürün Grupları');
  assert.deepEqual(snapshot.range, { start: '2024-12-01', end: '2024-12-31' });
  assert.equal(snapshot.hasData, true);
  assert.equal(snapshot.totalKg, analytics.totalLossKg);
  assert.equal(snapshot.ratePercent, analytics.lossRatePercent);
  assert.equal(snapshot.costTry, analytics.totalFinancialImpactTry);
  assert.equal(snapshot.categories.length, analytics.categories.length);

  for (const row of snapshot.categories) {
    assert.deepEqual(Object.keys(row).sort(), [
      'color',
      'financialImpactTry',
      'id',
      'lossKg',
      'name',
      'percentage',
    ]);
    assert.equal('rootCause' in row, false);
    assert.equal('previousLossKg' in row, false);
    assert.equal('cumulativePercent' in row, false);
    assert.equal('quantityTon' in row, false);
    assert.equal('trend' in row, false);
  }

  assert.equal(
    snapshot.categories.reduce((sum, row) => sum + row.lossKg, 0),
    snapshot.totalKg,
  );
  assert.equal(
    snapshot.categories.reduce((sum, row) => sum + row.financialImpactTry, 0),
    snapshot.costTry,
  );
  const totalShare = snapshot.categories.reduce((sum, row) => sum + row.percentage, 0);
  assert.ok(Math.abs(totalShare - 100) < 1e-9, `Expected percentage sum ~100, got ${totalShare}`);

  snapshot.range.start = '1999-01-01';
  snapshot.range.end = '1999-01-31';
  assert.deepEqual(analytics.range, { start: '2024-12-01', end: '2024-12-31' });
});

test('buildLossReport preserves empty state for a facility without measurements', () => {
  const analytics = selectLossAnalytics({ ...decemberMaslakFilters, facilityId: 'kartal' });
  const snapshot = buildLossReport(analytics, {
    facility: 'Kartal',
    productGroup: 'Tüm Ürün Grupları',
  });

  assert.equal(snapshot.hasData, false);
  assert.equal(snapshot.totalKg, 0);
  assert.equal(snapshot.ratePercent, null);
  assert.equal(snapshot.costTry, 0);
  assert.deepEqual(snapshot.categories, []);
  assert.deepEqual(snapshot.range, { start: '2024-12-01', end: '2024-12-31' });
  snapshot.range.start = '2000-01-01';
  assert.equal(analytics.range.start, '2024-12-01');
});

test('lossReportCsv formats non-empty snapshots with BOM, semicolon delimiter, CRLF, Turkish decimals, and consistent sums', () => {
  const analytics = selectLossAnalytics(decemberMaslakFilters);
  const snapshot = buildLossReport(analytics, {
    facility: 'Maslak',
    productGroup: 'Tüm Ürün Grupları',
  });
  const csv = lossReportCsv(snapshot);

  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.endsWith('\r\n'));

  const lines = csv.slice(1, -2).split('\r\n');
  for (const line of lines) {
    assert.equal(line.includes('\n'), false);
    assert.equal(line.includes('\r'), false);
  }

  assert.deepEqual(lines.slice(0, 11), [
    '"Kaynak";"Demo"',
    '"Tesis";"Maslak"',
    '"Ürün grubu";"Tüm Ürün Grupları"',
    '"Başlangıç";"2024-12-01"',
    '"Bitiş";"2024-12-31"',
    '"Ölçüm durumu";"Kayıt var"',
    `"Toplam kayıp (kg)";${snapshot.totalKg}`,
    `"Kayıp oranı (%)";${String(snapshot.ratePercent).replace('.', ',')}`,
    `"Tahmini maliyet (TRY)";${snapshot.costTry}`,
    '',
    '"Kategori";"Kayıp (kg)";"Pay (%)";"Tahmini maliyet (TRY)"',
  ]);

  assert.ok(lines[7].includes(','));
  assert.equal(lines[7].includes('.'), false);

  const dataLines = lines.slice(11);
  assert.equal(dataLines.length, snapshot.categories.length);

  let kgSum = 0;
  let shareSum = 0;
  let costSum = 0;
  dataLines.forEach((line, index) => {
    const category = snapshot.categories[index];
    const expectedShare = Math.round(category.percentage * 1000) / 1000;
    const expectedShareText = String(expectedShare).replace('.', ',');
    const parts = line.split(';');

    assert.equal(parts.length, 4);
    assert.equal(parts[0], `"${category.name}"`);
    assert.equal(parts[1], String(category.lossKg));
    assert.equal(parts[2], expectedShareText);
    assert.equal(parts[3], String(category.financialImpactTry));

    kgSum += parseTurkishNumber(parts[1]);
    shareSum += parseTurkishNumber(parts[2]);
    costSum += parseTurkishNumber(parts[3]);
  });

  assert.equal(kgSum, snapshot.totalKg);
  assert.equal(costSum, snapshot.costTry);
  assert.ok(Math.abs(shareSum - 100) < 0.01, `Expected rounded share sum ~100, got ${shareSum}`);

  const repeatingSnapshot: LossReportSnapshot = {
    ...snapshot,
    ratePercent: 10 / 3,
    categories: [
      {
        id: 'cat-1',
        name: 'Test Kategori',
        color: '#000000',
        lossKg: 100,
        percentage: 100 / 3,
        financialImpactTry: 500,
      },
    ],
  };
  const repeatingLines = lossReportCsv(repeatingSnapshot).slice(1, -2).split('\r\n');
  assert.equal(repeatingLines[7], `"Kayıp oranı (%)";${String(10 / 3).replace('.', ',')}`);
  assert.equal(repeatingLines[11], '"Test Kategori";100;33,333;500');
});

test('lossReportCsv writes empty numeric cells and zero category rows when hasData is false', () => {
  const analytics = selectLossAnalytics({ ...decemberMaslakFilters, facilityId: 'kartal' });
  const snapshot = buildLossReport(analytics, {
    facility: 'Kartal',
    productGroup: 'Tüm Ürün Grupları',
  });
  const lines = lossReportCsv(snapshot).slice(1, -2).split('\r\n');

  assert.deepEqual(lines, [
    '"Kaynak";"Demo"',
    '"Tesis";"Kartal"',
    '"Ürün grubu";"Tüm Ürün Grupları"',
    '"Başlangıç";"2024-12-01"',
    '"Bitiş";"2024-12-31"',
    '"Ölçüm durumu";"Veri yok"',
    '"Toplam kayıp (kg)";""',
    '"Kayıp oranı (%)";""',
    '"Tahmini maliyet (TRY)";""',
    '',
    '"Kategori";"Kayıp (kg)";"Pay (%)";"Tahmini maliyet (TRY)"',
  ]);
});

test('lossReportCsv distinguishes measured zero from missing data', () => {
  const oneDay: LossMeasurement[] = [{
    facilityId: 'maslak',
    productGroupId: 'hot',
    date: '2024-12-31',
    processedKg: 0,
    categoryLossKg: {},
  }];
  const analytics = selectLossAnalytics({ ...decemberMaslakFilters, productGroupId: 'hot' }, oneDay);
  const snapshot = buildLossReport(analytics, {
    facility: 'Maslak',
    productGroup: 'Sıcak Yemekler',
  });

  assert.equal(snapshot.hasData, true);
  assert.equal(snapshot.totalKg, 0);
  assert.equal(snapshot.ratePercent, null);
  assert.equal(snapshot.costTry, 0);
  assert.equal(snapshot.categories.length, 5);
  for (const row of snapshot.categories) {
    assert.equal(row.lossKg, 0);
    assert.equal(row.percentage, 0);
    assert.equal(row.financialImpactTry, 0);
  }

  const lines = lossReportCsv(snapshot).slice(1, -2).split('\r\n');
  assert.deepEqual(lines.slice(0, 11), [
    '"Kaynak";"Demo"',
    '"Tesis";"Maslak"',
    '"Ürün grubu";"Sıcak Yemekler"',
    '"Başlangıç";"2024-12-01"',
    '"Bitiş";"2024-12-31"',
    '"Ölçüm durumu";"Kayıt var"',
    '"Toplam kayıp (kg)";0',
    '"Kayıp oranı (%)";""',
    '"Tahmini maliyet (TRY)";0',
    '',
    '"Kategori";"Kayıp (kg)";"Pay (%)";"Tahmini maliyet (TRY)"',
  ]);
  assert.deepEqual(
    lines.slice(11),
    snapshot.categories.map((row) => `"${row.name}";0;0;0`),
  );

  const emptyCategoriesZero: LossReportSnapshot = {
    ...snapshot,
    categories: [],
  };
  const emptyZeroLines = lossReportCsv(emptyCategoriesZero).slice(1, -2).split('\r\n');
  assert.deepEqual(emptyZeroLines, [
    '"Kaynak";"Demo"',
    '"Tesis";"Maslak"',
    '"Ürün grubu";"Sıcak Yemekler"',
    '"Başlangıç";"2024-12-01"',
    '"Bitiş";"2024-12-31"',
    '"Ölçüm durumu";"Kayıt var"',
    '"Toplam kayıp (kg)";0',
    '"Kayıp oranı (%)";""',
    '"Tahmini maliyet (TRY)";0',
    '',
    '"Kategori";"Kayıp (kg)";"Pay (%)";"Tahmini maliyet (TRY)"',
  ]);
});

test('lossReportCsv neutralizes formula-like prefixes and escapes embedded double quotes', () => {
  const snapshot: LossReportSnapshot = {
    facility: '=SUM(A1)',
    productGroup: 'A "B"',
    range: { start: '2024-12-01', end: '2024-12-31' },
    hasData: true,
    totalKg: 0,
    ratePercent: null,
    costTry: 0,
    categories: [
      { id: 'c1', name: '=SUM(A1)', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c2', name: '+1', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c3', name: '@cmd', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c4', name: '-5', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c5', name: '  =foo', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c6', name: '\tfoo', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c7', name: 'A "B"', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c8', name: '=1+"a"', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c9', name: '  Maslak', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'c10', name: 'Maslak', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
    ],
  };

  const lines = lossReportCsv(snapshot).slice(1, -2).split('\r\n');
  assert.equal(lines[1], '"Tesis";"\'=SUM(A1)"');
  assert.equal(lines[2], '"Ürün grubu";"A ""B"""');
  assert.deepEqual(lines.slice(11), [
    '"\'=SUM(A1)";0;0;0',
    '"\'+1";0;0;0',
    '"\'@cmd";0;0;0',
    '"\'-5";0;0;0',
    '"\'  =foo";0;0;0',
    '"\'\tfoo";0;0;0',
    '"A ""B""";0;0;0',
    '"\'=1+""a""";0;0;0',
    '"  Maslak";0;0;0',
    '"Maslak";0;0;0',
  ]);

  const controlCharsSnapshot: LossReportSnapshot = {
    ...snapshot,
    categories: [
      { id: 'cr', name: '\rfoo', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
      { id: 'lf', name: '\nfoo', color: '#000', lossKg: 0, percentage: 0, financialImpactTry: 0 },
    ],
  };
  const controlCsv = lossReportCsv(controlCharsSnapshot);
  assert.ok(controlCsv.includes('"\'\rfoo";0;0;0\r\n'));
  assert.ok(controlCsv.includes('"\'\nfoo";0;0;0\r\n'));
});
