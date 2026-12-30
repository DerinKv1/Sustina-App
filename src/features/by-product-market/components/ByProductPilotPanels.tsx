import type { FormEvent } from 'react';
import type { ByProductStream, DemoBuyerProfile } from '@/shared/types';
import { formatWeeklyQuantity } from '@/features/by-product-market/data/byProductMatching';
import {
  createConversation, createListingDraft, REPLY_LABELS, saveConversationReply,
  saveDemand, saveListingMoisture, saveObservation,
} from '@/features/by-product-market/data/byProductPilot';
import type { BuyerDemand, Conversation, ListingDraft, PilotObservation, Reply } from '@/features/by-product-market/data/byProductPilot';

type SavePilot = (action: () => void, success: string) => boolean;

const inputClass = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-app-focus';
const buttonClass = 'rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-focus';
const panelClass = 'rounded-xl border border-slate-200 bg-white';
const summaryClass = 'cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-app-focus';

function readNumber(value: FormDataEntryValue | null) {
  const text = String(value ?? '').trim();
  return text === '' ? null : Number(text);
}

export function BuyerDemandPanel({ demands, materials, defaultMaterial, editing, company, onEdit, onSaved, save }: {
  demands: BuyerDemand[];
  materials: string[];
  defaultMaterial: string;
  editing?: BuyerDemand;
  company?: { id: string; name: string };
  onEdit: (demand?: BuyerDemand) => void;
  onSaved: (demand: BuyerDemand) => void;
  save: SavePilot;
}) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const source = String(fields.get('confirmationSource')).trim();
    const date = String(fields.get('confirmationDate')).trim();
    const saved = save(() => onSaved(saveDemand({
      companyId: editing?.companyId ?? company?.id,
      name: String(fields.get('buyerName')),
      material: String(fields.get('material')),
      regions: String(fields.get('regions')).split(','),
      frequency: fields.get('frequency') === 'Aylık' ? 'Aylık' : 'Haftalık',
      minimumWeeklyKg: readNumber(fields.get('minimumKg')) ?? 0,
      maximumMoisturePercent: readNumber(fields.get('maximumMoisture')) ?? undefined,
      confirmation: source || date ? { source, date } : undefined,
    }, editing?.id)), 'Alıcı talebi kaydedildi.');
    if (saved) {
      form.reset();
      onEdit();
    }
  };

  return (
    <details className={panelClass}>
      <summary className={summaryClass}>Alıcı talepleri · {demands.length} yerel kayıt</summary>
      <div className="space-y-4 border-t border-slate-200 px-4 py-4">
        {demands.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {demands.map((demand) => (
              <li key={demand.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="break-words">
                  <strong>{demand.name}</strong> · {demand.confirmation ? 'Teyit kaydı var' : 'Teyit bekliyor'}
                </span>
                <button type="button" onClick={() => onEdit(demand)} className="rounded px-2 py-1 font-semibold text-emerald-800 hover:bg-emerald-50">
                  Düzenle<span className="sr-only"> {demand.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <form key={editing?.id ?? company?.id ?? defaultMaterial} onSubmit={handleSubmit} className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900">{editing ? 'Talebi düzenle' : 'Yeni alıcı talebi'}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold">Alıcı adı
              <input id="pilot-buyer-name" name="buyerName" required maxLength={100} defaultValue={editing?.name ?? company?.name} className={inputClass} />
            </label>
            <label className="text-xs font-semibold">Aranan yan ürün
              <select name="material" defaultValue={editing?.material ?? defaultMaterial} className={inputClass}>
                {(company || editing?.companyId ? [editing?.material ?? defaultMaterial] : materials).map((material) => <option key={material}>{material}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold">Asgari miktar (kg/hafta)
              <input name="minimumKg" type="number" min="0.01" step="0.01" required defaultValue={editing?.minimumWeeklyKg} className={inputClass} />
            </label>
            <label className="text-xs font-semibold">Teslim sıklığı
              <select name="frequency" defaultValue={editing?.frequency} className={inputClass}>
                <option>Haftalık</option><option>Aylık</option>
              </select>
            </label>
            <label className="text-xs font-semibold">Kabul bölgeleri
              <input name="regions" required maxLength={200} placeholder="Bursa, Yalova" defaultValue={editing?.regions.join(', ')} className={inputClass} />
            </label>
            <label className="text-xs font-semibold">Azami nem (%) · isteğe bağlı
              <input name="maximumMoisture" type="number" min="0" max="100" step="0.01" defaultValue={editing?.maximumMoisturePercent} className={inputClass} />
            </label>
          </div>
          <fieldset className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-2">
            <legend className="px-1 text-xs font-semibold text-slate-700">Talep teyidi · isteğe bağlı</legend>
            <label className="text-xs font-semibold">Teyit kaynağı
              <input id="pilot-confirmation-source" name="confirmationSource" maxLength={120} placeholder="Örn. Satın alma görüşmesi" defaultValue={editing?.confirmation?.source} className={inputClass} />
            </label>
            <label className="text-xs font-semibold">Son teyit tarihi
              <input name="confirmationDate" type="date" defaultValue={editing?.confirmation?.date} className={inputClass} />
            </label>
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button className={buttonClass}>Talebi kaydet</button>
            {(editing || company) && (
              <button type="button" onClick={() => onEdit()} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                Vazgeç
              </button>
            )}
          </div>
        </form>
      </div>
    </details>
  );
}

export function ListingDraftPanel({ stream, draft, save }: {
  stream: ByProductStream;
  draft?: ListingDraft;
  save: SavePilot;
}) {
  if (!stream.sourceRecordId) return null;

  if (!draft) {
    return (
      <div className="mt-4 border-t border-slate-200 pt-4">
        <button id="pilot-listing-start" type="button" className={buttonClass} onClick={() => save(() => createListingDraft(stream), 'İlan taslağı oluşturuldu.')}>
          İlan taslağı oluştur
        </button>
      </div>
    );
  }

  return (
    <form
      className="mt-4 space-y-3 border-t border-slate-200 pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        save(() => saveListingMoisture(draft, readNumber(fields.get('measuredMoisture'))), 'Ölçüm kaydedildi. Eşleşmeler güncellendi.');
      }}
    >
      <h3 className="text-sm font-bold">İlan taslağı</h3>
      <p className="text-xs text-slate-600">Kaynak {draft.sourceRecordId} · {formatWeeklyQuantity(draft.stream.weeklyQuantityKg)}</p>
      <label className="block text-xs font-semibold">Ölçülen nem (%)
        <input id="pilot-measured-moisture" name="measuredMoisture" type="number" min="0" max="100" step="0.01" defaultValue={draft.stream.moisturePercent ?? ''} className={inputClass} />
      </label>
      <button className={buttonClass}>Ölçümü kaydet</button>
    </form>
  );
}

export function ConversationForm({ buyer, demand, draft, existing, save }: {
  buyer: DemoBuyerProfile;
  demand?: BuyerDemand;
  draft?: ListingDraft;
  existing?: Conversation;
  save: SavePilot;
}) {
  if (existing) return <a className="text-sm font-semibold text-emerald-800 underline" href="#pilot-tracking">Görüşme kaydını takip et</a>;
  if (!draft) return <p className="text-sm text-slate-600">Görüşme kaydı için önce kaynak kaydından ilan taslağı oluşturun.</p>;
  if (demand && !demand.confirmation) return <p className="text-sm text-slate-600">Görüşme kaydından önce alıcının talebini teyit edip kayda ekleyin.</p>;

  return (
    <form
      className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        save(() => createConversation(draft, buyer, String(fields.get('conversationNote'))), 'Görüşme kaydı pilot takibine eklendi.');
      }}
    >
      <p className="text-sm font-semibold">{draft.stream.material} · {formatWeeklyQuantity(draft.stream.weeklyQuantityKg)}</p>
      <label className="block text-xs font-semibold">Görüşme notu · isteğe bağlı
        <textarea id={`pilot-conversation-note-${buyer.id}`} name="conversationNote" rows={2} maxLength={500} className={inputClass} />
      </label>
      <button className={buttonClass}>Görüşme kaydı oluştur</button>
    </form>
  );
}

export function PilotTrackingPanel({ stream, conversations, observations, save }: {
  stream: ByProductStream;
  conversations: Conversation[];
  observations: PilotObservation[];
  save: SavePilot;
}) {
  const accepted = conversations.filter(({ reply }) => reply?.status === 'accepted').length;
  const blockers = observations.filter(({ candidateFound, gapUnderstood }) => !candidateFound || !gapUnderstood).length;

  return (
    <section id="pilot-tracking" aria-labelledby="pilot-tracking-heading" className="scroll-mt-20 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div>
        <h2 id="pilot-tracking-heading" className="text-base font-bold">Pilot takibi</h2>
        <p className="mt-1 text-sm text-slate-600">{stream.name} · Yerel prova kayıtları</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-4">
        <div><dt>Görüşme kaydı</dt><dd className="mt-1 font-bold">{conversations.length}</dd></div>
        <div><dt>Kabul</dt><dd className="mt-1 font-bold">{accepted}</dd></div>
        <div><dt>Pilot gözlemi</dt><dd className="mt-1 font-bold">{observations.length}</dd></div>
        <div><dt>Zorluk görülen gözlem</dt><dd className="mt-1 font-bold">{blockers}</dd></div>
      </dl>
      {conversations.length === 0 && <p className="text-sm text-slate-600">Bu akışa ait görüşme kaydı henüz yok.</p>}
      {conversations.map((record) => (
        <details key={record.id} className={panelClass}>
          <summary className={summaryClass}>
            {record.buyerName} · {record.reply ? REPLY_LABELS[record.reply.status] : 'Yanıt bekleniyor'}
          </summary>
          <div className="space-y-3 border-t border-slate-200 p-4 text-sm">
            <p>{record.demoBuyer ? 'Demo alıcı' : 'Yerel alıcı kaydı'} · {record.material} · {formatWeeklyQuantity(record.weeklyQuantityKg)}</p>
            {record.note && <p className="break-words text-slate-700">{record.note}</p>}
            {record.reply?.note && <p className="break-words text-slate-700">Son yanıt · {record.reply.note}</p>}
            {(!record.reply || record.reply.status === 'moreInfo') && (
              <form
                className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto]"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const fields = new FormData(form);
                  const status = fields.get('replyStatus') as Reply;
                  if (save(() => saveConversationReply(record.id, status, String(fields.get('replyNote'))), 'Alıcı yanıtı kaydedildi.')) form.reset();
                }}
              >
                <label className="text-xs font-semibold">Alıcı yanıtı
                  <select id={`pilot-reply-${record.id}`} name="replyStatus" className={inputClass}>
                    {Object.entries(REPLY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold">Yanıt notu
                  <input name="replyNote" maxLength={500} className={inputClass} />
                </label>
                <button className={buttonClass}>Yanıtı kaydet</button>
              </form>
            )}
          </div>
        </details>
      ))}
      <details className={panelClass}>
        <summary className={summaryClass}>Pilot gözlemi ekle</summary>
        <form
          className="grid gap-3 border-t border-slate-200 p-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const fields = new FormData(form);
            if (save(() => saveObservation({
              streamId: stream.id,
              candidateFound: fields.get('candidateFound') === 'yes',
              gapUnderstood: fields.get('gapUnderstood') === 'yes',
              note: String(fields.get('observationNote')).trim(),
            }), 'Pilot gözlemi kaydedildi.')) form.reset();
          }}
        >
          <label className="text-xs font-semibold">Kullanıcı doğru adayı buldu mu?
            <select name="candidateFound" required defaultValue="" className={inputClass}>
              <option value="" disabled>Seçin</option><option value="yes">Evet</option><option value="no">Hayır</option>
            </select>
          </label>
          <label className="text-xs font-semibold">Eksik koşulu doğru belirledi mi?
            <select name="gapUnderstood" required defaultValue="" className={inputClass}>
              <option value="" disabled>Seçin</option><option value="yes">Evet</option><option value="no">Hayır</option>
            </select>
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Engel veya gözlem
            <textarea name="observationNote" rows={2} maxLength={500} className={inputClass} />
          </label>
          <div><button className={buttonClass}>Gözlemi kaydet</button></div>
        </form>
      </details>
      {observations.length > 0 && (
        <ul className="divide-y divide-slate-100 text-sm">
          {observations.map((observation) => (
            <li key={observation.id} className="space-y-1 py-2">
              <p>Aday bulundu · {observation.candidateFound ? 'Evet' : 'Hayır'} / Eksik koşul anlaşıldı · {observation.gapUnderstood ? 'Evet' : 'Hayır'}</p>
              {observation.note && <p className="break-words text-slate-600">{observation.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
