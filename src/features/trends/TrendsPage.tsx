import { useMemo, useState } from 'react';
import { ArrowRight, Download } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { curveLinear } from 'd3-shape';
import { Bar } from '@/shared/charts/bar';
import { BarChart } from '@/shared/charts/bar-chart';
import { BarYAxis } from '@/shared/charts/bar-y-axis';
import { Grid } from '@/shared/charts/grid';
import { Line, LineChart } from '@/shared/charts/line-chart';
import { ChartTooltip } from '@/shared/charts/tooltip';
import { XAxis } from '@/shared/charts/x-axis';
import { YAxis } from '@/shared/charts/y-axis';
import { useApp } from '@/app/AppContext';
import { LOSS_DATE_RANGES, type LossAnalytics } from '@/shared/data/lossAnalytics';
import { FACILITIES, PRODUCT_GROUPS } from '@/shared/data/mockData';
import { Reveal } from '@/shared/components/Reveal';
import { LossKpiCard } from '@/shared/components/LossKpiCard';
import { formatLossDate } from '@/shared/components/LossTrendChart';

const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const signed = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const kg = (value: number) => `${number.format(value)} kg`;
const signedKg = (value: number) => `${signed.format(value)} kg`;
const rate = (value: number) => percent.format(value / 100);
const amount = (value: number) => money.format(value);
const panel = 'sustina-panel min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5';
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700';
const dayMs = 86_400_000;

function addDays(date: string, days: number) {
  return new Date(Date.parse(date) + days * dayMs).toISOString().slice(0, 10);
}

function rangeLabel(range: { start: string; end: string }) {
  return range.start === range.end ? formatLossDate(range.start) : `${formatLossDate(range.start)} – ${formatLossDate(range.end)}`;
}

function comparisonBuckets(analytics: LossAnalytics, daysPerBucket: number) {
  const duration = (Date.parse(analytics.range.end) - Date.parse(analytics.range.start)) / dayMs + 1;
  const current = new Map(analytics.daily.map((point) => [point.date, point.totalLossKg]));
  const previous = new Map(analytics.comparisonDays.map((point) => [point.date, point.totalLossKg]));
  const sum = (series: Map<string, number>, start: string, length: number) => {
    let total = 0;
    for (let index = 0; index < length; index++) {
      const measurement = series.get(addDays(start, index));
      if (measurement === undefined) return null;
      total += measurement;
    }
    return total;
  };
  return Array.from({ length: Math.ceil(duration / daysPerBucket) }, (_, index) => {
    const offset = index * daysPerBucket;
    const length = Math.min(daysPerBucket, duration - offset);
    const start = addDays(analytics.range.start, offset);
    const previousStart = addDays(analytics.previousRange.start, offset);
    return {
      date: new Date(`${start}T12:00:00Z`),
      start,
      end: addDays(start, length - 1),
      previousStart,
      previousEnd: addDays(previousStart, length - 1),
      currentKg: sum(current, start, length),
      previousKg: sum(previous, previousStart, length),
    };
  });
}

