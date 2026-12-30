import type { ByProductStream, DemoBuyerProfile } from '@/shared/types';
import { compareByProduct } from '@/features/by-product-market/data/byProductMatching';
import { COMPANY_LIMIT } from '@/features/by-product-market/data/byProductCompanies';

export interface BuyerDemand extends DemoBuyerProfile {
  companyId?: string;
  confirmation?: { source: string; date: string };
}

export interface CompanySelection {
  streamId: string;
  companyIds: string[];
}

export interface CompanyContact {
  streamId: string;
  companyId: string;
  date: string;
  note: string;
}

export interface ListingDraft {
  sourceRecordId: string;
  stream: ByProductStream;
}

export const REPLY_LABELS = {
  accepted: 'Kabul edildi',
  moreInfo: 'Ek bilgi istendi',
  declined: 'Reddedildi',
} as const;

export type Reply = keyof typeof REPLY_LABELS;

export interface Conversation {
  id: string;
  streamId: string;
  buyerName: string;
  demoBuyer: boolean;
  material: string;
  weeklyQuantityKg: number;
  note: string;
  createdAt: string;
  reply?: { status: Reply; note: string; recordedAt: string };
}

export interface PilotObservation {
  id: string;
  streamId: string;
  candidateFound: boolean;
  gapUnderstood: boolean;
  note: string;
  recordedAt: string;
}

const prefix = 'sustina-pilot:v1:';
type RecordKind = 'demand' | 'listing' | 'conversation' | 'observation' | 'company-selection' | 'company-contact';

function readRecord<T>(kind: RecordKind, id: string): T | undefined {
  const stored = localStorage.getItem(`${prefix}${kind}:${id}`);
  return stored ? JSON.parse(stored) : undefined;
}

function saveRecord<T>(kind: RecordKind, id: string, record: T): T {
  localStorage.setItem(`${prefix}${kind}:${id}`, JSON.stringify(record));
  return record;
}

function listRecords<T>(kind: RecordKind): T[] {
  const keyPrefix = `${prefix}${kind}:`;
  return Object.keys(localStorage).filter((key) => key.startsWith(keyPrefix)).flatMap((key) => {
    try {
      const record = readRecord<T>(kind, key.slice(keyPrefix.length));
      return record ? [record] : [];
    } catch {
      return [];
    }
  });
}

export function readPilot() {
  return {
    demands: listRecords<BuyerDemand>('demand'),
    listings: listRecords<ListingDraft>('listing'),
    conversations: listRecords<Conversation>('conversation'),
    observations: listRecords<PilotObservation>('observation'),
    companySelections: listRecords<CompanySelection>('company-selection'),
    companyContacts: listRecords<CompanyContact>('company-contact'),
  };
}

export function isPilotStorageKey(key: string | null) {
  return key === null || key.startsWith(prefix);
}

export function saveDemand(demand: Omit<BuyerDemand, 'id'>, existingId?: string) {
  const name = demand.name.trim();
  const material = demand.material.trim();
  const regions = demand.regions.map((region) => region.trim()).filter(Boolean);
  const confirmation = demand.confirmation;
  if (!name || !material || regions.length === 0 || !Number.isFinite(demand.minimumWeeklyKg) || demand.minimumWeeklyKg <= 0) {
    throw new Error('Alıcı adını, malzemeyi, kabul bölgesini ve geçerli bir miktarı girin.');
  }
  if (confirmation && (!confirmation.source.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(confirmation.date))) {
    throw new Error('Teyit kaydı için hem kaynağı hem tarihi girin.');
  }
  validateMoisture(demand.maximumMoisturePercent ?? null);
  const id = existingId ?? (demand.companyId ? `company:${demand.companyId}:${material}` : crypto.randomUUID());
  return saveRecord('demand', id, { ...demand, id, name, material, regions });
}

function validateMoisture(value: number | null) {
  if (value !== null && (!Number.isFinite(value) || value < 0 || value > 100)) {
    throw new Error('Nem oranı 0 ile 100 arasında olmalı.');
  }
}

