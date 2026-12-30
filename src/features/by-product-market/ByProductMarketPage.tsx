import { useEffect, useState } from 'react';
import type { ByProductTab } from '@/shared/types';
import { ChevronDown, CircleHelp, Columns3, Info, MapPin, Sprout } from 'lucide-react';
import { DEMO_BUYER_PROFILES, DEMO_BY_PRODUCT_STREAMS } from '@/features/by-product-market/data/byProductDemo';
import { compareByProduct, formatWeeklyQuantity } from '@/features/by-product-market/data/byProductMatching';
import { addSuggestedCompanies, conversationId, isPilotStorageKey, readPilot, REPLY_LABELS, setCompanySelected } from '@/features/by-product-market/data/byProductPilot';
import type { BuyerDemand } from '@/features/by-product-market/data/byProductPilot';
import { catalogCandidates } from '@/features/by-product-market/data/byProductCompanies';
import type { CompanyCandidate } from '@/features/by-product-market/data/byProductCompanies';
import { getByProductProgress } from '@/features/by-product-market/data/byProductProgress';
import type { ProgressTarget } from '@/features/by-product-market/data/byProductProgress';
import { useApp } from '@/app/AppContext';
import { BuyerDemandPanel, ConversationForm, ListingDraftPanel, PilotTrackingPanel } from '@/features/by-product-market/components/ByProductPilotPanels';
import { ByProductProgress } from '@/features/by-product-market/components/ByProductProgress';
import { CompanyDirectory, CompanyFollowUp } from '@/features/by-product-market/components/ByProductCompanyPanels';
import { BuyerComparison, BuyerConditions, profileLabel, StatusBadge, statusStyles } from '@/features/by-product-market/components/BuyerComparisonPanels';
import type { BuyerEvaluation } from '@/features/by-product-market/components/BuyerComparisonPanels';

const summaryItems = [
  { status: 'met', label: 'Koşulları karşılayan' },
  { status: 'missing', label: 'Bilgisi eksik' },
  { status: 'unmet', label: 'Koşulu karşılamayan' },
] as const;

const materials = [...new Set(DEMO_BY_PRODUCT_STREAMS.map(({ material }) => material))];
const emptyPilot: ReturnType<typeof readPilot> = {
  demands: [], listings: [], conversations: [], observations: [], companySelections: [], companyContacts: [],
};
const marketTabs = [{ id: 'companies', label: 'Şirket adayları' }, { id: 'tracking', label: 'Süreç Takibi' }] as const;

function loadPilot() {
  try {
    return readPilot();
  } catch {
    return null;
  }
}

