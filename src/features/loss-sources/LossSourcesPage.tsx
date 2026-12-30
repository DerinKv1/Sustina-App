import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { Building2, Calendar, ChevronDown, Download, Layers } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { LineSparkline } from '@/shared/charts/sparkline';
import { useApp } from '@/app/AppContext';
import { LOSS_DATE_RANGES, LOSS_DEMO_REFERENCE_DATE } from '@/shared/data/lossAnalytics';
import { FACILITIES, PRODUCT_GROUPS } from '@/shared/data/mockData';
import { FacilityByProductCard } from '@/shared/components/FacilityByProductCard';
import { Reveal } from '@/shared/components/Reveal';
import { LossDistributionChart } from '@/features/loss-sources/components/LossDistributionChart';
import { LossCount, LossKpiCard } from '@/shared/components/LossKpiCard';
import { LossParetoChart } from '@/features/loss-sources/components/LossParetoChart';
import { LossTrendChart, formatLossDate, formatTonnes } from '@/shared/components/LossTrendChart';

type Analytics = ReturnType<typeof useApp>['lossAnalytics'];
type Category = Analytics['categories'][number];

const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const signedPercent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const signedNumber = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3, signDisplay: 'exceptZero' });
const signedPoints = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const lira = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const scopeFocus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-focus';
const panel = 'sustina-panel min-w-0 rounded-2xl border border-slate-200 bg-white';

function formatShare(value: number) {
  return percent.format(value / 100);
}

function relativeChange(current: number, previous: number | null) {
  if (previous === null) return 'Önceki dönem verisi yok';
  if (previous === 0) return current > 0 ? 'Yeni artış' : 'Değişim yok';
  return signedPercent.format((current - previous) / previous);
}

function tone(change: number | null) {
  if (change === null || change === 0) return 'text-chart-label';
  return change > 0 ? 'text-chart-negative' : 'text-chart-positive';
}

const selectClass = `block min-h-8 w-full min-w-0 cursor-pointer rounded-sm bg-transparent text-sm font-semibold text-slate-800 ${scopeFocus}`;
const filterClass = 'flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 hover:bg-slate-100 motion-safe:transition-colors';

