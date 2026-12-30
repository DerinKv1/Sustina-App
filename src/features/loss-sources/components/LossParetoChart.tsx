import { useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { BarChart } from '@/shared/charts/bar-chart';
import { Bar } from '@/shared/charts/bar';
import { BarXAxis } from '@/shared/charts/bar-x-axis';
import { useChartStable } from '@/shared/charts/chart-context';
import { Grid } from '@/shared/charts/grid';
import { ChartTooltip } from '@/shared/charts/tooltip';
import { YAxis } from '@/shared/charts/y-axis';
import type { LossAnalyticsCategory as Category } from '@/shared/data/lossAnalytics';
import { formatTonnes } from '@/shared/components/LossTrendChart';

const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const share = (value: number) => percent.format(value / 100);

function ParetoMarkers({ categories, active, onHover, onPick }: {
  categories: Category[];
  active: string;
  onHover: (id: string | null) => void;
  onPick: (id: string) => void;
}) {
  const { barScale, innerWidth, innerHeight } = useChartStable();
  if (!barScale || !innerHeight) return null;
  const y = (value: number) => innerHeight * (1 - value / 100);
  const markers = categories.map((item) => ({
    ...item, x: (barScale(item.shortName) ?? 0) + barScale.bandwidth() / 2, y: y(item.cumulativePercent),
  }));
  return (
    <g>
      {[0, 50, 100].map((tick) => (
        <text key={tick} x={innerWidth + 7} y={y(tick)} dy=".32em" fill="var(--chart-label)" fontSize="10">{share(tick)}</text>
      ))}
      <line x1={0} x2={innerWidth} y1={y(80)} y2={y(80)} stroke="var(--chart-negative)" strokeDasharray="4 4" />
      <text x={innerWidth + 7} y={y(80)} dy=".32em" fill="var(--chart-negative)" fontSize="10" fontWeight="700">%80</text>
      <polyline data-pareto-line="" points={markers.map(({ x, y }) => `${x},${y}`).join(' ')}
        fill="none" stroke="var(--chart-cumulative)" strokeWidth={2} strokeLinejoin="round" />
      {markers.map((point) => (
        <g key={point.id}>
          {active === point.id && <circle cx={point.x} cy={point.y} r={8} fill="var(--chart-grid)" />}
          <circle cx={point.x} cy={point.y} r={4} fill="var(--chart-background)" stroke="var(--chart-cumulative)" strokeWidth={2} />
          <circle cx={point.x} cy={point.y} r={16} fill="transparent" className="cursor-pointer" data-pareto-marker={point.id}
            onPointerEnter={() => onHover(point.id)} onPointerLeave={() => onHover(null)}
            onClick={() => onPick(point.id)} />
        </g>
      ))}
    </g>
  );
}

export function LossParetoChart({ categories, threshold, onOpenCategory }: {
  categories: Category[];
  threshold: Category | null;
  onOpenCategory: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  const plotted = useMemo(() => categories.filter(({ lossKg }) => lossKg > 0), [categories]);
  const chartData = useMemo(() => plotted.map(({ shortName, lossKg }) => ({ shortName, lossKg })), [plotted]);
  const [selected, setSelected] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const active = plotted.find(({ id }) => id === (hovered ?? selected)) ?? threshold ?? plotted[0];
  return (
    <section aria-labelledby="loss-pareto-heading" className="sustina-panel flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="loss-pareto-heading" className="text-base font-bold text-chart-foreground">Pareto Analizi</h2>
          <p className="mt-0.5 text-xs text-chart-label">Tonaj ve toplam kayıptaki birikimli pay</p>
        </div>
        <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-chart-negative">Kritik %80 eşiği</span>
      </div>
      {plotted.length ? (
        <>
          <div className="my-3" data-pareto-chart>
            <BarChart data={chartData} xDataKey="shortName" className="h-52 sm:h-56" aspectRatio="auto"
              margin={{ top: 22, right: 41, bottom: 34, left: 43 }} barGap={0.47} animationDuration={reduced ? 0 : 680}>
              <Grid horizontal numTicksRows={4} fadeHorizontal={false} />
              <Bar dataKey="lossKg" fill="var(--chart-2)" lineCap={5} animate={!reduced} fadedOpacity={0.75} />
              <YAxis numTicks={4} formatValue={(kg) => `${kg / 1000} t`} />
              <BarXAxis showAllLabels />
              <ParetoMarkers categories={plotted} active={active.id} onHover={setHovered} onPick={(id) => {
                setHovered(null);
                setSelected(id);
                onOpenCategory(id);
              }} />
              <ChartTooltip showDatePill={false} exit={!reduced} damping={reduced ? 0 : 20} content={({ index }) => {
                const item = plotted[index];
                return item ? <div className="space-y-1 text-xs"><p className="font-bold">{item.name}</p>
                  <p>Tonaj: {formatTonnes(item.lossKg)}</p><p>Kümülatif pay: {share(item.cumulativePercent)}</p></div> : null;
              }} />
            </BarChart>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs">
            <label className="flex flex-wrap items-center justify-between gap-1.5 font-medium text-chart-label">
              Pareto noktası
              <select className="min-h-8 max-w-full cursor-pointer rounded-md border border-slate-200 bg-white px-2 text-chart-foreground focus-visible:outline-2 focus-visible:outline-emerald-700"
                value={active.id} onChange={(event) => { setHovered(null); setSelected(event.target.value); }}>
                {plotted.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <dl className="mt-2 grid grid-cols-3 gap-2 tabular-nums text-chart-label">
              <div><dt>Tonaj</dt><dd className="font-bold text-chart-foreground">{formatTonnes(active.lossKg)}</dd></div>
              <div><dt>Kategori payı</dt><dd className="font-bold text-chart-foreground">{share(active.percentage)}</dd></div>
              <div><dt>Kümülatif pay</dt><dd className="font-bold text-chart-foreground">{share(active.cumulativePercent)}</dd></div>
            </dl>
            <button type="button" onClick={() => onOpenCategory(active.id)}
              className="mt-1 min-h-10 cursor-pointer rounded-sm font-semibold text-emerald-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-emerald-700">
              Kategori detayını aç
            </button>
          </div>
        </>
      ) : <p className="flex min-h-52 items-center justify-center text-sm text-chart-label">Bu seçimde kayıp kaydı yok.</p>}
      <div className="mt-3 space-y-2 border-t border-chart-grid pt-3 text-xs text-chart-label">
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-xs bg-chart-2" aria-hidden="true" />Kategori tonajı</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3.5 bg-chart-cumulative" aria-hidden="true" />Kümülatif pay</span>
        </p>
        {threshold && <p>%80 eşiği <strong className="text-chart-foreground">{threshold.name}</strong> ile aşılır veya yakalanır ({share(threshold.cumulativePercent)}).</p>}
      </div>
    </section>
  );
}
