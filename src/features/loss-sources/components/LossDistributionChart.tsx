import { useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { PieCenter } from '@/shared/charts/pie-center';
import { PieChart } from '@/shared/charts/pie-chart';
import { PieSlice } from '@/shared/charts/pie-slice';
import type { LossCategory } from '@/shared/types';
import { LossCount } from '@/shared/components/LossKpiCard';

const tonnes = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const formatTotal = (value: number) => `${tonnes.format(value)} ton`;

export function LossDistributionChart({ categories, totalTon }: { categories: LossCategory[]; totalTon: number }) {
  const plot = useRef<HTMLDivElement>(null);
  const inView = useInView(plot, { once: true, amount: 0.2 });
  const reduceMotion = useReducedMotion();
  const data = categories.map(({ name, quantityTon, color }) => ({ label: name, value: quantityTon, color }));
  const plottedTotal = data.reduce((sum, { value }) => sum + value, 0);

  return (
    <section aria-labelledby="loss-distribution-heading" className="sustina-panel flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-chart-background p-5">
      <div>
        <h3 id="loss-distribution-heading" className="text-base font-bold text-chart-foreground">Kayıp Kaynakları Dağılımı</h3>
        <p className="mt-0.5 text-xs text-chart-label">Kategori bazlı tonaj ve pay dağılımı</p>
        <p className="sr-only">Toplam kayıp {tonnes.format(totalTon)} ton</p>

        <div ref={plot} className="my-5 flex min-h-[200px] items-center justify-center">
          {plottedTotal <= 0 ? (
            <p className="text-sm text-chart-label">Bu seçimde kayıp kaydı yok.</p>
          ) : (inView || reduceMotion) && (
            <div aria-hidden="true">
              <PieChart data={data} size={200} innerRadius={63} padAngle={0.04} cornerRadius={5} hoverOffset={6}>
                {categories.map(({ id }, index) => (
                  <PieSlice key={id} index={index} animate={!reduceMotion} hoverEffect={reduceMotion ? 'none' : 'translate'} />
                ))}
                <PieCenter className="flex-col" defaultLabel="Toplam Kayıp">
                  {({ value, label, isHovered }) => (
                    <>
                      <span className="whitespace-nowrap text-xl font-extrabold leading-tight text-chart-foreground tabular-nums">
                        <span hidden={isHovered}><LossCount value={totalTon} format={formatTotal} /></span>
                        {isHovered && formatTotal(value)}
                      </span>
                      <span className="mt-1 text-center text-xs font-medium leading-tight text-chart-label">{label}</span>
                    </>
                  )}
                </PieCenter>
              </PieChart>
            </div>
          )}
        </div>
      </div>

      <ul className="space-y-2 border-t border-chart-grid pt-3 text-xs">
        {categories.map(({ id, name, color, quantityTon }) => (
          <li key={id} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 text-chart-label">
              <span className="size-2.5 shrink-0 rounded-xs" style={{ backgroundColor: color }} aria-hidden="true" />
              {name}
            </span>
            <span className="shrink-0 font-semibold text-slate-800 tabular-nums">
              {tonnes.format(quantityTon)} ton <span className="font-normal text-chart-label">({percent.format(plottedTotal > 0 ? quantityTon / plottedTotal : 0)})</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
