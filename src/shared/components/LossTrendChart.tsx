import { useMemo, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { curveMonotoneX } from 'd3-shape';
import { Grid } from '@/shared/charts/grid';
import { Line, LineChart } from '@/shared/charts/line-chart';
import { ChartTooltip } from '@/shared/charts/tooltip';
import { XAxis } from '@/shared/charts/x-axis';
import { YAxis } from '@/shared/charts/y-axis';
import type { LossAnalyticsCategory, LossAnalyticsPoint } from '@/shared/data/lossAnalytics';
import { LOSS_CATEGORIES } from '@/shared/data/mockData';

const categoryDashes: Readonly<Record<string, string>> = {
  'fire-bozulma': '8 4',
  'proses-kaybi': '2 4',
  'ellecleme-depolama': '8 3 2 3',
  'kalite-reddi': '4 4',
};

const tonnes = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
const shortDate = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const longDate = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function formatTonnes(kg: number) {
  return `${tonnes.format(kg / 1000)} ton`;
}

export function formatLossDate(date: string, withYear = false) {
  return (withYear ? longDate : shortDate).format(new Date(`${date}T12:00:00Z`));
}

type Granularity = 'daily' | 'weekly';

export function LossTrendChart({ categories, rows, granularity, setGranularity, scope }: {
  categories: LossAnalyticsCategory[];
  rows: LossAnalyticsPoint[];
  granularity: Granularity;
  setGranularity: (value: Granularity) => void;
  scope: string;
}) {
  const plot = useRef<HTMLDivElement>(null);
  const inView = useInView(plot, { once: true, amount: 0.15 });
  const reduceMotion = useReducedMotion();
  const [selectedDate, setSelectedDate] = useState('');
  const inspected = rows.find(({ date }) => date === selectedDate) ?? rows.at(-1);
  const dateLabels = useMemo(() => rows.map(({ date }) => formatLossDate(date)), [rows]);
  const points = useMemo(() => rows.map((row) => ({
    date: new Date(`${row.date}T12:00:00Z`),
    ...row.categoryLossKg,
  })), [rows]);
  const series = LOSS_CATEGORIES.filter(({ id }) => categories.some((category) => category.id === id));
  const intervalLabel = (date: string) => granularity === 'weekly' ? `${formatLossDate(date, true)} haftası` : formatLossDate(date, true);

  return (
    <section aria-labelledby="loss-trend-heading" className="sustina-panel min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="loss-trend-heading" className="text-base font-bold text-chart-foreground">Trend – Kayıp Kaynakları</h2>
          <p className="mt-0.5 text-xs text-chart-label">Kategoriye göre {granularity === 'weekly' ? 'haftalık' : 'günlük'} kayıp (ton)</p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="Trend zaman aralığı">
          {(['daily', 'weekly'] as const).map((interval) => (
            <button
              key={interval}
              type="button"
              aria-pressed={granularity === interval}
              onClick={() => setGranularity(interval)}
              className={`min-h-10 cursor-pointer rounded-md px-3 text-xs font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-app-focus motion-safe:transition-colors ${granularity === interval ? 'bg-brand-selected text-brand-ink shadow-2xs' : 'text-chart-label hover:bg-slate-100 hover:text-chart-foreground'}`}
            >
              {interval === 'daily' ? 'Günlük' : 'Haftalık'}
            </button>
          ))}
        </div>
      </div>
      <div ref={plot} className="mt-4 h-56 min-w-0 sm:h-64">
        {points.length >= 2 ? (inView || reduceMotion) && (
          <div className="h-full" aria-hidden="true">
            <LineChart
              data={points}
              margin={{ left: 53, right: 22, top: 15, bottom: 34 }}
              style={{ height: '100%', aspectRatio: 'auto' }}
              animationDuration={reduceMotion ? 0 : 700}
              yDomainTween={!reduceMotion}
              revealSignature={scope}
            >
              <Grid horizontal numTicksRows={4} fadeHorizontal={false} />
              {series.map(({ id, color }) => (
                <Line key={id} dataKey={id} stroke={color} strokeWidth={2} dashFromIndex={categoryDashes[id] ? 0 : undefined} dashArray={categoryDashes[id]} curve={curveMonotoneX} animate={!reduceMotion} />
              ))}
              <YAxis numTicks={4} formatValue={formatTonnes} />
              <XAxis labels={dateLabels} numTicks={{ base: 3, sm: 5, lg: 7 }} />
              <ChartTooltip
                showDatePill={false}
                exit={!reduceMotion}
                damping={reduceMotion ? 0 : 20}
                content={({ index }) => {
                  const row = rows[index];
                  if (!row) return null;
                  return (
                    <div className="min-w-36 space-y-1 px-1 py-0.5 text-xs text-chart-foreground">
                      <p className="font-semibold">{intervalLabel(row.date)}</p>
                      {series.map(({ id, name, color }) => (
                        <div key={id} className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5">
                            <span className="size-2 rounded-full" style={{ backgroundColor: color }} />{name}
                          </span>
                          <span className="whitespace-nowrap font-semibold tabular-nums">{formatTonnes(row.categoryLossKg[id] ?? 0)}</span>
                        </div>
                      ))}
                    </div>
                  );
                }}
              />
            </LineChart>
          </div>
        ) : (
          <p className="flex h-full items-center justify-center text-center text-sm text-chart-label">{points.length === 0 ? 'Bu seçimde trend verisi yok.' : 'Çizgi için en az iki ölçüm gerekir.'}</p>
        )}
      </div>
      {inspected && (
        <div className="space-y-3 border-t border-chart-grid pt-3">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-chart-label" aria-label="Grafik kategorileri">
            {series.map(({ id, name, color }) => (
              <li key={id} className="flex items-center gap-1.5">
                <svg aria-hidden="true" className="h-2 w-6 shrink-0" viewBox="0 0 24 8">
                  <line x1="0" y1="4" x2="24" y2="4" stroke={color} strokeWidth="2" strokeDasharray={categoryDashes[id]} />
                </svg>
                {name}
              </li>
            ))}
          </ul>
          <details className="rounded-xl bg-slate-50 px-3 text-sm">
            <summary className="min-h-11 cursor-pointer rounded-sm py-3 text-xs font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-app-focus">Trend değerlerini incele</summary>
            <div className="grid gap-3 pb-3 sm:grid-cols-2">
              <label className="text-xs font-medium text-chart-label">
                {granularity === 'weekly' ? 'Hafta' : 'Tarih'}
                <select
                  className="mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm text-chart-foreground focus-visible:outline-2 focus-visible:outline-app-focus"
                  value={inspected.date}
                  onChange={(event) => setSelectedDate(event.target.value)}
                >
                  {rows.map(({ date }) => <option key={date} value={date}>{intervalLabel(date)}</option>)}
                </select>
              </label>
              <dl className="space-y-1.5 text-xs">
                {series.map(({ id, name }) => (
                  <div key={id} className="flex justify-between gap-2">
                    <dt className="text-chart-label">{name}</dt>
                    <dd className="font-semibold text-chart-foreground tabular-nums">{formatTonnes(inspected.categoryLossKg[id] ?? 0)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </details>
        </div>
      )}
    </section>
  );
}