export function ByProductMarketPage({ initialStreamId, initialTab }: { initialStreamId?: string; initialTab?: ByProductTab }) {
  const { showToast } = useApp();
  const [storedPilot, setStoredPilot] = useState(loadPilot);
  const [streamId, setStreamId] = useState(initialStreamId ?? DEMO_BY_PRODUCT_STREAMS[0].id);
  const [activeTab, setActiveTab] = useState<ByProductTab>(initialTab ?? (initialStreamId ? 'tracking' : 'companies'));
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>();
  const [selectedBuyerId, setSelectedBuyerId] = useState<string>();
  const [buyerDetailsOpen, setBuyerDetailsOpen] = useState(false);
  const [editingDemand, setEditingDemand] = useState<BuyerDemand>();
  const [companyForDemand, setCompanyForDemand] = useState<CompanyCandidate>();
  const [comparisonMode, setComparisonMode] = useState<'off' | 'all' | 'demo'>('off');
  const showComparison = comparisonMode !== 'off';
  const pilot = storedPilot ?? emptyPilot;
  const source = DEMO_BY_PRODUCT_STREAMS.find(({ id }) => id === streamId) ?? DEMO_BY_PRODUCT_STREAMS[0];
  const draft = pilot.listings.find(({ sourceRecordId }) => sourceRecordId === source.sourceRecordId);
  const stream = draft?.stream ?? source;
  const categoryStreams = DEMO_BY_PRODUCT_STREAMS.filter(({ material }) => material === stream.material);
  const demands = pilot.demands.filter(({ material }) => material === stream.material);
  const candidates = catalogCandidates(stream.material, stream.facility.region);
  const selectedCompanyIds = pilot.companySelections.find((selection) => selection.streamId === stream.id)?.companyIds ?? [];
  const companyContacts = pilot.companyContacts.filter((contact) => contact.streamId === stream.id);
  const trackedIds = [...new Set([...selectedCompanyIds, ...companyContacts.map(({ companyId }) => companyId)])];
  const trackedCompanies = trackedIds.flatMap((id) => {
    const candidate = candidates.find((company) => company.id === id);
    return candidate ? [candidate] : [];
  });
  const selectedCompany = trackedCompanies.find(({ id }) => id === selectedCompanyId);
  const selectedCompanyContact = companyContacts.find(({ companyId }) => companyId === selectedCompany?.id);
  const companyDemand = selectedCompany ? demands.find(({ companyId }) => companyId === selectedCompany.id) : undefined;
  const demoProfiles = DEMO_BUYER_PROFILES.filter(({ material }) => material === stream.material);
  const demoMatches = demoProfiles.map((buyer) => compareByProduct(stream, buyer));
  const matches: BuyerEvaluation[] = [
    ...demands.map((demand) => ({ ...compareByProduct(stream, demand), demand })),
    ...demoMatches,
  ];
  const conversations = pilot.conversations.filter((record) => record.streamId === stream.id);
  const observations = pilot.observations.filter((record) => record.streamId === stream.id);
  const selectedBuyer = matches.find(({ buyer }) => buyer.id === selectedBuyerId);
  const selectedConversation = conversations.find(({ id }) => selectedBuyerId && id === conversationId(stream.id, selectedBuyerId));
  const progress = getByProductProgress({
    stream, draft, evaluation: selectedBuyer, conversation: selectedConversation,
    company: selectedCompany && { contacted: Boolean(selectedCompanyContact) },
  });
  const nextAction = progress.action;
  const visibleMatches = comparisonMode === 'demo' ? demoMatches : matches;
  const counts = { met: 0, missing: 0, unmet: 0 };
  for (const { status } of visibleMatches) counts[status] += 1;

  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (isPilotStorageKey(event.key)) setStoredPilot(loadPilot());
    };
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const save = (action: () => void, success: string) => {
    try {
      action();
      setStoredPilot(readPilot());
      showToast(success);
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Yerel kayıt kaydedilemedi.', 'warning');
      return false;
    }
  };

  const selectStream = (id: string) => {
    if (id === stream.id) return;
    setStreamId(id);
    setSelectedCompanyId(undefined);
    setSelectedBuyerId(undefined);
    setBuyerDetailsOpen(false);
    setEditingDemand(undefined);
    setCompanyForDemand(undefined);
    setComparisonMode('off');
  };

  const focusField = (id: string) => {
    requestAnimationFrame(() => {
      const field = document.getElementById(id);
      if (!field) return;
      const panel = field.closest('details');
      if (panel) panel.open = true;
      field.focus({ preventScroll: true });
      field.scrollIntoView({ block: 'center' });
    });
  };

  const trackCompany = (id: string) => {
    const demand = demands.find(({ companyId }) => companyId === id);
    setActiveTab('tracking');
    setSelectedCompanyId(id);
    setSelectedBuyerId(demand?.id);
    setBuyerDetailsOpen(Boolean(demand));
    setComparisonMode('off');
  };

  const inspectComparedBuyer = ({ buyer, demand }: BuyerEvaluation) => {
    setSelectedCompanyId(demand?.companyId);
    setSelectedBuyerId(buyer.id);
    setBuyerDetailsOpen(true);
    setComparisonMode('off');
    if (demand) setActiveTab('tracking');
    focusField(`buyer-toggle-${buyer.id}`);
  };

  const editCompanyDemand = () => {
    setEditingDemand(companyDemand);
    setCompanyForDemand(selectedCompany);
    focusField('pilot-buyer-name');
  };

  const goToProgressTarget = (target: ProgressTarget) => {
    if (target === 'companies') {
      setActiveTab('companies');
      focusField('company-directory-heading');
      return;
    }
    if (target === 'company-demand') {
      editCompanyDemand();
      return;
    }
    const targets: Record<Exclude<ProgressTarget, 'companies' | 'company-demand'>, string> = {
      stream: 'pilot-stream-select',
      listing: 'pilot-listing-start',
      'company-contact': 'pilot-company-contact-date',
      'new-demand': 'pilot-buyer-name',
      confirmation: 'pilot-confirmation-source',
      moisture: 'pilot-measured-moisture',
      conditions: `pilot-conditions-${selectedBuyerId}`,
      conversation: `pilot-conversation-note-${selectedBuyerId}`,
      reply: `pilot-reply-${selectedConversation?.id}`,
    };

    if (target === 'confirmation' || target === 'new-demand') {
      setCompanyForDemand(target === 'new-demand' ? selectedCompany : undefined);
      setEditingDemand(target === 'confirmation' ? selectedBuyer?.demand : undefined);
    }
    if (target === 'conditions' || target === 'conversation') {
      setComparisonMode('off');
      setBuyerDetailsOpen(true);
    }

    focusField(targets[target]);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Yan Ürün Pazar Alanı</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Bir akış seçin, alıcı koşullarını karşılaştırın ve görüşme öncesinde neyi doğrulamanız gerektiğini görün.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 px-2.5 py-1.5 text-xs font-bold text-emerald-900">
          <Sprout className="size-4" aria-hidden="true" /> Pilot provası
        </span>
      </header>

      <section aria-label="Kategori ve akış seçimi" className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div>
          <h2 id="market-categories-heading" className="text-sm font-bold text-slate-900">Yan ürün kategorisi</h2>
          <div role="group" aria-labelledby="market-categories-heading" className="mt-2 flex flex-wrap gap-2">
            {materials.map((material) => (
              <button
                key={material}
                type="button"
                aria-pressed={stream.material === material}
                onClick={() => {
                  const firstStream = DEMO_BY_PRODUCT_STREAMS.find((item) => item.material === material);
                  if (stream.material !== material && firstStream) selectStream(firstStream.id);
                }}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  stream.material === material ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >{material}</button>
            ))}
          </div>
        </div>
        <label htmlFor="pilot-stream-select" className="block max-w-lg text-sm font-semibold text-slate-900">Akış seçin
          <select
            id="pilot-stream-select"
            value={stream.id}
            onChange={(event) => selectStream(event.target.value)}
            className="mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-emerald-700"
          >
            {categoryStreams.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <p className="text-xs text-slate-600">{formatWeeklyQuantity(stream.weeklyQuantityKg)} · {stream.facility.region} · {stream.frequency}</p>
      </section>

      <div role="tablist" aria-label="Pazar alanı" className="flex gap-4 border-b border-slate-200">
        {marketTabs.map(({ id, label }) => (
          <button
            key={id}
            id={`market-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`market-panel-${id}`}
            tabIndex={activeTab === id ? 0 : -1}
            onClick={() => setActiveTab(id)}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === 'Home' ? 'companies' : event.key === 'End' ? 'tracking' : id === 'companies' ? 'tracking' : 'companies';
              setActiveTab(next);
              document.getElementById(`market-tab-${next}`)?.focus();
            }}
            className={`border-b-2 px-2 py-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-emerald-700 ${
              activeTab === id ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >{label}</button>
        ))}
      </div>

      <div id="market-panel-companies" role="tabpanel" data-reveal-panel="" aria-labelledby="market-tab-companies" hidden={activeTab !== 'companies'}>
        <CompanyDirectory
          key={stream.id}
          stream={stream}
          candidates={candidates}
          selected={selectedCompanyIds}
          onSelect={(id, selected) => save(() => setCompanySelected(stream.id, id, selected), selected ? 'Şirket seçime eklendi.' : 'Şirket seçimden çıkarıldı.')}
          onSuggest={(ids) => save(() => addSuggestedCompanies(stream.id, ids), 'Şirket önerileri seçime eklendi.')}
          onTrack={(id) => {
            trackCompany(id);
            focusField('company-followup-heading');
          }}
        />
      </div>

      <div id="market-panel-tracking" role="tabpanel" data-reveal-panel="" aria-labelledby="market-tab-tracking" hidden={activeTab !== 'tracking'} className="space-y-6">
        <ByProductProgress
          steps={progress.steps}
          streamName={stream.name}
          buyerName={selectedBuyer?.buyer.name ?? selectedCompany?.name}
          message={progress.message}
          action={nextAction && {
            label: nextAction.label,
            onClick: () => goToProgressTarget(nextAction.target),
          }}
          secondaryAction={nextAction?.target === 'companies' && demoProfiles.length > 1 ? {
            label: 'Demo koşullarını karşılaştır',
            onClick: () => {
              setComparisonMode('demo');
              focusField('by-product-buyers-heading');
            },
          } : undefined}
        />

        <CompanyFollowUp
          key={stream.id}
          streamId={stream.id}
          companies={trackedCompanies}
          selected={selectedCompany}
          contact={selectedCompanyContact}
          demandSaved={Boolean(companyDemand)}
          onSelect={trackCompany}
          onDemand={editCompanyDemand}
          save={save}
        />

        <p className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-700">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Akışlar demo verisidir. Eklediğiniz talepler ve görüşme kayıtları bu tarayıcıda saklanır. Alıcıyla ayrı kanalda görüşüp yanıtı burada kaydedebilirsiniz.
        </p>
        {storedPilot === null && (
          <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-950">Tarayıcıdaki pilot kayıtları açılamadı.</p>
        )}

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(16rem,1fr)_minmax(0,2.2fr)]">
          <section aria-labelledby="by-product-stream-heading" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h2 id="by-product-stream-heading" className="text-base font-bold text-slate-900">Akış bilgileri</h2>

            <div className="mt-4 rounded-xl bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-600">Haftalık miktar</p>
                <p className="text-xs text-slate-600">
                  {stream.sourceRecordId ? `Demo kayıp kaydı · ${stream.sourceRecordId}` : 'Demo akış'}
                </p>
              </div>
              <p className="mt-1 text-xl font-bold tracking-tight text-slate-950 tabular-nums">
                {formatWeeklyQuantity(stream.weeklyQuantityKg)}
              </p>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-600">Tür</dt>
                <dd className="mt-1 font-semibold">{stream.material}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-600">Çıkış sıklığı</dt>
                <dd className="mt-1 font-semibold">{stream.frequency}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-600">Konum</dt>
                <dd className="mt-1 font-semibold">{stream.facility.region}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-600">Nem oranı</dt>
                <dd className="mt-1 font-semibold">
                  {stream.moisturePercent === null
                    ? <span className="text-amber-900">Ölçüm yok</span>
                    : `%${stream.moisturePercent.toLocaleString('tr-TR')}`}
                </dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-2 border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-600">
              <MapPin className="size-4 shrink-0" aria-hidden="true" /> {stream.facility.name}
            </p>
            <ListingDraftPanel key={stream.id} stream={source} draft={draft} save={save} />
          </section>

          <section aria-labelledby="by-product-buyers-heading" className="min-w-0 space-y-4">
            <BuyerDemandPanel
              demands={demands}
              materials={materials}
              defaultMaterial={stream.material}
              editing={editingDemand}
              company={companyForDemand}
              onEdit={(demand) => {
                setEditingDemand(demand);
                setCompanyForDemand(undefined);
              }}
              onSaved={(demand) => {
                if (demand.material !== stream.material) return;
                setSelectedCompanyId(demand.companyId);
                setSelectedBuyerId(demand.id);
                setBuyerDetailsOpen(true);
                setComparisonMode('off');
              }}
              save={save}
            />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="by-product-buyers-heading" tabIndex={-1} className="text-lg font-bold text-slate-900">{comparisonMode === 'demo' || (demands.length === 0 && demoProfiles.length > 0) ? 'Demo alıcı koşulları' : 'Alıcı koşulları'}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {showComparison ? 'İki alıcı seçip koşulları aynı başlık altında karşılaştırın.' : 'Koşulları görmek için bir profili açın.'}
                </p>
              </div>
              {matches.length > 1 && (
                <button
                  type="button"
                  aria-pressed={showComparison}
                  onClick={() => setComparisonMode(showComparison ? 'off' : 'all')}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                    showComparison ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Columns3 className="size-4" aria-hidden="true" />
                  Yan yana karşılaştır
                </button>
              )}
            </div>
            <div aria-live="polite" className="space-y-2">
              <dl className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {summaryItems.map(({ status, label }) => {
                  const Icon = statusStyles[status].icon;
                  return (
                    <div key={status} className="flex min-w-0 flex-col gap-1 px-2.5 py-3 sm:px-4">
                      <dt className="order-2 text-xs font-medium leading-snug text-slate-600">{label}</dt>
                      <dd className="flex items-center gap-1.5 text-lg font-bold leading-none text-slate-900 tabular-nums">
                        <Icon className={`size-4 shrink-0 rounded-sm ${statusStyles[status].color}`} aria-hidden="true" />
                        {counts[status]}
                      </dd>
                    </div>
                  );
                })}
              </dl>
              {counts.met === 0 && (
                <p className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                  {matches.length === 0
                    ? 'Bu kategori için henüz alıcı talebi kaydedilmedi.'
                    : counts.missing > 0
                    ? 'Uygunluğu değerlendirmek için bilgi eksik.'
                    : 'Bu akış için koşulları karşılayan aday yok.'}
                </p>
              )}
            </div>

            {showComparison && <BuyerComparison key={stream.id + comparisonMode} evaluations={visibleMatches}
              weeklyKg={stream.weeklyQuantityKg} streamId={stream.id} conversations={conversations} onInspect={inspectComparedBuyer} />}
            <ul className="space-y-3" hidden={showComparison}>
              {matches.map((evaluation) => {
                const { buyer, demand, status } = evaluation;
                const isSelected = selectedBuyerId === buyer.id;
                const isOpen = isSelected && buyerDetailsOpen;
                const detailsId = `buyer-details-${buyer.id}`;
                const conversation = conversations.find(({ id }) => id === conversationId(stream.id, buyer.id));
                const provenance = demand
                  ? demand.confirmation ? 'Yerel talep · Teyit kaydı var' : 'Yerel talep · Teyit bekliyor'
                  : 'Demo profil';
                const firstIssue = status === 'met'
                  ? undefined
                  : evaluation.conditions.find((condition) => condition.status === status);
                return (
                  <li key={buyer.id} className={`rounded-xl border bg-white ${isSelected ? 'border-emerald-300' : 'border-slate-200'}`}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        id={`buyer-toggle-${buyer.id}`} aria-controls={detailsId}
                        onClick={() => {
                          setSelectedCompanyId(demand?.companyId);
                          setSelectedBuyerId(buyer.id);
                          setBuyerDetailsOpen(!isOpen);
                        }}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl px-4 py-3.5 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:px-5 ${
                          isOpen ? 'rounded-b-none bg-emerald-50/40' : ''
                        }`}
                      >
                        <span className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-2">
                          <span className="min-w-0">
                            <span className="block text-sm font-bold text-slate-900">{buyer.name}</span>
                            <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                              {provenance} · {buyer.material} · En az {formatWeeklyQuantity(buyer.minimumWeeklyKg)}
                            </span>
                            {firstIssue && (
                              <span className="mt-1.5 block text-xs font-medium leading-relaxed text-slate-700">
                                {firstIssue.label} · {firstIssue.offered}
                              </span>
                            )}
                          </span>
                          <StatusBadge status={status} label={profileLabel(status, demand)} />
                        </span>
                        <ChevronDown className={`mt-0.5 size-4 shrink-0 text-slate-500 ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </button>
                    </h3>
                    <div id={detailsId} hidden={!isOpen}>
                      {isOpen && (
                        <>
                          {demand?.confirmation && (
                            <p className="border-t border-slate-200 px-4 pt-3 text-xs text-slate-600 sm:px-5">
                              Teyit kaydı · {demand.confirmation.source} · {demand.confirmation.date.split('-').reverse().join('.')}
                            </p>
                          )}
                          <BuyerConditions id={`pilot-conditions-${buyer.id}`} evaluation={evaluation} />
                          {(status === 'met' || conversation) && (
                            <div className="px-4 pb-4 sm:px-5">
                              <ConversationForm buyer={buyer} demand={demand} draft={draft} existing={conversation} save={save} />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
        <PilotTrackingPanel key={stream.id} stream={stream} conversations={conversations} observations={observations} save={save} />
      </div>
    </div>
  );
}