export function createListingDraft(stream: ByProductStream) {
  if (!stream.sourceRecordId) throw new Error('İlan taslağı için bir kayıp kaydı seçin.');
  return readRecord<ListingDraft>('listing', stream.sourceRecordId)
    ?? saveRecord('listing', stream.sourceRecordId, { sourceRecordId: stream.sourceRecordId, stream });
}

export function saveListingMoisture(draft: ListingDraft, moisturePercent: number | null) {
  validateMoisture(moisturePercent);
  const current = readRecord<ListingDraft>('listing', draft.sourceRecordId) ?? draft;
  return saveRecord('listing', draft.sourceRecordId, {
    ...current,
    stream: { ...current.stream, moisturePercent },
  });
}

export function conversationId(streamId: string, buyerId: string) {
  return `${streamId}:${buyerId}`;
}

export function createConversation(draft: ListingDraft, buyer: DemoBuyerProfile | BuyerDemand, note: string) {
  const currentDraft = readRecord<ListingDraft>('listing', draft.sourceRecordId);
  if (!currentDraft) throw new Error('Önce bir ilan taslağı oluşturun.');
  const stream = currentDraft.stream;
  const quantity = stream.weeklyQuantityKg;
  const demand = readRecord<BuyerDemand>('demand', buyer.id);
  const currentBuyer = demand ?? buyer;
  const id = conversationId(stream.id, buyer.id);
  const existing = readRecord<Conversation>('conversation', id);
  if (existing) return existing;
  if (demand && !demand.confirmation) throw new Error('Önce alıcı talebinin teyit kaydını ekleyin.');
  if (quantity === null || compareByProduct(stream, currentBuyer).status !== 'met') {
    throw new Error('Görüşme kaydı açmak için alıcı koşullarını karşılayın.');
  }
  return saveRecord<Conversation>('conversation', id, {
    id, streamId: stream.id, buyerName: currentBuyer.name, demoBuyer: !demand, material: stream.material,
    weeklyQuantityKg: quantity, note: note.trim(), createdAt: new Date().toISOString(),
  });
}

export function saveConversationReply(id: string, status: Reply, note: string) {
  const current = readRecord<Conversation>('conversation', id);
  if (!current || current.reply?.status === 'accepted' || current.reply?.status === 'declined') {
    throw new Error('Bu görüşme kaydı sonuçlandı veya bulunamadı.');
  }
  if (!Object.hasOwn(REPLY_LABELS, status)) throw new Error('Geçerli bir alıcı yanıtı seçin.');
  if (status !== 'accepted' && !note.trim()) throw new Error('Alıcının hangi bilgiyi istediğini veya ret nedenini girin.');
  return saveRecord<Conversation>('conversation', id, {
    ...current, reply: { status, note: note.trim(), recordedAt: new Date().toISOString() },
  });
}

export function saveObservation(observation: Omit<PilotObservation, 'id' | 'recordedAt'>) {
  if ((!observation.candidateFound || !observation.gapUnderstood) && !observation.note.trim()) {
    throw new Error('Gözlemde karşılaşılan engeli yazın.');
  }
  const id = crypto.randomUUID();
  return saveRecord('observation', id, { ...observation, id, recordedAt: new Date().toISOString() });
}

export function setCompanySelected(streamId: string, companyId: string, selected: boolean) {
  const current = readRecord<CompanySelection>('company-selection', streamId)?.companyIds ?? [];
  const companyIds = selected ? [...new Set([...current, companyId])] : current.filter((id) => id !== companyId);
  if (companyIds.length > COMPANY_LIMIT) throw new Error('Bir akış için en fazla beş şirket seçilebilir.');
  return saveRecord('company-selection', streamId, { streamId, companyIds });
}

export function addSuggestedCompanies(streamId: string, suggestions: string[]) {
  const current = readRecord<CompanySelection>('company-selection', streamId)?.companyIds ?? [];
  const companyIds = [...new Set([...current, ...suggestions])].slice(0, COMPANY_LIMIT);
  return saveRecord('company-selection', streamId, { streamId, companyIds });
}

export function saveCompanyContact(contact: CompanyContact) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(contact.date) || !contact.note.trim()) {
    throw new Error('İletişim tarihini ve görüşme notunu girin.');
  }
  return saveRecord('company-contact', conversationId(contact.streamId, contact.companyId), {
    ...contact, note: contact.note.trim(),
  });
}
