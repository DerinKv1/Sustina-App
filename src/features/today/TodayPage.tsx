import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Reveal } from '@/shared/components/Reveal';
import { useApp } from '@/app/AppContext';
import { FacilityByProductCard } from '@/shared/components/FacilityByProductCard';
import { ArrowRight, BarChart3, CalendarDays, ClipboardList, Layers3, Sprout } from 'lucide-react';
import { FACILITIES, SHIFTS, STATIONS } from '@/shared/data/mockData';
import { formatTodayKg, selectTodayOperations, TODAY_PILOT, TODAY_PILOT_EVENT } from '@/features/today/data/todayOperations';
import { LossCount } from '@/shared/components/LossKpiCard';
import { selectLossAnalytics } from '@/shared/data/lossAnalytics';

const TodayHourlyChart = lazy(() => import('@/features/today/components/TodayHourlyChart').then(({ TodayHourlyChart }) => ({ default: TodayHourlyChart })));
const count = new Intl.NumberFormat('tr-TR');
const demoDate = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(TODAY_PILOT.date));
const pct = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const panel = 'sustina-panel min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5';
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-focus';
const destinations = [
  { route: 'analiz-trendler', label: 'Analiz & Trendler', icon: BarChart3 },
  { route: 'kayip-kaynaklari', label: 'Kayıp Kaynakları', icon: Layers3 },
  { route: 'yan-urun-pazar-alani', label: 'Yan Ürün Pazar Alanı', icon: Sprout },
  { route: 'raporlar', label: 'Raporlar', icon: ClipboardList },
] as const;

