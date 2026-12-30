import { useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { CheckCircle2, CircleHelp, XCircle } from 'lucide-react';
import { BarChart } from '@/shared/charts/bar-chart';
import { Bar } from '@/shared/charts/bar';
import { BarYAxis } from '@/shared/charts/bar-y-axis';
import { ChartTooltip } from '@/shared/charts/tooltip';
import { compareByProduct, formatWeeklyQuantity } from '@/features/by-product-market/data/byProductMatching';
import type { MatchStatus } from '@/features/by-product-market/data/byProductMatching';
import { conversationId, REPLY_LABELS } from '@/features/by-product-market/data/byProductPilot';
import type { BuyerDemand, Conversation } from '@/features/by-product-market/data/byProductPilot';

export const statusStyles = {
  met: { icon: CheckCircle2, label: 'Karşılanıyor', color: 'bg-emerald-50 text-emerald-800' },
  missing: { icon: CircleHelp, label: 'Bilgi eksik', color: 'bg-amber-50 text-amber-900' },
  unmet: { icon: XCircle, label: 'Karşılanmıyor', color: 'bg-rose-50 text-rose-800' },
};

const profileStatusLabels: Record<MatchStatus, string> = {
  met: 'Demo koşulları karşılanıyor',
  missing: 'Bilgi eksik',
  unmet: 'Koşulu karşılamıyor',
};

const conditionOrder: Record<MatchStatus, number> = { unmet: 0, missing: 1, met: 2 };

export type BuyerEvaluation = ReturnType<typeof compareByProduct> & { demand?: BuyerDemand };

export function profileLabel(status: MatchStatus, demand?: BuyerDemand) {
  return demand && status === 'met' ? 'Koşullar karşılanıyor' : profileStatusLabels[status];
}

export function StatusBadge({ status, label }: { status: MatchStatus; label?: string }) {
  const { icon: Icon, label: defaultLabel, color } = statusStyles[status];
  return (
    <span className={`inline-flex max-w-full items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${color}`}>
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {label ?? defaultLabel}
    </span>
  );
}

export function BuyerConditions({ id, evaluation }: { id: string; evaluation: ReturnType<typeof compareByProduct> }) {
  const conditions = [...evaluation.conditions].sort((first, second) => conditionOrder[first.status] - conditionOrder[second.status]);
  const followUps = conditions.filter(({ status, followUp }) => status === 'missing' && followUp);

  return (
    <div id={id} tabIndex={-1} className="space-y-4 border-t border-slate-200 px-4 py-4 sm:px-5">
      {evaluation.status === 'missing' && followUps.length > 0 && (
        <div className="flex gap-2.5 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
          <CircleHelp className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Görüşmeden önce doğrulayın</p>
            {followUps.map(({ label, followUp }) => <p key={label} className="mt-1 leading-relaxed">{followUp}</p>)}
          </div>
        </div>
      )}
      <p className="text-sm font-bold text-slate-900">Alıcı koşulları ve akış bilgisi</p>
      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        {conditions.map((condition) => (
          <li key={condition.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_auto] md:items-center">
            <h4 className="text-sm font-semibold text-slate-900">{condition.label}</h4>
            <dl className="col-span-2 row-start-2 grid grid-cols-2 gap-3 text-xs md:col-span-1 md:row-start-auto">
              <div>
                <dt className="text-slate-600">Alıcı şartı</dt>
                <dd className="mt-0.5 font-medium">{condition.required}</dd>
              </div>
              <div>
                <dt className="text-slate-600">Akış bilgisi</dt>
                <dd className="mt-0.5 font-medium">{condition.offered}</dd>
              </div>
            </dl>
            <div className="col-start-2 row-start-1 md:col-start-auto md:row-start-auto">
              <StatusBadge status={condition.status} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BuyerComparison({ evaluations, weeklyKg, streamId, conversations, onInspect }: {
  evaluations: BuyerEvaluation[];
  weeklyKg: number | null;
  streamId: string;
  conversations: Conversation[];
  onInspect: (evaluation: BuyerEvaluation) => void;
}) {
  const reduced = useReducedMotion();
  const [firstId, setFirstId] = useState('');
  const [secondId, setSecondId] = useState('');
  const first = evaluations.find(({ buyer }) => buyer.id === firstId) ?? evaluations[0];
  const others = evaluations.filter(({ buyer }) => buyer.id !== first?.buyer.id);
  const second = others.find(({ buyer }) => buyer.id === secondId) ?? others[0];
  if (!first || !second) return <p className="text-sm text-chart-label">Karşılaştırma için iki alıcı profili gerekiyor.</p>;
  const pair = [first, second];
  const criteria = [...new Set(pair.flatMap(({ conditions }) => conditions.map(({ label }) => label)))];
  const minimums = pair.flatMap(({ buyer }, index) => Number.isFinite(buyer.minimumWeeklyKg) && buyer.minimumWeeklyKg > 0
    ? [{ label: index === 0 ? 'Alıcı 1' : 'Alıcı 2', name: buyer.name, kg: buyer.minimumWeeklyKg }] : []);
  const chartData = weeklyKg !== null && Number.isFinite(weeklyKg)
    ? [...minimums, { label: 'Akış', name: 'Seçili akış', kg: weeklyKg }] : minimums;

  return (
    <section aria-label="İki alıcıyı karşılaştır" className="space-y-4 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
      <div className="grid grid-cols-2 gap-2">
        {pair.map((evaluation, index) => {
          const reply = conversations.find(({ id }) => id === conversationId(streamId, evaluation.buyer.id))?.reply;
          return (
          <div key={index} className="min-w-0 space-y-2 rounded-xl bg-slate-50 p-2.5 sm:p-3">
            <label className="block text-xs font-semibold text-chart-label">
              Alıcı {index + 1}
              <select value={evaluation.buyer.id}
                onChange={(event) => index === 0 ? setFirstId(event.target.value) : setSecondId(event.target.value)}
                className="mt-1 block min-h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-1.5 text-xs text-chart-foreground focus-visible:outline-2 focus-visible:outline-emerald-700">
                {(index === 0 ? evaluations.filter(({ buyer }) => buyer.id !== second.buyer.id) : others).map(({ buyer }) =>
                  <option key={buyer.id} value={buyer.id}>{buyer.name}</option>)}
              </select>
            </label>
            <p className="break-words text-sm font-bold text-chart-foreground">{evaluation.buyer.name}</p>
            <p className="text-xs text-chart-label">{evaluation.demand
              ? evaluation.demand.confirmation ? 'Teyit kaydı var' : 'Teyit bekliyor'
              : 'Demo profil'}</p>
            <StatusBadge status={evaluation.status} label={profileLabel(evaluation.status, evaluation.demand)} />
            {reply && <p className="text-xs text-chart-label">Son yanıt · {REPLY_LABELS[reply.status]}</p>}
            <button type="button" onClick={() => onInspect(evaluation)}
              className="block min-h-10 cursor-pointer rounded-sm text-left text-xs font-semibold text-emerald-800 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-emerald-700">
              {evaluation.demand ? 'Takipte aç' : 'Demo koşullarını aç'}
            </button>
          </div>
          );
        })}
      </div>

      {minimums.length === 2 && (
        <section aria-label="Haftalık miktar karşılaştırması" className="rounded-xl border border-slate-200 px-3 py-3">
          <h3 className="text-sm font-bold text-chart-foreground">Haftalık miktar karşılaştırması</h3>
          <p className="mt-1 text-xs text-chart-label">Alıcıların asgari miktarı ve seçili akış · kg/hafta</p>
          <BarChart data={chartData} xDataKey="label" orientation="horizontal" aspectRatio="auto" className="mt-1 h-36"
            margin={{ top: 4, right: 10, bottom: 5, left: 58 }} animationDuration={reduced ? 0 : 620}>
            <Bar dataKey="kg" fill="var(--chart-1)" animate={!reduced} showValue
              valueLabelFormatter={(value) => new Intl.NumberFormat('tr-TR').format(value)} />
            <BarYAxis />
            <ChartTooltip showDatePill={false} damping={reduced ? 0 : 20} exit={!reduced} content={({ index }) => {
              const point = chartData[index];
              return point ? <p className="text-xs">{point.name} · {formatWeeklyQuantity(point.kg)}</p> : null;
            }} />
          </BarChart>
          {weeklyKg === null && <p className="text-xs text-chart-label">Seçili akışın haftalık miktarı bilinmiyor.</p>}
        </section>
      )}

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
        {criteria.map((criterion) => {
          const conditions = pair.map((evaluation) => evaluation.conditions.find(({ label }) => label === criterion));
          const offered = conditions.find(Boolean)?.offered;
          return (
            <section key={criterion} className="space-y-2 p-3">
              <div className="flex flex-wrap justify-between gap-1">
                <h3 className="text-sm font-semibold text-chart-foreground">{criterion}</h3>
                {offered && <p className="text-xs text-chart-label">Akış: {offered}</p>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {conditions.map((condition, index) => (
                  <div key={index} className="min-w-0 space-y-1 rounded-lg bg-slate-50 p-2 text-xs">
                    <p className="text-chart-label">Alıcı {index + 1}</p>
                    <p className="break-words font-semibold text-chart-foreground">{condition?.required ?? 'Şart belirtilmemiş'}</p>
                    {condition && <StatusBadge status={condition.status} />}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
