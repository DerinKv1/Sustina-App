import type { LossAnalytics } from '@/shared/data/lossAnalytics';

export function buildLossReport(analytics: LossAnalytics, filters: { facility: string; productGroup: string }) {
  return {
    ...filters,
    range: { ...analytics.range },
    hasData: analytics.hasData,
    totalKg: analytics.totalLossKg,
    ratePercent: analytics.lossRatePercent,
    costTry: analytics.totalFinancialImpactTry,
    categories: analytics.categories.map(({ id, name, color, lossKg, percentage, financialImpactTry }) => ({
      id, name, color, lossKg, percentage, financialImpactTry,
    })),
  };
}

export type LossReportSnapshot = ReturnType<typeof buildLossReport>;

export function lossReportCsv(snapshot: LossReportSnapshot) {
  const cell = (value: string | number | null) => {
    if (typeof value === 'number') return String(value).replace('.', ',');
    const text = value ?? '';
    const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const lines = [
    ['Kaynak', 'Demo'],
    ['Tesis', snapshot.facility],
    ['Ürün grubu', snapshot.productGroup],
    ['Başlangıç', snapshot.range.start],
    ['Bitiş', snapshot.range.end],
    ['Ölçüm durumu', snapshot.hasData ? 'Kayıt var' : 'Veri yok'],
    ['Toplam kayıp (kg)', snapshot.hasData ? snapshot.totalKg : null],
    ['Kayıp oranı (%)', snapshot.ratePercent],
    ['Tahmini maliyet (TRY)', snapshot.hasData ? snapshot.costTry : null],
    [],
    ['Kategori', 'Kayıp (kg)', 'Pay (%)', 'Tahmini maliyet (TRY)'],
    ...snapshot.categories.map((row) => [row.name, row.lossKg, Math.round(row.percentage * 1000) / 1000, row.financialImpactTry]),
  ];
  return '\uFEFF' + lines.map((line) => line.map(cell).join(';')).join('\r\n') + '\r\n';
}
