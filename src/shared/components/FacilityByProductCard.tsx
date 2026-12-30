import { ArrowUpRight, Sprout } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { demoStreamForFacility } from '@/features/by-product-market/data/byProductDemo';
import { formatWeeklyQuantity } from '@/features/by-product-market/data/byProductMatching';
import { createListingDraft } from '@/features/by-product-market/data/byProductPilot';

export function FacilityByProductCard({ showDraftAction = false }: { showDraftAction?: boolean }) {
  const { filterState, activeFacilityName, navigateTo, showToast } = useApp();
  const stream = demoStreamForFacility(filterState.facilityId);

  if (!stream) {
    return (
      <section aria-label="Tesisin yan ürün kaydı" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:px-5">
        <p className="text-sm text-slate-700">
          <span className="font-semibold">{activeFacilityName}</span> için demo yan ürün kaydı yok.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('yan-urun-pazar-alani')}
          className="min-h-10 rounded-lg px-3 text-left text-sm font-semibold text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-emerald-700"
        >
          Diğer demo akışlarını incele
        </button>
      </section>
    );
  }

  const openStream = () => navigateTo('yan-urun-pazar-alani', { byProductStreamId: stream.id, byProductTab: 'companies' });

  const openDraft = () => {
    try {
      createListingDraft(stream);
      navigateTo('yan-urun-pazar-alani', { byProductStreamId: stream.id, byProductTab: 'tracking' });
    } catch {
      showToast('İlan taslağı tarayıcıya kaydedilemedi.', 'warning');
    }
  };

  return (
    <section aria-labelledby="facility-by-product-heading" className="sustina-opportunity flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-2xl px-4 py-3.5 sm:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-emerald-100">
          <Sprout className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-emerald-100">Değerlendirilebilir yan ürün</p>
          <h2 id="facility-by-product-heading" className="mt-0.5 text-base font-bold leading-snug text-white">{stream.name}</h2>
          <p className="mt-1 text-xs leading-snug text-emerald-100">
            {formatWeeklyQuantity(stream.weeklyQuantityKg)} · {stream.facility.name} · Demo kayıt {stream.sourceRecordId}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={openStream}
          className="group inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-100 px-3.5 text-sm font-bold text-emerald-950 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Yan ürünü değerlendir
          <ArrowUpRight className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
        {showDraftAction && (
          <button
            type="button"
            onClick={openDraft}
            className="min-h-10 rounded-xl border border-white/40 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            İlan taslağı oluştur
          </button>
        )}
      </div>
    </section>
  );
}