export function TrendsPage() {
  const { navigateTo, filterState, updateFilter, lossAnalytics, createReport } = useApp();
  const reduced = useReducedMotion();
  const [selection, setSelection] = useState('');
  const weekly = filterState.timeGranularity !== 'gunluk';
  const { hasData, totalLossKg, previousTotalLossKg, lossRatePercent, previousLossRatePercent, totalFinancialImpactTry, daily, categories } = lossAnalytics;
  const buckets = useMemo(() => comparisonBuckets(lossAnalytics, weekly ? 7 : 1), [lossAnalytics, weekly]);
  const inspected = buckets.find(({ start }) => start === selection) ?? buckets.at(-1);
  const delta = previousTotalLossKg === null ? null : totalLossKg - previousTotalLossKg;
  const scope = [filterState.facilityId, filterState.productGroupId, filterState.dateRange].join('/');
  const chosenRange = LOSS_DATE_RANGES.find((option) => option === filterState.dateRange.replace(/^1 /, '01 ')) ?? LOSS_DATE_RANGES[0];
  const drivers = categories.flatMap((category) => category.changeKg === null ? [] : [{
    category: category.name, label: category.shortName, delta: category.changeKg,
  }]).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  function handleExport() {
    createReport({
      name: `Analiz ve Trendler Raporu (${chosenRange})`,
      reportType: 'Yönetici Özeti',
      dateRange: chosenRange,
      facility: FACILITIES.find(({ id }) => id === filterState.facilityId)?.name ?? 'Maslak',
      format: 'PDF',
    });
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-chart-foreground">Analiz &amp; Trendler</h1>
          <p className="mt-1 text-sm text-chart-label">Dönemleri karşılaştırın ve kayıp farkına hangi kategorilerin katkı yaptığını görün.</p>
        </div>
        <button type="button" onClick={handleExport} className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold hover:bg-slate-50 ${focus}`}>
          <Download className="size-4" aria-hidden="true" /> Rapor oluştur
        </button>
      </header>

      <section className={`${panel} grid gap-3 sm:grid-cols-3`} aria-label="Analiz filtreleri">
        <label className="text-xs font-semibold text-chart-label">Tesis
          <select className={`mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-chart-foreground ${focus}`}
            value={filterState.facilityId} onChange={(event) => updateFilter('facilityId', event.target.value)}>
            {FACILITIES.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-chart-label">Tarih aralığı
          <select className={`mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-chart-foreground ${focus}`}
            value={chosenRange} onChange={(event) => updateFilter('dateRange', event.target.value)}>
            {LOSS_DATE_RANGES.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-chart-label">Ürün grubu
          <select className={`mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-chart-foreground ${focus}`}
            value={filterState.productGroupId} onChange={(event) => updateFilter('productGroupId', event.target.value)}>
            {PRODUCT_GROUPS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <p className="text-xs text-chart-label sm:col-span-3">Demo verisi · Seçili dönem {rangeLabel(lossAnalytics.range)} · Önceki dönem {rangeLabel(lossAnalytics.previousRange)}</p>
      </section>

      <Reveal as="section" kind="metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Dönem göstergeleri">
        <LossKpiCard key={`loss/${scope}`} label="Toplam kayıp" value={hasData ? totalLossKg : null} format={kg} color="var(--chart-1)"
          detail={delta === null ? 'Karşılaştırılabilir dönem verisi yok' : `${signedKg(delta)} · Önceki döneme göre`}
          data={daily.map(({ date, totalLossKg: value }) => ({ date, value }))} />
        <LossKpiCard key={`rate/${scope}`} label="Kayıp oranı" value={lossRatePercent} format={rate} color="var(--chart-2)"
          detail={lossRatePercent !== null && previousLossRatePercent !== null ? `${signed.format(lossRatePercent - previousLossRatePercent)} yüzde puan` : 'İşlenen miktara göre'}
          data={daily.every(({ lossRatePercent }) => lossRatePercent !== null) ? daily.map(({ date, lossRatePercent }) => ({ date, value: lossRatePercent ?? 0 })) : []} />
        <LossKpiCard key={`cost/${scope}`} label="Tahmini maliyet etkisi" value={hasData ? totalFinancialImpactTry : null} format={amount}
          detail="Seçili dönemin demo maliyet hesabı" color="var(--chart-3)" data={[]} />
        <LossKpiCard key={`prev/${scope}`} label="Önceki dönem kaybı" value={previousTotalLossKg} format={kg}
          detail={previousTotalLossKg === null ? 'Karşılaştırılabilir dönem verisi yok' : rangeLabel(lossAnalytics.previousRange)}
          color="var(--chart-line-secondary)" data={[]} />
      </Reveal>

      <section className={panel} aria-labelledby="period-trend-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="period-trend-title" className="font-bold text-chart-foreground">Dönemsel Kayıp Trendi</h2>
            <p className="mt-1 text-xs text-chart-label">Dönem başlangıcından itibaren eşit uzunluktaki aralıklar · kg</p>
          </div>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="Zaman ölçeği">
            {(['gunluk', 'haftalik'] as const).map((option) => (
              <button type="button" key={option} aria-pressed={weekly === (option === 'haftalik')}
                onClick={() => { updateFilter('timeGranularity', option); setSelection(''); }}
                className={`min-h-9 cursor-pointer rounded-lg px-3 text-xs font-semibold ${focus} ${weekly === (option === 'haftalik') ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600'}`}>
                {option === 'gunluk' ? 'Günlük' : 'Haftalık'}
              </button>
            ))}
          </div>
        </div>
        {hasData ? <>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-chart-label">
            <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-5 border-b-2 border-chart-line-primary" />Seçili dönem</span>
            {previousTotalLossKg !== null && <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-5 border-b-2 border-dashed border-chart-line-secondary" />Önceki dönem</span>}
          </div>
          {previousTotalLossKg === null && <p className="mt-2 text-xs text-chart-label">Önceki dönem için karşılaştırılabilir ölçüm yok.</p>}
          <div className="mt-4 h-56 min-w-0 sm:h-64" data-period-chart>
            <LineChart data={buckets} style={{ height: '100%', aspectRatio: 'auto' }} margin={{ top: 16, right: 24, bottom: 34, left: 48 }}
              animationDuration={reduced ? 0 : 650} yDomainTween={!reduced}>
              <Grid horizontal numTicksRows={4} fadeHorizontal={false} />
              {previousTotalLossKg !== null && <Line dataKey="previousKg" stroke="var(--chart-line-secondary)" curve={curveLinear} dashFromIndex={0} fadeEdges={false} animate={!reduced} />}
              <Line dataKey="currentKg" stroke="var(--chart-line-primary)" curve={curveLinear} fadeEdges={false} animate={!reduced} />
              <YAxis numTicks={4} formatValue={(value) => number.format(value)} />
              <XAxis labels={buckets.map(({ start }) => formatLossDate(start))} numTicks={{ base: 3, sm: 5, lg: 8 }} />
              <ChartTooltip showDatePill={false} exit={!reduced} damping={reduced ? 0 : 20} content={({ index }) => {
                const row = buckets[index];
                return row ? <div className="space-y-1 text-xs">
                  <p>{rangeLabel(row)} · <strong>{row.currentKg === null ? 'Veri yok' : kg(row.currentKg)}</strong></p>
                  {row.previousKg !== null && <p>{rangeLabel({ start: row.previousStart, end: row.previousEnd })} · <strong>{kg(row.previousKg)}</strong></p>}
                </div> : null;
              }} />
            </LineChart>
          </div>
          {inspected && <details className="rounded-xl bg-slate-50 p-3 text-xs text-chart-label">
            <summary className={`cursor-pointer font-semibold ${focus}`}>Dönem değerlerini incele</summary>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <label>Aralık
                <select className={`mt-1 block min-h-9 w-full rounded-lg border border-slate-200 bg-white px-2 ${focus}`}
                  value={inspected.start} onChange={(event) => setSelection(event.target.value)}>
                  {buckets.map((row) => <option key={row.start} value={row.start}>{rangeLabel(row)}</option>)}
                </select>
              </label>
              <dl className="space-y-1">
                <div><dt className="inline">{rangeLabel(inspected)} </dt><dd className="inline font-bold text-chart-foreground">{inspected.currentKg === null ? 'Veri yok' : kg(inspected.currentKg)}</dd></div>
                <div><dt className="inline">{rangeLabel({ start: inspected.previousStart, end: inspected.previousEnd })} </dt><dd className="inline font-bold text-chart-foreground">{inspected.previousKg === null ? 'Veri yok' : kg(inspected.previousKg)}</dd></div>
              </dl>
            </div>
          </details>}
        </> : <p className="grid min-h-56 place-items-center text-sm text-chart-label">Bu filtreler için kayıp ölçümü yok.</p>}
      </section>

      <section className={panel} aria-labelledby="period-drivers-title">
        <h2 id="period-drivers-title" className="font-bold text-chart-foreground">Değişime En Çok Katkı Yapan Kategoriler</h2>
        {drivers.length ? <>
          <p className="mt-1 text-xs text-chart-label">Seçili dönem eksi önceki dönem · kg</p>
          <BarChart data={drivers} xDataKey="label" orientation="horizontal" aspectRatio="auto" className="mt-3 h-56"
            margin={{ left: 93, right: 30, top: 10, bottom: 12 }} animationDuration={reduced ? 0 : 650}>
            <Grid vertical numTicksColumns={5} fadeVertical={false} />
            <Bar dataKey="delta" fill="var(--chart-2)" animate={!reduced} showValue valueLabelFormatter={signedKg} />
            <BarYAxis />
            <ChartTooltip showDatePill={false} exit={!reduced} damping={reduced ? 0 : 20} content={({ index }) => {
              const row = drivers[index];
              return row ? <p className="text-xs">{row.category} · <strong>{signedKg(row.delta)}</strong></p> : null;
            }} />
          </BarChart>
          <dl className="grid gap-2 border-t border-chart-grid pt-3 text-xs sm:grid-cols-2">
            {drivers.map(({ category, delta }) => <div key={category} className="flex justify-between gap-2"><dt>{category}</dt><dd className="font-semibold tabular-nums">{signedKg(delta)}</dd></div>)}
          </dl>
        </> : <p className="mt-2 text-sm text-chart-label">Kategori farkı için iki dönemde de ölçüm gerekiyor.</p>}
        <div className="mt-4 flex flex-wrap gap-4 border-t border-chart-grid pt-3">
          <button type="button" onClick={() => navigateTo('kayip-kaynaklari')} className={`inline-flex min-h-9 cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-800 ${focus}`}>Kayıp Kaynaklarını İncele <ArrowRight className="size-3.5" aria-hidden="true" /></button>
          <button type="button" onClick={() => navigateTo('istasyonlar-vardiyalar')} className={`inline-flex min-h-9 cursor-pointer items-center gap-1 text-xs font-semibold text-emerald-800 ${focus}`}>İstasyonları İncele <ArrowRight className="size-3.5" aria-hidden="true" /></button>
        </div>
      </section>
    </div>
  );
}
