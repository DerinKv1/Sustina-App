import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Bar } from '@/shared/charts/bar';
import { BarChart } from '@/shared/charts/bar-chart';
import { BarYAxis } from '@/shared/charts/bar-y-axis';
import { ChartTooltip } from '@/shared/charts/tooltip';
import { LineSparkline } from '@/shared/charts/sparkline';
import { useApp } from '@/app/AppContext';
import { LOSS_DATE_RANGES } from '@/shared/data/lossAnalytics';
import { FACILITIES, LOSS_CATEGORIES, PRODUCT_GROUPS, SHIFTS, STATIONS } from '@/shared/data/mockData';
import { STATION_DEMO_DAY, stationEventsFor, sumEventKg } from '@/features/stations-shifts/data/stationOperations';
import { formatTodayKg, TODAY_PILOT_EVENT } from '@/features/today/data/todayOperations';
import { formatLossDate } from '@/shared/components/LossTrendChart';

const panel = 'sustina-panel min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5';
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700';
const selectClass = `mt-1 block min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-chart-foreground ${focus}`;
const tableScroll = 'relative w-full min-w-0 overflow-x-auto rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700';
const dayLabels = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const stations = [...STATIONS, { id: 'kesim', name: 'Kesim' }];

function weekday(date: string) {
  return (new Date(date).getUTCDay() + 6) % 7;
}

function HeatCell({ kg, active, label, onClick }: { kg: number | null; active: boolean; label: string; onClick: () => void }) {
  if (kg === null) return <span className="grid min-h-11 place-items-center rounded-lg bg-slate-50 text-slate-500">
    <span aria-hidden="true">—</span><span className="sr-only">Kayıt yok</span>
  </span>;
  const level = kg >= 80 ? 'Kritik' : kg >= 40 ? 'Yüksek' : 'Düşük';
  const color = kg >= 80 ? 'bg-chart-negative text-white'
    : kg >= 40 ? 'bg-chart-heat-high text-chart-foreground' : 'bg-chart-heat-normal text-chart-foreground';
  return <button type="button" aria-pressed={active} aria-label={`${label}, ${formatTodayKg(kg)}, ${level}`}
    onClick={onClick} className={`min-h-11 w-full cursor-pointer whitespace-nowrap rounded-lg px-2 text-xs font-semibold tabular-nums ${color} ${focus} ${active ? 'ring-2 ring-emerald-700 ring-offset-2' : ''}`}>
    {formatTodayKg(kg)}
  </button>;
}

