import { useReducedMotion } from 'motion/react';
import { PieChart } from '@/shared/charts/pie-chart';
import { PieSlice } from '@/shared/charts/pie-slice';
import type { LossReportSnapshot } from '@/shared/data/lossReport';
import { formatLossDate } from '@/shared/components/LossTrendChart';

const numeric = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const cost = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });

export function LossReportPreview({ snapshot, archived }: { snapshot: LossReportSnapshot; archived: boolean }) {
  const reduced = useReducedMotion();
  const plotted = snapshot.categories.filter((row) => row.lossKg > 0);
  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-bold text-chart-foreground">{archived ? 'Arşiv önizlemesi' : 'Kayıp Kaynakları önizlemesi'}</h4>
        <p className="mt-1 text-xs text-chart-label">
          Demo · {snapshot.facility} · {snapshot.productGroup} · {formatLossDate(snapshot.range.start, true)} – {formatLossDate(snapshot.range.end, true)}
        </p>
      </div>
      {snapshot.hasData ? <>
        <dl className="grid gap-2 text-xs text-chart-label sm:grid-cols-3">
          {[
            ['Toplam kayıp', `${numeric.format(snapshot.totalKg)} kg`],
            ['Kayıp oranı', snapshot.ratePercent === null ? 'Veri yok' : percent.format(snapshot.ratePercent / 100)],
            ['Tahmini maliyet', cost.format(snapshot.costTry)],
          ].map(([label, value]) => <div key={label} className="min-w-0 rounded-lg bg-slate-50 p-2.5"><dt>{label}</dt><dd className="mt-1 font-bold tabular-nums text-chart-foreground">{value}</dd></div>)}
        </dl>
        <div className="rounded-xl border border-chart-grid p-3">
          <h5 className="text-sm font-bold text-chart-foreground">Kategori dağılımı</h5>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
            {plotted.length > 0 && <div aria-hidden="true" data-report-pie>
              <PieChart data={plotted.map((row) => ({ label: row.name, value: row.lossKg, color: row.color }))}
                size={128} innerRadius={43} padAngle={0.04} cornerRadius={3} hoverOffset={4}>
                {plotted.map((row, index) => <PieSlice key={row.id} index={index} animate={!reduced} hoverEffect={reduced ? 'none' : 'translate'} />)}
              </PieChart>
            </div>}
            <ul className="min-w-0 flex-1 basis-48 space-y-2 text-xs text-chart-label">
              {snapshot.categories.map((row) => <li key={row.id} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: row.color }} />{row.name}</span>
                <span className="shrink-0 tabular-nums">{numeric.format(row.lossKg)} kg · {percent.format(row.percentage / 100)}</span>
              </li>)}
            </ul>
          </div>
        </div>
      </> : <p className="rounded-xl bg-slate-50 p-4 text-sm text-chart-label">Bu filtreler için kayıp ölçümü yok.</p>}
    </div>
  );
}
