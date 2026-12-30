import type { ByProductStream } from '@/shared/types';
import type { compareByProduct } from '@/features/by-product-market/data/byProductMatching';
import { REPLY_LABELS } from '@/features/by-product-market/data/byProductPilot';
import type { BuyerDemand, Conversation, ListingDraft } from '@/features/by-product-market/data/byProductPilot';

export type ProgressStep = {
  label: string;
  status: 'complete' | 'waiting' | 'blocked' | 'upcoming';
  detail: string;
};

export type ProgressTarget =
  | 'stream'
  | 'listing'
  | 'companies'
  | 'company-contact'
  | 'company-demand'
  | 'new-demand'
  | 'confirmation'
  | 'moisture'
  | 'conditions'
  | 'conversation'
  | 'reply';

type ProgressAction = { label: string; target: ProgressTarget };
type ActionableStep = ProgressStep & { action?: ProgressAction };

export function getByProductProgress({ stream, draft, evaluation, conversation, company }: {
  stream: ByProductStream;
  draft?: ListingDraft;
  evaluation?: ReturnType<typeof compareByProduct> & { demand?: BuyerDemand };
  conversation?: Conversation;
  company?: { contacted: boolean };
}) {
  const hasSource = Boolean(stream.sourceRecordId) && stream.weeklyQuantityKg !== null;
  const confirmation = evaluation?.demand?.confirmation;
  const conditionIssue = evaluation?.conditions.find(({ status }) => status === evaluation.status);
  const missingMoisture = evaluation?.status === 'missing' && conditionIssue?.label === 'Nem oranı';
  const replyStatus = conversation?.reply?.status;
  const hasResult = replyStatus === 'accepted' || replyStatus === 'declined';
  const resultDetail = hasResult
    ? REPLY_LABELS[replyStatus]
    : replyStatus === 'moreInfo'
      ? 'Ek bilgi bekleniyor.'
      : conversation ? 'Alıcı yanıtı bekleniyor.' : 'Görüşme sonrası yanıtı kaydedin.';

  const steps: ActionableStep[] = [
    {
      label: 'Yan ürün kaydı',
      status: hasSource ? 'complete' : 'waiting',
      detail: hasSource ? `Kaynak kayıt hazır · ${stream.sourceRecordId}` : 'Kaynak kaydı ve miktarı olan bir akış seçin.',
      action: { label: 'Akış seç', target: 'stream' },
    },
    {
      label: 'İlan taslağı',
      status: draft ? 'complete' : hasSource ? 'waiting' : 'upcoming',
      detail: draft ? 'Taslak oluşturuldu.' : 'Kaynak kaydından taslak oluşturun.',
      action: { label: 'Taslağa git', target: 'listing' },
    },
    {
      label: 'Alıcı talebi',
      status: confirmation ? 'complete' : draft ? 'waiting' : 'upcoming',
      detail: confirmation
        ? 'Teyit kaydı var.'
        : evaluation
          ? evaluation.demand ? 'Talep teyidi bekleniyor.' : 'Örnek profil · Teyit kaydı yok.'
          : company
            ? company.contacted ? 'Alıcı talebini kaydedin.' : 'Şirketle iletişim bekleniyor.'
            : 'Görüşebileceğiniz şirket adaylarını inceleyin.',
      action: evaluation
        ? evaluation.demand
          ? { label: 'Teyit kaydını aç', target: 'confirmation' }
          : { label: 'Alıcı talebi ekle', target: 'new-demand' }
        : company
          ? company.contacted
            ? { label: 'Alıcı talebi oluştur', target: 'company-demand' }
            : { label: 'İletişim kaydına git', target: 'company-contact' }
          : { label: 'Şirket adaylarını incele', target: 'companies' },
    },
    {
      label: 'Koşul kontrolü',
      status: evaluation?.status === 'met'
        ? 'complete'
        : evaluation?.status === 'unmet' ? 'blocked' : evaluation ? 'waiting' : 'upcoming',
      detail: evaluation?.status === 'met'
        ? 'Koşullar karşılanıyor.'
        : missingMoisture
          ? 'Nem ölçümü bekleniyor.'
          : conditionIssue
            ? `${conditionIssue.label} · ${conditionIssue.status === 'unmet' ? 'Koşul karşılanmıyor.' : 'Bilgi eksik.'}`
            : 'Alıcı seçildiğinde koşullar karşılaştırılır.',
      action: missingMoisture && draft
        ? { label: 'Ölçümü gir', target: 'moisture' }
        : { label: 'Koşulları incele', target: 'conditions' },
    },
    {
      label: 'Görüşme',
      status: conversation ? 'complete' : draft && evaluation?.status === 'met' ? 'waiting' : 'upcoming',
      detail: conversation ? 'Görüşme kaydı açıldı.' : 'Koşullar tamamlandığında görüşme kaydı açın.',
      action: { label: 'Görüşme formuna git', target: 'conversation' },
    },
    {
      label: 'Sonuç',
      status: hasResult ? 'complete' : conversation ? 'waiting' : 'upcoming',
      detail: resultDetail,
      action: { label: 'Yanıt kaydına git', target: 'reply' },
    },
  ];

  const next = steps.find(({ status }) => status !== 'complete');
  return {
    steps,
    message: next?.detail ?? `Sonuç kaydedildi · ${resultDetail}`,
    action: next?.action,
  };
}
