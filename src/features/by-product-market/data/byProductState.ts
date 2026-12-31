import { DEMO_BUYER_PROFILES, DEMO_BY_PRODUCT_STREAMS } from '@/features/by-product-market/data/byProductDemo';
import { compareByProduct } from '@/features/by-product-market/data/byProductMatching';
import { catalogCandidates } from '@/features/by-product-market/data/byProductCompanies';
import { conversationId } from '@/features/by-product-market/data/byProductPilot';
import type { BuyerDemand, readPilot } from '@/features/by-product-market/data/byProductPilot';
import { getByProductProgress } from '@/features/by-product-market/data/byProductProgress';
import type { ProgressTarget } from '@/features/by-product-market/data/byProductProgress';

export type ComparisonMode = 'off' | 'all' | 'demo';
export type PilotData = ReturnType<typeof readPilot>;
export type BuyerEvaluation = ReturnType<typeof compareByProduct> & { demand?: BuyerDemand };

export const MARKET_SUMMARY_ITEMS = [
  { status: 'met', label: 'Koşulları karşılayan' },
  { status: 'missing', label: 'Bilgisi eksik' },
  { status: 'unmet', label: 'Koşulu karşılamayan' },
] as const;

export const MARKET_MATERIALS = [...new Set(DEMO_BY_PRODUCT_STREAMS.map(({ material }) => material))];

export const EMPTY_PILOT: PilotData = {
  demands: [],
  listings: [],
  conversations: [],
  observations: [],
  companySelections: [],
  companyContacts: [],
};

export const MARKET_TABS = [
  { id: 'companies', label: 'Şirket adayları' },
  { id: 'tracking', label: 'Süreç Takibi' },
] as const;

export function deriveMarketViewModel({
  pilot,
  streamId,
  selectedCompanyId,
  selectedBuyerId,
  comparisonMode,
}: {
  pilot: PilotData;
  streamId: string;
  selectedCompanyId?: string;
  selectedBuyerId?: string;
  comparisonMode: ComparisonMode;
}) {
  const showComparison = comparisonMode !== 'off';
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
    stream,
    draft,
    evaluation: selectedBuyer,
    conversation: selectedConversation,
    company: selectedCompany && { contacted: Boolean(selectedCompanyContact) },
  });
  const nextAction = progress.action;
  const visibleMatches = comparisonMode === 'demo' ? demoMatches : matches;
  const counts = { met: 0, missing: 0, unmet: 0 };
  for (const { status } of visibleMatches) counts[status] += 1;

  return {
    showComparison,
    source,
    draft,
    stream,
    categoryStreams,
    demands,
    candidates,
    selectedCompanyIds,
    trackedIds,
    trackedCompanies,
    selectedCompany,
    selectedCompanyContact,
    companyDemand,
    demoProfiles,
    demoMatches,
    matches,
    conversations,
    observations,
    selectedBuyer,
    selectedConversation,
    progress,
    nextAction,
    visibleMatches,
    counts,
  };
}

export function progressTargetElementId(
  target: ProgressTarget,
  context: { selectedBuyerId?: string; selectedConversationId?: string }
): string {
  const targets: Record<ProgressTarget, string> = {
    companies: 'company-directory-heading',
    'company-demand': 'pilot-buyer-name',
    stream: 'pilot-stream-select',
    listing: 'pilot-listing-start',
    'company-contact': 'pilot-company-contact-date',
    'new-demand': 'pilot-buyer-name',
    confirmation: 'pilot-confirmation-source',
    moisture: 'pilot-measured-moisture',
    conditions: `pilot-conditions-${context.selectedBuyerId}`,
    conversation: `pilot-conversation-note-${context.selectedBuyerId}`,
    reply: `pilot-reply-${context.selectedConversationId}`,
  };
  return targets[target];
}
