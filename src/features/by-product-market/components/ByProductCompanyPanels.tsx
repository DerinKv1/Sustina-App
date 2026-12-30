import { useEffect, useRef, useState } from 'react';
import { ExternalLink, MapPin, Sparkles } from 'lucide-react';
import type { ByProductStream } from '@/shared/types';
import { COMPANY_LIMIT, validCompanyIds } from '@/features/by-product-market/data/byProductCompanies';
import type { CompanyCandidate } from '@/features/by-product-market/data/byProductCompanies';
import { saveCompanyContact } from '@/features/by-product-market/data/byProductPilot';
import type { CompanyContact } from '@/features/by-product-market/data/byProductPilot';
import { formatWeeklyQuantity } from '@/features/by-product-market/data/byProductMatching';

const secondaryButton = 'inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-focus disabled:cursor-not-allowed disabled:opacity-50';
const primaryButton = 'inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-focus';
const fieldClass = 'mt-1 block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-app-focus';

function CompanyLinks({ company }: { company: CompanyCandidate }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-emerald-800">
      <a href={company.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">Faaliyet kaynağı</a>
      <a href={company.contactUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline underline-offset-2">
        Resmî iletişim <ExternalLink className="size-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

export function CompanyDirectory({ stream, candidates, selected, onSelect, onSuggest, onTrack }: {
  stream: ByProductStream;
  candidates: CompanyCandidate[];
  selected: string[];
  onSelect: (companyId: string, isSelected: boolean) => void;
  onSuggest: (ids: string[]) => boolean;
  onTrack: (companyId: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  const canSuggest = candidates.some(({ id }) => !selected.includes(id)) && selected.length < COMPANY_LIMIT;

  async function suggest() {
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setMessage('');
    let ids = candidates.slice(0, COMPANY_LIMIT).map(({ id }) => id);
    let method = 'Katalog önerisi';
    try {
      const query = new URLSearchParams({ stream: stream.id });
      const response = await fetch(`/api/byproduct/company-suggestions?${query}`, {
        method: 'POST',
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
      });
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        const result = await response.json();
        ids = validCompanyIds(result.ids, candidates);
        if (result.method === 'ai') method = 'Yapay zekâ önerisi';
      }
    } catch {
      // The sourced catalog is also available when the suggestion service is offline.
    }
    if (controller.signal.aborted) return;
    pending.current = null;
    setLoading(false);
    const additions = ids.filter((id) => !selected.includes(id));
    if (!additions.length) {
      setMessage(`${method} · Eklenecek başka aday bulunamadı.`);
    } else if (onSuggest(additions)) {
      setMessage(`${method} · Önerilen adaylar seçime eklendi.`);
    }
  }

  return (
    <section aria-labelledby="company-directory-heading" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="company-directory-heading" tabIndex={-1} className="text-lg font-bold text-slate-900">İletişime geçilebilecek şirketler</h2>
          <p className="mt-1 text-sm text-slate-600">Adayların kaynaklarını inceleyin ve bu akış için en fazla beş şirket seçin.</p>
        </div>
        <button type="button" onClick={suggest} disabled={loading || !canSuggest} className={secondaryButton}>
          <Sparkles className="size-4" aria-hidden="true" /> {loading ? 'Öneriler hazırlanıyor…' : 'Akışa göre öner'}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
        <p className="font-semibold text-emerald-800">{selected.length}/{COMPANY_LIMIT} şirket seçildi</p>
        <p className="text-slate-600">{candidates.length} kaynaklı aday</p>
        <p role="status" className="text-slate-700">{message}</p>
      </div>
      {candidates.length === 0 && (
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Bu kategori için katalogda aday bulunamadı.</p>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {candidates.map((company) => {
          const isSelected = selected.includes(company.id);
          return (
            <li key={company.id} className={`flex min-w-0 flex-col gap-3 rounded-2xl border bg-white p-4 ${isSelected ? 'border-emerald-400' : 'border-slate-200'}`}>
              <div>
                <h3 className="break-words font-bold text-slate-900">{company.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" /> {company.location}
                </p>
              </div>
              <ul aria-label="İlgili kategoriler" className="flex flex-wrap gap-1.5">
                {company.materials.map((material) => (
                  <li key={material} className={`rounded-md px-2 py-1 text-xs font-medium ${material === stream.material ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{material}</li>
                ))}
              </ul>
              <p className="text-sm leading-relaxed text-slate-700">{company.reason}</p>
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-950">
                Görüşmede bu akışı kabul edip etmediğini, {formatWeeklyQuantity(stream.weeklyQuantityKg)} için kapasitesini ve kalite şartlarını teyit edin.
              </p>
              <CompanyLinks company={company} />
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <label className="flex min-h-9 items-center gap-2 text-sm font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={loading || (!isSelected && selected.length >= COMPANY_LIMIT)}
                    onChange={(event) => onSelect(company.id, event.target.checked)}
                    className="size-4 accent-emerald-700"
                  />
                  Takip için seç<span className="sr-only"> {company.name}</span>
                </label>
                {isSelected && <button type="button" className={secondaryButton} onClick={() => onTrack(company.id)}>Süreçte aç<span className="sr-only"> {company.name}</span></button>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CompanyFollowUp({ streamId, companies, selected, contact, demandSaved, onSelect, onDemand, save }: {
  streamId: string;
  companies: CompanyCandidate[];
  selected?: CompanyCandidate;
  contact?: CompanyContact;
  demandSaved: boolean;
  onSelect: (companyId: string) => void;
  onDemand: () => void;
  save: (action: () => void, success: string) => boolean;
}) {
  if (!companies.length) return null;
  return (
    <section aria-labelledby="company-followup-heading" className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 id="company-followup-heading" tabIndex={-1} className="text-base font-bold">Seçilen şirketler</h2>
      <ul className="flex flex-wrap gap-2">
        {companies.map((company) => (
          <li key={company.id}>
            <button type="button" aria-pressed={selected?.id === company.id} onClick={() => onSelect(company.id)} className={`${secondaryButton} ${selected?.id === company.id ? 'ring-2 ring-emerald-500' : ''}`}>
              {company.name}
            </button>
          </li>
        ))}
      </ul>
      {!selected && <p className="text-sm text-slate-600">İletişim ve talep kaydını görmek için bir şirket seçin.</p>}
      {selected && (
        <div className="grid gap-4 border-t border-slate-200 pt-4 md:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-sm font-bold">{selected.name} · {contact ? 'İletişim kaydedildi' : 'İletişim bekleniyor'}</h3>
            <p className="text-sm text-slate-600">{selected.location} · {selected.reason}</p>
            <CompanyLinks company={selected} />
            {contact && <button type="button" className={secondaryButton} onClick={onDemand}>{demandSaved ? 'Alıcı talebini düzenle' : 'Alıcı talebi oluştur'}</button>}
          </div>
          <form
            key={selected.id}
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              save(() => saveCompanyContact({
                streamId, companyId: selected.id,
                date: String(form.get('contactDate')), note: String(form.get('contactNote')),
              }), 'Şirketle iletişim kaydedildi.');
            }}
          >
            <label className="block text-xs font-semibold">İletişim tarihi
              <input id="pilot-company-contact-date" type="date" name="contactDate" required defaultValue={contact?.date} className={fieldClass} />
            </label>
            <label className="block text-xs font-semibold">İletişim notu
              <textarea name="contactNote" required maxLength={500} rows={2} defaultValue={contact?.note} className={fieldClass} />
            </label>
            <button className={primaryButton}>İletişimi kaydet</button>
          </form>
        </div>
      )}
    </section>
  );
}
