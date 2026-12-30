import { useReducedMotion } from 'motion/react';
import { curveLinear } from 'd3-shape';
import { Line, LineChart } from '@/shared/charts/line-chart';
import { useChartStable } from '@/shared/charts/chart-context';
import { Grid } from '@/shared/charts/grid';
import { XAxis } from '@/shared/charts/x-axis';
import { YAxis } from '@/shared/charts/y-axis';
import { ChartTooltip } from '@/shared/charts/tooltip';
import { formatTodayKg, type selectTodayOperations } from '@/features/today/data/todayOperations';

type Rows = ReturnType<typeof selectTodayOperations>['rows'];
const number = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });

function HourlyMarkers({ rows, selected, onSelect }: { rows: Rows; selected?: string; onSelect: (hour: string) => void }) {
  const { xScale, yScale, innerWidth } = useChartStable();
  const threshold = rows[0].thresholdKg;
  return (
    <g>
      <line x1={0} x2={innerWidth} y1={yScale(threshold)} y2={yScale(threshold)} stroke="var(--chart-negative)" strokeDasharray="5 5" />
      {rows.filter((row) => row.actualKg > row.thresholdKg).map((row) => (
        <g key={row.hour} transform={`translate(${xScale(row.date)},${yScale(row.actualKg)})`}>
          <circle r={selected === row.hour ? 7 : 5} fill="var(--chart-negative)" stroke="white" strokeWidth={2} />
          <circle r={15} fill="transparent" className="cursor-pointer" data-hour-marker={row.hour}
            onClick={() => onSelect(row.hour)} />
        </g>
      ))}
    </g>
  );
}

export function TodayHourlyChart({ rows, selected, onSelect }: { rows: Rows; selected?: string; onSelect: (hour: string) => void }) {
  const reduce = useReducedMotion();
  if (!rows.length) return <p className="grid min-h-56 place-items-center text-sm text-chart-label">Bu tesis ve vardiya için saatlik ölçüm yok.</p>;
  return (
    <div className="h-60 min-w-0 sm:h-64" data-today-hourly-chart>
      <LineChart data={rows} margin={{ left: 38, right: 23, top: 20, bottom: 32 }}
        style={{ height: '100%', aspectRatio: 'auto' }} yScaleDomainMax={Math.max(...rows.map((row) => Math.max(row.actualKg, row.thresholdKg)))}
        animationDuration={reduce ? 0 : 650} yDomainTween={!reduce}>
        <Grid horizontal numTicksRows={4} fadeHorizontal={false} />
        <Line dataKey="actualKg" stroke="var(--chart-line-primary)" curve={curveLinear} fadeEdges={false} animate={!reduce} />
        <HourlyMarkers rows={rows} selected={selected} onSelect={onSelect} />
        <YAxis numTicks={4} formatValue={(kg) => number.format(kg)} />
        <XAxis labels={rows.map(({ hour }) => hour)} numTicks={{ base: 4, sm: 6, lg: 9 }} />
        <ChartTooltip showDatePill={false} damping={reduce ? 0 : 20} exit={!reduce} content={({ index }) => {
          const row = rows[index];
          return row ? <div className="space-y-1 text-xs"><p className="font-bold">{row.hour}</p>
            <p>Ölçüm: {formatTodayKg(row.actualKg)}</p><p>Eşik: {formatTodayKg(row.thresholdKg)}</p></div> : null;
        }} />
      </LineChart>
    </div>
  );
}