export function TodayPage() {
  const { navigateTo, filterState, updateFilter, activeFacilityName } = useApp();
  const selectedShift = filterState.shiftId || 'all';
  const [selection, setSelection] = useState<{ scope: string; hour: string }>();
  const anomalyDetails = useRef<HTMLElement>(null);
  const period = useMemo(() => selectLossAnalytics({
    facilityId: filterState.facilityId, productGroupId: 'all', dateRange: '01 – 31 Ara 2024',
  }), [filterState.facilityId]);

  const { rows, exceedances, totalKg, peak } = selectTodayOperations(filterState.facilityId, selectedShift);
  const scope = `${filterState.facilityId}/${selectedShift}`;
  const selected = exceedances.find(({ hour }) => selection?.scope === scope && selection.hour === hour);
  const event = TODAY_PILOT_EVENT;
  const station = STATIONS.find(({ id }) => id === event?.stationId);

  function inspectHour(hour: string) {
    setSelection({ scope, hour });
    anomalyDetails.current?.focus();
  }

  function openEvent() {
    if (!event || !station) return;
    navigateTo('istasyonlar-vardiyalar', {
      facilityId: TODAY_PILOT.facilityId,
      productGroupId: 'hot',
      stationId: station.id,
      shiftId: event.shiftId,
      drillDown: { stationId: station.id, stationName: station.name, shiftId: event.shiftId,
        shiftName: SHIFTS.find(({ id }) => id === event.shiftId)?.shortName ?? '', eventId: event.id },
    });
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-8">
      {/* Header and Context Controls */}
      <section className="space-y-4" data-purpose="page-header">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">Bugün</h1>
            <p className="text-sm text-slate-500 mt-1">
              {activeFacilityName} · Operasyon özeti
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-brand-selected border border-emerald-200/80 rounded-xl text-xs font-semibold text-brand-ink shadow-2xs">
              <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
              <span>Demo verisi</span>
            </div>
          </div>
        </div>

        {/* Filter Toolbar Strip matching Stitch screenshots */}
        <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Tesis Selector */}
            <div className="relative">
              <select
                aria-label="Tesis"
                value={filterState.facilityId}
                onChange={(e) => updateFilter('facilityId', e.target.value)}
                className="appearance-none bg-slate-50/80 hover:bg-slate-100/80 border border-slate-200 text-slate-800 text-xs font-semibold rounded-xl pl-3 pr-8 py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-app-focus"
              >
                {FACILITIES.map((f) => (
                  <option key={f.id} value={f.id}>
                    Tesis: {f.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Tarih Display */}
            <div className="flex items-center gap-2 bg-slate-50/80 border border-slate-200 text-slate-800 text-xs font-semibold rounded-xl px-3 py-2">
              <span className="text-slate-400 font-normal">Tarih:</span>
              <span>{demoDate}</span>
            </div>

            {/* Vardiya Selector */}
            <div className="relative">
              <select
                aria-label="Vardiya" value={selectedShift}
                onChange={(e) => updateFilter('shiftId', e.target.value)}
                className="appearance-none bg-slate-50/80 hover:bg-slate-100/80 border border-slate-200 text-slate-800 text-xs font-semibold rounded-xl pl-3 pr-8 py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-app-focus"
              >
                {SHIFTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <span className="text-xs text-chart-label">{rows.length ? `${rows[0].hour}–${rows.at(-1)?.hour} · ${count.format(rows.length)} ölçüm` : 'Seçili vardiyada ölçüm yok'}</span>
        </div>
      </section>

      <Reveal as="section" kind="metrics" aria-label="Saatlik kayıp özeti" className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Ölçülen toplam kayıp', value: rows.length ? totalKg : null, format: formatTodayKg, accent: 'border-t-brand' },
          { label: 'En yüksek saatlik kayıp', value: peak?.actualKg ?? null, format: formatTodayKg, detail: peak?.hour, accent: 'border-t-chart-2' },
          { label: 'Eşik aşımı', value: rows.length ? exceedances.length : null, format: (value: number) => Math.round(value).toString(), accent: exceedances.length ? 'border-t-status-danger' : 'border-t-slate-200' },
        ].map(({ label, value, format, detail, accent }) => (
          <article key={label} className={`sustina-panel rounded-2xl border border-slate-200 border-t-2 bg-white p-4 ${accent}`}>
            <h2 className="text-xs font-semibold text-chart-label">{label}</h2>
            <p className="mt-2 text-2xl font-extrabold tabular-nums text-chart-foreground">
              {value === null ? 'Veri yok' : <LossCount value={value} format={format} />}
            </p>
            {detail && <p className="mt-1 text-xs text-chart-label">{detail}</p>}
          </article>
        ))}
      </Reveal>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
      <section className="sustina-panel min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6" aria-labelledby="today-hourly-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="today-hourly-title" className="font-bold text-chart-foreground">Saatlik Kayıp Akışı</h2>
            <p className="mt-1 text-xs text-chart-label">Kayıp (kg) · Kesik kırmızı çizgi, saatlik 25 kg eşiğini gösterir.</p>
          </div>
          <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="Grafik vardiyası">
            {SHIFTS.map((shift) => (
              <button key={shift.id} type="button" aria-pressed={selectedShift === shift.id}
                onClick={() => updateFilter('shiftId', shift.id)}
                className={`min-h-9 cursor-pointer rounded-lg px-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-app-focus ${selectedShift === shift.id ? 'bg-brand-selected text-brand-ink shadow-xs' : 'text-slate-600 hover:bg-white/60'}`}>
                {shift.shortName}
              </button>
            ))}
          </div>
        </div>
        <Suspense fallback={<p role="status" className="grid h-60 place-items-center text-sm text-chart-label">Grafik açılıyor…</p>}>
          <TodayHourlyChart rows={rows} selected={selected?.hour} onSelect={inspectHour} />
        </Suspense>
        {rows.length > 0 && (
          <details className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-chart-label">
            <summary className="cursor-pointer rounded font-semibold focus-visible:outline-2 focus-visible:outline-app-focus">Saatlik ölçümleri incele</summary>
            <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {rows.map((row) => <div key={row.hour} className="flex justify-between gap-2"><dt>{row.hour}</dt><dd className="font-bold tabular-nums">{formatTodayKg(row.actualKg)}</dd></div>)}
            </dl>
          </details>
        )}
      </section>

      <div className="min-w-0 space-y-4">
      <section ref={anomalyDetails} tabIndex={-1} aria-labelledby="today-exceedances-title"
        className="sustina-panel space-y-3 rounded-2xl border border-slate-200 bg-white p-4 focus-visible:outline-2 focus-visible:outline-app-focus sm:p-6">
        <h2 id="today-exceedances-title" className="font-bold text-chart-foreground">Eşik Aşımları</h2>
        {exceedances.length ? (
          <ul className="space-y-2">
            {exceedances.map((row) => (
              <li key={row.hour} className="rounded-xl border border-rose-100 bg-rose-50/50 p-3">
                <button type="button" aria-expanded={selected?.hour === row.hour}
                  onClick={() => setSelection(selected?.hour === row.hour ? undefined : { scope, hour: row.hour })}
                  className="flex min-h-9 w-full cursor-pointer flex-wrap justify-between gap-2 rounded text-left text-sm font-semibold text-chart-foreground focus-visible:outline-2 focus-visible:outline-app-focus">
                  <span>{row.hour} · {formatTodayKg(row.actualKg)}</span>
                  <span className="text-chart-negative">Eşik farkı +{formatTodayKg(row.actualKg - row.thresholdKg)}</span>
                </button>
                {selected?.hour === row.hour && (
                  <div className="mt-2 space-y-2 border-t border-rose-100 pt-2 text-xs text-chart-label">
                    {event?.time === row.hour && station ? (
                      <>
                        <p>{station.name} · {event.lossCategory} · {event.possibleCause}</p>
                        <button type="button" onClick={openEvent}
                          className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded font-semibold text-brand-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-app-focus">
                          İstasyon olayını aç <ArrowRight className="size-3.5" aria-hidden="true" />
                        </button>
                      </>
                    ) : <p>Bu ölçüm için istasyon kaydı yok.</p>}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-chart-label">{rows.length ? 'Ölçülen saatlerde eşik aşımı yok.' : 'Eşik aşımını değerlendirmek için ölçüm yok.'}</p>}
      </section>
      <section className={panel} aria-labelledby="today-period-title">
        <h2 id="today-period-title" className="flex items-center gap-2 font-bold text-chart-foreground">
          <CalendarDays className="size-4 text-brand-ink" aria-hidden="true" /> Dönem özeti
        </h2>
        <p className="mt-1 text-xs text-chart-label">Aralık 2024 · Tüm ürün grupları · Demo</p>
        {period.hasData ? (
          <dl className="mt-3 divide-y divide-slate-100 text-xs text-chart-label">
            <div className="flex justify-between gap-3 py-2"><dt>Toplam kayıp</dt><dd className="font-bold tabular-nums text-chart-foreground">{formatTodayKg(period.totalLossKg)}</dd></div>
            <div className="flex justify-between gap-3 py-2"><dt>Kayıp oranı</dt><dd className="font-bold text-chart-foreground">{period.lossRatePercent === null ? 'Veri yok' : pct.format(period.lossRatePercent / 100)}</dd></div>
            {period.largestCategory && <div className="flex justify-between gap-3 py-2"><dt>En büyük kaynak</dt><dd className="text-right font-bold text-chart-foreground">{period.largestCategory.name}</dd></div>}
          </dl>
        ) : <p className="mt-3 text-sm text-chart-label">Bu tesis için Aralık ölçümü yok.</p>}
        <button type="button" onClick={() => navigateTo('analiz-trendler', { dateRange: '01 – 31 Ara 2024', productGroupId: 'all' })}
          className={`mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover motion-safe:transition-colors ${focus}`}>
          Dönemi analiz et <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </section>
      </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className={panel} aria-labelledby="today-destinations-title">
          <h2 id="today-destinations-title" className="font-bold text-chart-foreground">Hızlı erişim</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {destinations.map(({ route, label, icon: Icon }) => (
              <button key={route} type="button" onClick={() => navigateTo(route)}
                className={`flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 text-left text-xs font-semibold text-chart-foreground hover:bg-slate-50 ${focus}`}>
                <Icon className="size-4 shrink-0 text-brand-ink" aria-hidden="true" />
                {label}
                <ArrowRight className="ml-auto size-3.5 shrink-0 text-chart-label" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
        <FacilityByProductCard />
      </div>
    </div>
  );
}
