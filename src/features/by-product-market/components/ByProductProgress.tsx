import { useId } from 'react';
import { ArrowRight, Check, ChevronDown, CircleAlert, Clock3, ListChecks } from 'lucide-react';
import type { ProgressStep } from '@/features/by-product-market/data/byProductProgress';

type ProgressAction = {
  label: string;
  onClick: () => void;
};

const stepStyles = {
  complete: {
    label: 'Tamamlandı',
    icon: Check,
    marker: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    text: 'text-emerald-800',
    segment: 'bg-emerald-600',
  },
  waiting: {
    label: 'Bekliyor',
    icon: Clock3,
    marker: 'border-amber-200 bg-amber-50 text-amber-800',
    text: 'text-amber-800',
    segment: 'bg-amber-400',
  },
  blocked: {
    label: 'Engel var',
    icon: CircleAlert,
    marker: 'border-rose-200 bg-rose-50 text-rose-800',
    text: 'text-rose-800',
    segment: 'bg-rose-500',
  },
  upcoming: {
    label: 'Sırada',
    icon: null,
    marker: 'border-slate-200 bg-white text-slate-600',
    text: 'text-slate-600',
    segment: 'bg-slate-200',
  },
};

function StepMarker({ step, index }: { step: ProgressStep; index: number }) {
  const style = stepStyles[step.status];
  const Icon = style.icon;

  return (
    <span
      aria-hidden="true"
      className={`relative flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${style.marker}`}
    >
      {Icon ? <Icon className="size-4" /> : index + 1}
    </span>
  );
}

export function ByProductProgress({ steps, streamName, buyerName, message, action, secondaryAction }: {
  steps: ProgressStep[];
  streamName: string;
  buyerName?: string;
  message: string;
  action?: ProgressAction;
  secondaryAction?: ProgressAction;
}) {
  const headingId = useId();
  const completed = steps.filter(({ status }) => status === 'complete').length;
  const currentIndex = steps.findIndex(({ status }) => status !== 'complete');

  return (
    <section aria-labelledby={headingId} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 max-w-full items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
            <ListChecks className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id={headingId} className="text-base font-bold text-slate-900">Süreç Takibi</h2>
            <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-600">
              {streamName} · {buyerName ? `İncelenen alıcı: ${buyerName}` : 'Alıcı seçilmedi'}
            </p>
          </div>
        </div>
        <p className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700">
          <span className="font-bold tabular-nums text-slate-900">{completed}/{steps.length}</span> adım tamamlandı
        </p>
      </div>

      <ol className="relative hidden grid-cols-6 before:pointer-events-none before:absolute before:inset-x-[8.333%] before:top-4 before:h-px before:bg-slate-200 before:content-[''] lg:grid">
        {steps.map((step, index) => (
          <li key={step.label} aria-current={index === currentIndex ? 'step' : undefined} className="flex min-w-0 flex-col items-center px-1.5 text-center">
            <StepMarker step={step} index={index} />
            <p className="mt-2.5 max-w-full break-words text-xs font-bold text-slate-900">{step.label}</p>
            <p className={`mt-1 text-xs font-semibold ${stepStyles[step.status].text}`}>{stepStyles[step.status].label}</p>
            <p className="mt-1 max-w-full break-words text-xs leading-relaxed text-slate-600">{step.detail}</p>
          </li>
        ))}
      </ol>

      <div aria-hidden="true" className="flex gap-1 lg:hidden">
        {steps.map((step) => (
          <span key={step.label} className={`h-1.5 flex-1 rounded-full ${stepStyles[step.status].segment}`} />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
        <p role="status" className="min-w-0 break-words text-sm font-medium leading-relaxed text-slate-800">{message}</p>
        <div className="flex flex-wrap items-center gap-2">
          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-left text-sm font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-focus"
            >
              {action.label}
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </button>
          )}
          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="min-h-10 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-left text-sm font-semibold text-slate-800 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-focus"
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
      </div>

      <details className="group border-t border-slate-200 pt-1 lg:hidden">
        <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-md text-sm font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-focus [&::-webkit-details-marker]:hidden">
          Tüm adımları gör
          <ChevronDown className="size-4 shrink-0 text-slate-500 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ol className="divide-y divide-slate-100">
          {steps.map((step, index) => (
            <li key={step.label} aria-current={index === currentIndex ? 'step' : undefined} className="flex items-start gap-3 py-3">
              <StepMarker step={step} index={index} />
              <div className="min-w-0">
                <p className="break-words text-sm font-bold text-slate-900">{step.label}</p>
                <p className={`mt-0.5 text-xs font-semibold ${stepStyles[step.status].text}`}>{stepStyles[step.status].label}</p>
                <p className="mt-0.5 break-words text-xs leading-relaxed text-slate-600">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}
