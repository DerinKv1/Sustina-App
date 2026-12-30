/**
 * Sustina by Crossfield Society
 * Core TypeScript Definitions & Entities
 */

export type PageRoute =
  | 'bugun'
  | 'analiz-trendler'
  | 'kayip-kaynaklari'
  | 'yan-urun-pazar-alani'
  | 'istasyonlar-vardiyalar'
  | 'raporlar'
  | 'ayarlar';

export type ByProductTab = 'companies' | 'tracking';

export interface ByProductStream {
  id: string;
  sourceRecordId?: string;
  name: string;
  material: string;
  facility: { id?: string; name: string; region: string };
  weeklyQuantityKg: number | null;
  frequency: 'Haftalık' | 'Aylık';
  moisturePercent: number | null;
}

export interface DemoBuyerProfile {
  id: string;
  name: string;
  material: string;
  regions: string[];
  frequency: ByProductStream['frequency'];
  minimumWeeklyKg: number;
  maximumMoisturePercent?: number;
}

export interface Facility {
  id: string;
  name: string;
  location: string;
  isDefault?: boolean;
}

export interface Station {
  id: string;
  name: string;
  type: string;
  status: 'Kritik' | 'İzleniyor' | 'İyi';
  efficiency: number; // percentage e.g. 91
  lossKg: number;
  lossShare: number; // percentage
  trend2Weeks: number; // e.g. +14 or -8
}

export interface Shift {
  id: string;
  name: string;
  shortName: string;
  timeRange: string;
  startTime: string;
  endTime: string;
  isActive?: boolean;
}

export interface ProductGroup {
  id: string;
  name: string;
}

export interface LossCategory {
  id: string;
  name: string;
  shortName: string;
  color: string;
  quantityTon: number;
  percentage: number;
  financialImpactTry: number;
  trend: 'Artış Eğiliminde' | 'Dalgalı' | 'Hafif Artış' | 'Dengeli';
  trendDirection: 'up' | 'down' | 'neutral';
  rootCause: string;
}

export interface HourlyLossPoint {
  hour: string;
  actualKg: number;
  forecastKg: number;
  thresholdKg: number;
  isAnomaly?: boolean;
  anomalyNote?: string;
}

export interface StationLossEvent {
  id: string;
  date: string;
  time: string;
  product: string;
  lossCategory: string;
  quantityKg: number;
  possibleCause: string;
  stationId: string;
  shiftId: string;
}

export interface SustinaInsight {
  title: string;
  finding: string;
  impact?: string;
  possibleCause?: string;
  recommendedAction: string;
  priority?: 'Yüksek Öncelik' | 'Orta Öncelik' | 'Bilgi';
  timestamp?: string;
}

export interface GeneratedReport {
  id: string;
  name: string;
  reportType: 'Yönetici Özeti' | 'Kayıp Kaynakları' | 'İstasyon & Vardiya' | 'Sürdürülebilirlik Özeti';
  dateRange: string;
  facility: string;
  format: 'PDF' | 'Excel' | 'CSV' | 'Google Docs' | 'Google Sheets';
  status: 'Tamamlandı' | 'Hazırlanıyor';
  createdAt: string;
  fileSize?: string;
  url?: string;
  lossSnapshot?: import('@/shared/data/lossReport').LossReportSnapshot;
}

export interface ScheduledReport {
  id: string;
  name: string;
  reportType: string;
  frequency: 'Haftalık' | 'Aylık' | '3 Aylık';
  nextRun: string;
  recipients: string;
  status: 'Aktif' | 'Duraklatıldı';
  format?: 'PDF' | 'Excel' | 'Google Docs' | 'Google Sheets';
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'Yönetici' | 'Düzenleyici';
  status: 'Aktif' | 'Pasif';
  title?: string;
  phone?: string;
}

export interface NotificationSetting {
  id: string;
  title: string;
  description: string;
  inApp: boolean;
  email: boolean;
  mobile: boolean;
}

export interface GlobalFilterState {
  facilityId: string;
  dateRange: string;
  productGroupId: string;
  stationId?: string;
  shiftId?: string;
  timeGranularity?: 'gunluk' | 'haftalik' | 'aylik';
}

export interface AlertItem {
  id: string;
  title: string;
  station: string;
  severity: 'kritik' | 'uyari' | 'bilgi';
  message: string;
  time: string;
  isRead?: boolean;
}