export function StationsShiftsPage() {
  const { filterState, updateFilter, drillDown, setDrillDown, createReport } = useApp();
  const reduced = useReducedMotion();
  const eventHeading = useRef<HTMLHeadingElement>(null);
  const pilotLink = Boolean(TODAY_PILOT_EVENT && drillDown.eventId === TODAY_PILOT_EVENT.id);
  const [singleDay, setSingleDay] = useState(pilotLink);
  const [stationCell, setStationCell] = useState<{ stationId: string; categoryId: string }>();
  const [shiftCell, setShiftCell] = useState<{ shiftId: string; weekday: number }>();
  const range = singleDay ? STATION_DEMO_DAY : LOSS_DATE_RANGES.find((option) => option === filterState.dateRange.replace(/^1 /, '01 ')) ?? LOSS_DATE_RANGES[0];
  const rows = stationEventsFor({ ...filterState, dateRange: range });
  const stationId = stationCell?.stationId ?? drillDown.stationId;
  const shiftId = shiftCell?.shiftId ?? drillDown.shiftId;
  const categoryId = stationCell?.categoryId;
  const selectedDay = shiftCell?.weekday;
  const shifts = SHIFTS.filter(({ id }) => id !== 'all');
  const visibleStations = stations.filter(({ id }) => !drillDown.stationId || id === drillDown.stationId);
  const inShift = (id: string) => !shiftId || shiftId === 'all' || shiftId === id;
  const visibleShifts = shifts.filter(({ id }) => !drillDown.shiftId || drillDown.shiftId === 'all' || drillDown.shiftId === id);
  const inDay = (date: string) => selectedDay === undefined || weekday(date) === selectedDay;
  const ranked = visibleStations.flatMap((station) => {
    const matching = rows.filter((row) => row.stationId === station.id && (!stationId || row.stationId === stationId) && inShift(row.shiftId) && inDay(row.isoDate) && (!categoryId || row.categoryId === categoryId));
    return matching.length ? [{ ...station, value: sumEventKg(matching) }] : [];
  }).sort((a, b) => b.value - a.value);
  const filtered = rows.filter((row) => (!stationId || row.stationId === stationId) && inShift(row.shiftId)
    && (!categoryId || row.categoryId === categoryId) && inDay(row.isoDate));
  const dates = [...new Set(filtered.map(({ isoDate }) => isoDate))].sort();
  const daily = dates.map((date) => ({ date, value: sumEventKg(filtered.filter(({ isoDate }) => isoDate === date)) }));
  const stationHeatRows = rows.filter((row) => (!drillDown.stationId || row.stationId === drillDown.stationId) && inShift(row.shiftId) && inDay(row.isoDate));
  const shiftHeatRows = rows.filter((row) => (!stationId || row.stationId === stationId)
    && visibleShifts.some(({ id }) => id === row.shiftId) && (!categoryId || row.categoryId === categoryId));

  useEffect(() => {
    if (pilotLink) eventHeading.current?.focus();
  }, [pilotLink]);

  const chooseStation = (id: string) => {
    setDrillDown((current) => ({ ...current, stationId: id,
      stationName: stations.find((station) => station.id === id)?.name ?? '',
    }));
  };
  const chooseShift = (id: string) => {
    setDrillDown((current) => ({ ...current, shiftId: id, shiftName: SHIFTS.find((shift) => shift.id === id)?.shortName ?? '' }));
  };
  const resetSelection = () => {
    clearCellSelection();
    setDrillDown((current) => ({ ...current, stationId: '', stationName: '', shiftId: 'all', shiftName: '',
      categoryId: undefined, categoryName: undefined, weekday: undefined,
    }));
  };
  const clearCellSelection = () => {
    setStationCell(undefined);
    setShiftCell(undefined);
    setDrillDown((current) => ({ ...current, eventId: undefined }));
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-chart-foreground">İstasyonlar &amp; Vardiyalar</h1>
          <p className="mt-1 text-sm text-chart-label">Demo kayıp olaylarını istasyon, vardiya ve kategoriye göre inceleyin.</p>
        </div>
        <button type="button" onClick={() => createReport({
          name: `İstasyon ve Vardiya Analizi (${range})`, reportType: 'İstasyon & Vardiya',
          dateRange: range, facility: FACILITIES.find(({ id }) => id === filterState.facilityId)?.name ?? '', format: 'PDF',
        })} className={`min-h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold ${focus}`}>
          Rapor oluştur
        </button>
      </header>

      <section className={`${panel} grid gap-3 sm:grid-cols-2 lg:grid-cols-5`} aria-label="İstasyon filtreleri">
        <label className="text-xs font-semibold text-chart-label">Tesis
          <select className={selectClass} value={filterState.facilityId} onChange={(event) => {
            updateFilter('facilityId', event.target.value);
            clearCellSelection();
          }}>
            {FACILITIES.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-chart-label">Tarih aralığı
          <select className={selectClass} value={range} onChange={(event) => {
            const value = event.target.value;
            setSingleDay(value === STATION_DEMO_DAY);
            if (value !== STATION_DEMO_DAY) updateFilter('dateRange', value);
            clearCellSelection();
          }}>
            {[...LOSS_DATE_RANGES, STATION_DEMO_DAY].map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-chart-label">Ürün grubu
          <select className={selectClass} value={filterState.productGroupId} onChange={(event) => {
            updateFilter('productGroupId', event.target.value);
            clearCellSelection();
          }}>
            {PRODUCT_GROUPS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-chart-label">İstasyon
          <select className={selectClass} value={drillDown.stationId} onChange={(event) => {
            clearCellSelection();
            chooseStation(event.target.value);
          }}>
            <option value="">Tümü</option>
            {stations.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-chart-label">Vardiya
          <select className={selectClass} value={drillDown.shiftId || 'all'} onChange={(event) => {
            clearCellSelection();
            chooseShift(event.target.value);
          }}>
            {SHIFTS.map(({ id, shortName }) => <option key={id} value={id}>{shortName}</option>)}
          </select>
        </label>
      </section>

      {(categoryId || selectedDay !== undefined) && <div className="flex flex-wrap items-center gap-2 text-xs" aria-label="Isı tablosu seçimleri">
        {categoryId && <button type="button" onClick={() => setStationCell(undefined)}
          className={`min-h-9 cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-emerald-900 ${focus}`}>
          {stations.find(({ id }) => id === stationId)?.name} · {LOSS_CATEGORIES.find(({ id }) => id === categoryId)?.name} · Seçimi kaldır
        </button>}
        {selectedDay !== undefined && <button type="button" onClick={() => setShiftCell(undefined)}
          className={`min-h-9 cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-emerald-900 ${focus}`}>
          {dayLabels[selectedDay]} · {shifts.find(({ id }) => id === shiftId)?.shortName} · Seçimi kaldır
        </button>}
      </div>}

      <section className={panel} aria-labelledby="station-ranking-title">
        <h2 id="station-ranking-title" className="font-bold text-chart-foreground">İstasyon Kayıp Sıralaması</h2>
        <p className="mt-1 text-xs text-chart-label">Kayıtlı kayıp toplamı · kg</p>
        {ranked.length ? <>
          <BarChart data={ranked} xDataKey="name" orientation="horizontal" aspectRatio="auto" className="mt-3 h-52"
            margin={{ top: 10, right: 21, bottom: 12, left: 88 }} animationDuration={reduced ? 0 : 650}>
            <Bar dataKey="value" fill="var(--chart-1)" animate={!reduced} showValue valueLabelFormatter={formatTodayKg} />
            <BarYAxis />
            <ChartTooltip showDatePill={false} exit={!reduced} damping={reduced ? 0 : 20} content={({ index }) => {
              const row = ranked[index];
              return row ? <p className="text-xs">{row.name} · {formatTodayKg(row.value)}</p> : null;
            }} />
          </BarChart>
          <ul className="flex flex-wrap gap-2">
            {ranked.map(({ id, name, value }) => <li key={id}>
              <button type="button" aria-pressed={stationId === id} onClick={() => {
                clearCellSelection();
                chooseStation(stationId === id ? '' : id);
              }}
                className={`min-h-10 cursor-pointer rounded-lg border px-2.5 text-xs font-semibold ${stationId === id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200'} ${focus}`}>
                {name} · {formatTodayKg(value)}
              </button>
            </li>)}
          </ul>
        </> : <p className="mt-3 text-sm text-chart-label">Bu kapsamda istasyon kaydı yok.</p>}
      </section>

      <section className={panel} aria-labelledby="station-heat-title">
        <h2 id="station-heat-title" className="font-bold text-chart-foreground">İstasyon × Kayıp Kaynağı</h2>
        <p className="mt-1 text-xs text-chart-label">Hücreyi seçerek olayları süzün. Düşük 40 kg altı · Yüksek 40–79 kg · Kritik 80 kg ve üzeri · — Kayıt yok.</p>
        {!stationHeatRows.length ? <p className="mt-3 text-sm text-chart-label">Bu seçim için istasyon ve kayıp kaynağı kaydı yok.</p> :
        <div tabIndex={0} role="region" aria-label="İstasyon ve kayıp kaynağı ısı tablosu" className={`mt-3 ${tableScroll}`}>
          <table className="w-full min-w-[37rem] text-left text-xs">
            <thead><tr><th scope="col" className="p-2">İstasyon</th>{LOSS_CATEGORIES.map((category) => <th key={category.id} scope="col" className="p-2">{category.shortName}</th>)}</tr></thead>
            <tbody>{visibleStations.map((station) => <tr key={station.id} className="border-t border-slate-100">
              <th scope="row" className="p-2">{station.name}</th>
              {LOSS_CATEGORIES.map((category) => {
                const matching = stationHeatRows.filter((row) => row.stationId === station.id && row.categoryId === category.id);
                const active = station.id === stationId && category.id === categoryId;
                return <td key={category.id} className="p-1.5"><HeatCell kg={matching.length ? sumEventKg(matching) : null} active={active}
                  label={`${station.name}, ${category.name}`} onClick={() => setStationCell(active ? undefined : { stationId: station.id, categoryId: category.id })} /></td>;
              })}
            </tr>)}</tbody>
          </table>
        </div>}
      </section>

      <section className={panel} aria-labelledby="shift-heat-title">
        <h2 id="shift-heat-title" className="font-bold text-chart-foreground">Gün × Vardiya</h2>
        <p className="mt-1 text-xs text-chart-label">Seçili dönemde haftanın aynı gününe düşen olayların toplamı.</p>
        {!shiftHeatRows.length ? <p className="mt-3 text-sm text-chart-label">Bu seçim için gün ve vardiya kaydı yok.</p> :
        <div tabIndex={0} role="region" aria-label="Gün ve vardiya ısı tablosu" className={`mt-3 ${tableScroll}`}>
          <table className="w-full min-w-[32rem] text-left text-xs">
            <thead><tr><th scope="col" className="p-2">Vardiya</th>{dayLabels.map((day) => <th scope="col" key={day} className="p-2">{day}</th>)}</tr></thead>
            <tbody>{visibleShifts.map((shift) => <tr key={shift.id} className="border-t border-slate-100">
              <th scope="row" className="p-2">{shift.shortName}</th>
              {dayLabels.map((day, index) => {
                const matching = shiftHeatRows.filter((row) => row.shiftId === shift.id && weekday(row.isoDate) === index);
                const active = shiftId === shift.id && selectedDay === index;
                return <td key={day} className="p-1.5"><HeatCell kg={matching.length ? sumEventKg(matching) : null} active={active}
                  label={`${day}, ${shift.shortName}`} onClick={() => setShiftCell(active ? undefined : { shiftId: shift.id, weekday: index })} /></td>;
              })}
            </tr>)}</tbody>
          </table>
        </div>}
      </section>

      <section className={panel} aria-labelledby="station-events-title">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 ref={eventHeading} tabIndex={-1} id="station-events-title" className="scroll-mt-24 font-bold text-chart-foreground">Son Olaylar</h2>
            <p className="mt-1 text-xs text-chart-label" role="status">
              {[range, stations.find(({ id }) => id === stationId)?.name, shifts.find(({ id }) => id === shiftId)?.shortName,
                LOSS_CATEGORIES.find(({ id }) => id === categoryId)?.name, selectedDay === undefined ? undefined : dayLabels[selectedDay],
                `${filtered.length} olay`].filter(Boolean).join(' · ')}
            </p>
          </div>
          <button type="button" onClick={resetSelection} className={`min-h-9 cursor-pointer rounded-lg border border-slate-200 px-2.5 text-xs font-semibold ${focus}`}>İstasyon ve vardiya seçimini temizle</button>
        </div>
        <div className="my-4 rounded-xl bg-slate-50 p-3" aria-label="Seçili olayların günlük trendi">
          <p className="text-xs font-semibold text-chart-label">Günlük olay toplamı · {filtered.length ? formatTodayKg(sumEventKg(filtered)) : 'Veri yok'}</p>
          {daily.length > 1 ? <>
            <div className="my-1" aria-hidden="true"><LineSparkline data={daily} dataKey="value" height={42} color="var(--chart-1)" animate={!reduced} interactive={false} /></div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-chart-label">
              {daily.map(({ date, value }) => <li key={date}>{formatLossDate(date)} · {formatTodayKg(value)}</li>)}
            </ul>
          </> : <p className="mt-1 text-xs text-chart-label">{daily.length ? 'Mini grafik için birden fazla gün gerekiyor.' : 'Günlük ölçüm yok.'}</p>}
        </div>
        {filtered.length ? <div tabIndex={0} role="region" aria-label="Olay tablosu" className={tableScroll}>
          <table className="w-full min-w-[34rem] text-left text-xs">
            <thead className="bg-slate-50"><tr>{['Tarih', 'Saat', 'İstasyon', 'Ürün', 'Kayıp kaynağı', 'Miktar', 'Olası neden'].map((name) => <th key={name} scope="col" className="p-2">{name}</th>)}</tr></thead>
            <tbody>{filtered.map((event) => (
              <tr key={event.id} data-station-event={event.id} className={`border-t border-slate-100 ${event.id === drillDown.eventId ? 'bg-emerald-50' : ''}`}>
                <td className="p-2">{event.date}</td><td className="p-2 tabular-nums">{event.time}</td>
                <td className="p-2">{stations.find(({ id }) => id === event.stationId)?.name}</td><td className="p-2">{event.product}</td>
                <td className="p-2">{event.lossCategory}</td><td className="whitespace-nowrap p-2 font-semibold tabular-nums">{formatTodayKg(event.quantityKg)}</td>
                <td className="p-2">{event.possibleCause}</td>
              </tr>
            ))}</tbody>
          </table>
        </div> : <p className="text-sm text-chart-label">Bu seçim için olay kaydı yok.</p>}
      </section>
    </div>
  );
}