export function LossSourcesPage() {
  const { filterState, updateFilter, lossAnalytics, createReport } = useApp();
  const [granularity, setGranularity] = useState<'daily' | 'weekly'>('daily');
  const [expanded, setExpanded] = useState<{ scope: string; id: string } | null>(null);
  const detailButtons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<string | null>(null);
  const reduceMotion = useReducedMotion();
  const {
    range, previousRange, hasData, categories, daily, totalLossKg, previousTotalLossKg, lossRatePercent,
    previousLossRatePercent, totalFinancialImpactTry, largestCategory, fastestIncreasingCategory, thresholdCategory,
  } = lossAnalytics;
  const chartScope = `${filterState.facilityId}/${filterState.productGroupId}/${range.start}/${range.end}`;
  const expandedId = expanded?.scope === chartScope ? expanded.id : null;
  useLayoutEffect(() => {
    if (!expandedId || pendingFocus.current !== expandedId) return;
    pendingFocus.current = null;
    const button = detailButtons.current.get(expandedId);
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'center', inline: 'nearest' });
  }, [expanded, expandedId, reduceMotion]);

  const openFromPareto = (id: string) => {
    pendingFocus.current = id;
    setExpanded({ scope: chartScope, id });
  };
  const rateDelta = lossRatePercent === null || previousLossRatePercent === null ? null : lossRatePercent - previousLossRatePercent;
  const volumeDelta = previousTotalLossKg === null ? null : totalLossKg - previousTotalLossKg;
  const totals = daily.map(({ date, totalLossKg: value }) => ({ date, value }));
  const rates = daily.every(({ lossRatePercent }) => lossRatePercent !== null)
    ? daily.map(({ date, lossRatePercent }) => ({ date, value: lossRatePercent ?? 0 })) : [];
  const categorySeries = (category: Category | null) => category
    ? daily.map(({ date, categoryLossKg }) => ({ date, value: categoryLossKg[category.id] ?? 0 })) : [];
  const formatRange = ({ start, end }: Analytics['range']) => `${formatLossDate(start)} – ${formatLossDate(end, true)}`;
  const normalizedDateRange = filterState.dateRange.replace(/^1 /, '01 ');
  const dateRange = LOSS_DATE_RANGES.find((option) => option === normalizedDateRange) ?? LOSS_DATE_RANGES[0];

  const handleDownload = () => {
    createReport({
      name: `Kayıp Kaynakları Analizi (${filterState.dateRange})`,
      reportType: 'Kayıp Kaynakları',
      dateRange: filterState.dateRange,
      facility: FACILITIES.find((f) => f.id === filterState.facilityId)?.name || 'Maslak',
      format: 'CSV',
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-8">
      <section className="space-y-4" data-purpose="page-header">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 lg:text-3xl">Kayıp Kaynakları</h1>
            <p className="mt-1 text-sm text-chart-label">Kayıpları karşılaştırın, en büyük kaynakları ve kök nedenlerini inceleyin.</p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-chart-label">Demo verisi · Son kayıt {formatLossDate(LOSS_DEMO_REFERENCE_DATE, true)}</span>
        </div>
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs sm:grid-cols-2 xl:grid-cols-[1.25fr_1.15fr_1fr_auto]" data-purpose="filter-bar">
          <label className={filterClass}>
            <Building2 className="size-4 shrink-0 text-brand" aria-hidden="true" />
            <span className="block min-w-0 flex-1"><span className="block text-xs font-medium text-chart-label">Tesis</span>
              <select className={selectClass} value={filterState.facilityId} onChange={(event) => updateFilter('facilityId', event.target.value)}>
                {FACILITIES.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </span>
          </label>
          <label className={filterClass}>
            <Calendar className="size-4 shrink-0 text-brand" aria-hidden="true" />
            <span className="block min-w-0 flex-1"><span className="block text-xs font-medium text-chart-label">Tarih Aralığı</span>
              <select className={selectClass} value={dateRange} onChange={(event) => updateFilter('dateRange', event.target.value)}>
                {LOSS_DATE_RANGES.map((range) => <option key={range} value={range}>{range}</option>)}
              </select>
            </span>
          </label>
          <label className={filterClass}>
            <Layers className="size-4 shrink-0 text-brand" aria-hidden="true" />
            <span className="block min-w-0 flex-1"><span className="block text-xs font-medium text-chart-label">Ürün Grubu</span>
              <select className={selectClass} value={filterState.productGroupId} onChange={(event) => updateFilter('productGroupId', event.target.value)}>
                {PRODUCT_GROUPS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </span>
          </label>
          <button onClick={handleDownload} className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 self-center rounded-xl bg-brand px-4 py-2.5 text-xs font-semibold text-white shadow-2xs hover:bg-brand-hover active:bg-brand-ink motion-safe:transition-colors ${scopeFocus}`} type="button">
            <Download className="size-4" aria-hidden="true" /> CSV raporu oluştur
          </button>
        </div>
        <p className="text-xs text-chart-label" role="status">Seçili dönem: {formatRange(range)} <span aria-hidden="true">·</span> Önceki dönem: {formatRange(previousRange)}</p>
      </section>

      <Reveal as="section" kind="metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Kayıp göstergeleri" data-purpose="kpi-metrics-row">
        <LossKpiCard key={`total/${chartScope}`} label="Toplam Kayıp" value={hasData ? totalLossKg : null} format={formatTonnes}
          detail={hasData ? `${relativeChange(totalLossKg, previousTotalLossKg)}${previousTotalLossKg === null ? '' : ' · Önceki döneme göre'}` : 'Seçili dönemde ölçüm yok'}
          detailColor={tone(volumeDelta)} color="var(--chart-line-primary)" data={totals} />
        <LossKpiCard key={`rate/${chartScope}`} label="Kayıp Oranı" value={lossRatePercent} format={formatShare}
          detail={lossRatePercent === null ? 'İşlenen miktar mevcut değil' : rateDelta === null ? 'İşlenen miktara göre · Önceki dönem verisi yok' : `İşlenen miktara göre · ${signedPoints.format(rateDelta)} puan`}
          detailColor={tone(rateDelta)} color="var(--chart-line-secondary)" data={rates} />
        <LossKpiCard key={`largest/${chartScope}`} label="En Büyük Kayıp Kaynağı" category={largestCategory?.name}
          value={largestCategory?.lossKg ?? null} format={formatTonnes}
          detail={largestCategory ? `${formatShare(largestCategory.percentage)} toplam pay` : hasData ? 'Seçili dönemde kayıp yok' : 'Seçili dönemde ölçüm yok'}
          color={largestCategory?.color ?? 'var(--chart-1)'} data={categorySeries(largestCategory)} />
        <LossKpiCard key={`growth/${chartScope}`} label="En Hızlı Artan Kayıp"
          category={fastestIncreasingCategory?.name ?? (previousTotalLossKg !== null ? 'Artış yok' : undefined)}
          value={fastestIncreasingCategory?.changeKg ?? null}
          format={(kg) => `${signedNumber.format(kg / 1000)} ton`} formatPoint={formatTonnes}
          detail={fastestIncreasingCategory
            ? `${fastestIncreasingCategory.changePercent === null ? 'Yeni artış' : signedPercent.format(fastestIncreasingCategory.changePercent / 100)} · Önceki döneme göre`
            : previousTotalLossKg === null ? 'Önceki dönem verisi yok' : 'Önceki döneme göre'}
          detailColor={tone(fastestIncreasingCategory?.changeKg ?? null)}
          color={fastestIncreasingCategory?.color ?? 'var(--chart-5)'} data={categorySeries(fastestIncreasingCategory)} />
      </Reveal>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" data-purpose="charts-analysis-grid">
        <LossDistributionChart categories={categories} totalTon={totalLossKg / 1000} />
        <LossParetoChart key={chartScope} categories={categories} threshold={thresholdCategory} onOpenCategory={openFromPareto} />
      </div>

      <LossTrendChart categories={categories} rows={lossAnalytics[granularity]} granularity={granularity} setGranularity={setGranularity} scope={chartScope} />

      <section className={`${panel} @container overflow-hidden`} aria-labelledby="loss-detail-heading" data-purpose="details-breakdown-table">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="loss-detail-heading" className="text-base font-bold text-chart-foreground">Kayıp Kaynakları Detayı</h2>
            <p className="mt-0.5 text-xs text-chart-label">Dönemleri ve kök nedeni karşılaştırmak için bir kaynak seçin.</p>
          </div>
          {categories.length > 0 && <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-chart-label">{categories.length} kategori</span>}
        </div>
        {categories.length ? (
          <Reveal kind="table" role="region" aria-labelledby="loss-detail-heading" tabIndex={0} className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-app-focus">
            <table className="w-full min-w-[34rem] border-collapse text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/75 text-chart-label">
                <tr>
                  <th scope="col" className="px-5 py-3">Kayıp Kaynağı</th>
                  <th scope="col" className="px-4 py-3 text-right">Miktar</th>
                  <th scope="col" className="px-4 py-3 text-right">Maliyet Etkisi</th>
                  <th scope="col" className="px-4 py-3">Dönem Değişimi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((category) => {
                  const isOpen = expandedId === category.id;
                  const detailId = `loss-detail-${category.id}`;
                  const series = categorySeries(category);
                  return (
                    <Fragment key={category.id}>
                      <tr className={`hover:bg-slate-50/70 motion-safe:transition-colors ${isOpen ? 'bg-slate-50' : ''}`}>
                        <th scope="row" className="px-5 py-3.5 font-bold text-chart-foreground">
                          <button type="button" aria-expanded={isOpen} aria-controls={detailId}
                            ref={(node) => { if (node) detailButtons.current.set(category.id, node); else detailButtons.current.delete(category.id); }}
                            onClick={() => setExpanded(isOpen ? null : { scope: chartScope, id: category.id })}
                            className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-md text-left hover:text-brand-ink ${scopeFocus}`}>
                            <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: category.color }} aria-hidden="true" />
                            {category.name}
                            <ChevronDown aria-hidden="true" className={`size-3.5 shrink-0 text-chart-label motion-safe:transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                          </button>
                        </th>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums">{formatTonnes(category.lossKg)}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums">{lira.format(category.financialImpactTry)}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            {daily.length > 1 && (
                              <div aria-hidden="true" className="shrink-0">
                                <LineSparkline data={series} dataKey="value" width={52} height={22} color={category.color} animate={!reduceMotion} interactive={false} />
                              </div>
                            )}
                            <div className={`whitespace-nowrap tabular-nums ${tone(category.changeKg)}`}>
                              {category.changeKg !== null && <p className="font-semibold">{signedNumber.format(category.changeKg / 1000)} ton</p>}
                              <p>{relativeChange(category.lossKg, category.previousLossKg)}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr id={detailId} hidden={!isOpen}>
                        <td colSpan={4} className="bg-slate-50/80 p-0">
                          {isOpen && <div className="sticky left-0 w-[100cqw] max-w-full space-y-4 px-5 py-4">
                            <dl className="grid grid-cols-2 gap-3 tabular-nums">
                              <div>
                                <dt className="font-semibold text-chart-label">Seçili dönem</dt>
                                <dd className="mt-1 text-base font-bold">{formatTonnes(category.lossKg)}</dd>
                                <dd className="mt-1 text-chart-label">{formatRange(range)}</dd>
                              </div>
                              <div>
                                <dt className="font-semibold text-chart-label">Önceki dönem</dt>
                                <dd className="mt-1 text-base font-bold">{category.previousLossKg === null ? 'Veri yok' : formatTonnes(category.previousLossKg)}</dd>
                                <dd className="mt-1 text-chart-label">{formatRange(previousRange)}</dd>
                              </div>
                            </dl>
                            <p className="text-chart-label">
                              Kategori payı <strong className="text-chart-foreground">{formatShare(category.percentage)}</strong>
                              <span aria-hidden="true"> · </span>Kümülatif pay <strong className="text-chart-foreground">{formatShare(category.cumulativePercent)}</strong>
                            </p>
                            {series.length > 1 && <div className="border-t border-slate-200 pt-3">
                              <p className="mb-2 font-semibold text-chart-label">Günlük kayıp trendi</p>
                              <div aria-hidden="true"><LineSparkline data={series} dataKey="value" height={44} color={category.color} animate={!reduceMotion} interactive={false} /></div>
                            </div>}
                            <div className="border-t border-slate-200 pt-3">
                              <p className="font-semibold text-chart-foreground">Demo kök neden</p>
                              <p className="mt-1 leading-relaxed text-chart-label">{category.rootCause}</p>
                            </div>
                          </div>}
                        </td>
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </Reveal>
        ) : <p className="px-5 py-8 text-center text-sm text-chart-label">Bu filtreler için kayıp ölçümü bulunamadı.</p>}
        {hasData && <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3 text-xs text-chart-label">
          <span>Toplam Kayıp <strong className="ml-1 text-chart-foreground tabular-nums"><LossCount value={totalLossKg} format={formatTonnes} /></strong></span>
          <span>Toplam Maliyet Etkisi <strong className="ml-1 text-chart-foreground tabular-nums"><LossCount value={totalFinancialImpactTry} format={(value) => lira.format(value)} /></strong></span>
        </div>}
      </section>

      <FacilityByProductCard showDraftAction />
    </div>
  );
}
