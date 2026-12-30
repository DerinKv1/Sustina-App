import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { AreaSparkline, useSparklineHover } from '@/shared/charts/sparkline';
import { formatLossDate } from '@/shared/components/LossTrendChart';

export type KpiPoint = { date: string; value: number };

export function LossCount({ value, format }: { value: number; format: (value: number) => string }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  useEffect(() => {
    if (reduced) return;
    const animation = animate(0, value, { duration: 0.68, ease: 'easeOut', onUpdate: setShown });
    return () => animation.stop();
  }, [reduced, value]);
  return <span aria-label={format(value)}>{format(reduced ? value : shown)}</span>;
}

export function LossKpiCard({ label, value, format, formatPoint = format, category, detail, detailColor = 'text-chart-label', color, data }: {
  label: string;
  value: number | null;
  format: (value: number) => string;
  formatPoint?: (value: number) => string;
  category?: string;
  detail: string;
  detailColor?: string;
  color: string;
  data: KpiPoint[];
}) {
  const reduce = useReducedMotion();
  const hover = useSparklineHover<KpiPoint>();
  const [selected, setSelected] = useState<number | null>(null);
  const datum = selected === null ? hover.datum : data[selected];
  const hasTrend = data.length > 1;
  return (
    <article className="sustina-panel flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white">
      <div className="px-4 pt-4">
        <h2 className="text-xs font-semibold text-chart-label">{label}</h2>
        {category && <p className="mt-2 text-sm font-bold text-chart-foreground">{category}</p>}
        <div className="mt-1 flex min-h-8 flex-wrap items-baseline justify-between gap-x-2">
          <p className="text-2xl font-extrabold leading-tight tracking-tight text-chart-foreground tabular-nums">
            {value !== null && <span hidden={!!datum}><LossCount value={value} format={format} /></span>}
            {datum ? formatPoint(datum.value) : value === null && !category ? 'Veri yok' : null}
          </p>
          <p className="text-[11px] font-medium text-chart-label">{datum ? formatLossDate(datum.date) : value !== null ? 'Seçili dönem' : ''}</p>
        </div>
        <p className={`mt-0.5 min-h-8 text-xs leading-4 ${datum ? 'text-chart-label' : detailColor}`}>{datum ? 'Günlük ölçüm' : detail}</p>
      </div>
      {hasTrend ? (
        <div className="relative mt-1 px-1 pb-1" data-kpi-sparkline onPointerDown={(event) => {
          if (event.pointerType !== 'touch' || event.target instanceof HTMLInputElement) return;
          const { left, width } = event.currentTarget.getBoundingClientRect();
          const next = Math.round(Math.min(1, Math.max(0, (event.clientX - left) / width)) * (data.length - 1));
          setSelected(selected === next ? null : next);
        }}>
          <div aria-hidden="true">
            <AreaSparkline data={data} dataKey="value" color={color} height={42} fill="gradient"
              animate={!reduce} hoverTransition={!reduce} crosshair="dashed"
              {...hover.sparklineProps} hoverIndex={selected ?? hover.index} />
          </div>
          <input type="range" min={0} max={data.length - 1} value={selected ?? data.length - 1}
            aria-label={`${label}: günlük değerleri incele`}
            aria-valuetext={`${formatLossDate((data[selected ?? data.length - 1]).date)}: ${formatPoint(data[selected ?? data.length - 1].value)}`}
            onFocus={() => setSelected(data.length - 1)} onBlur={() => setSelected(null)}
            onChange={(event) => setSelected(Number(event.target.value))}
            className="pointer-events-none absolute inset-x-3 bottom-1 h-8 opacity-0 focus-visible:opacity-100 focus-visible:accent-emerald-700" />
        </div>
      ) : <div className="h-[47px]" />}
    </article>
  );
}
