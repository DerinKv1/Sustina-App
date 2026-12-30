import {
  Facility,
  Station,
  Shift,
  ProductGroup,
  LossCategory,
  HourlyLossPoint,
  StationLossEvent,
  GeneratedReport,
  ScheduledReport,
  UserAccount,
  NotificationSetting,
  AlertItem,
} from '@/shared/types';

export const FACILITIES: Facility[] = [
  { id: 'maslak', name: 'Merkez Üretim Mutfağı - Maslak', location: 'İstanbul / Maslak', isDefault: true },
  { id: 'test', name: 'Üretim Testi', location: 'Kocaeli / Gebze' },
  { id: 'kartal', name: 'Anadolu Dağıtım Mutfağı - Kartal', location: 'İstanbul / Kartal' },
];

export const PRODUCT_GROUPS: ProductGroup[] = [
  { id: 'all', name: 'Tüm Ürün Grupları' },
  { id: 'hot', name: 'Sıcak Yemekler' },
  { id: 'cold', name: 'Soğuk & Salata / Meze' },
  { id: 'bakery', name: 'Unlu Mamuller & Pastane' },
  { id: 'meat', name: 'Et & Tavuk Hazırlık' },
];

export const SHIFTS: Shift[] = [
  { id: 'all', name: 'Tüm Gün', shortName: 'Tüm Gün', timeRange: '06:00 – 06:00', startTime: '06:00', endTime: '06:00' },
  { id: 'shift-1', name: 'Vardiya 1 (Sabah)', shortName: 'Vardiya 1', timeRange: '06:00 – 14:00', startTime: '06:00', endTime: '14:00' },
  { id: 'shift-2', name: 'Vardiya 2 (Öğle - Aktif)', shortName: 'Vardiya 2', timeRange: '14:00 – 22:00', startTime: '14:00', endTime: '22:00', isActive: true },
  { id: 'shift-3', name: 'Vardiya 3 (Akşam)', shortName: 'Vardiya 3', timeRange: '22:00 – 06:00', startTime: '22:00', endTime: '06:00' },
];

export const STATIONS: Station[] = [
  { id: 'paketleme', name: 'Paketleme', type: 'Son Kontrol & Ambalaj', status: 'Kritik', efficiency: 91, lossKg: 920, lossShare: 28, trend2Weeks: 14 },
  { id: 'dolum', name: 'Dolum', type: 'Porsiyonlama & Hat', status: 'İzleniyor', efficiency: 94, lossKg: 710, lossShare: 22, trend2Weeks: 7 },
  { id: 'pisirme', name: 'Pişirme', type: 'Sıcak Üretim', status: 'İyi', efficiency: 96, lossKg: 530, lossShare: 16, trend2Weeks: -8 },
  { id: 'soguk-meze', name: 'Soğuk & Meze', type: 'Soğuk Mutfak', status: 'İyi', efficiency: 95, lossKg: 420, lossShare: 13, trend2Weeks: -11 },
  { id: 'hazirlik', name: 'Hazırlık', type: 'Ön Hazırlık & Doğrama', status: 'İzleniyor', efficiency: 93, lossKg: 360, lossShare: 11, trend2Weeks: 4 },
  { id: 'bulasikhane', name: 'Bulaşıkhane', type: 'Yıkama & Hijyen', status: 'İyi', efficiency: 97, lossKg: 190, lossShare: 6, trend2Weeks: -15 },
  { id: 'depo', name: 'Depo', type: 'Hammadde & Soğuk Hava', status: 'İyi', efficiency: 98, lossKg: 110, lossShare: 3, trend2Weeks: -18 },
];

export const LOSS_CATEGORIES: LossCategory[] = [
  {
    id: 'asiri-uretim',
    name: 'Aşırı Üretim',
    shortName: 'Aşırı Ür.',
    color: 'var(--chart-1)',
    quantityTon: 5.1,
    percentage: 41,
    financialImpactTry: 255000,
    trend: 'Artış Eğiliminde',
    trendDirection: 'up',
    rootCause: 'Talep tahmin farklılıkları, planlama hataları.',
  },
  {
    id: 'fire-bozulma',
    name: 'Fire / Bozulma',
    shortName: 'Fire',
    color: 'var(--chart-2)',
    quantityTon: 2.8,
    percentage: 23,
    financialImpactTry: 140000,
    trend: 'Dalgalı',
    trendDirection: 'neutral',
    rootCause: 'Raf ömrü, saklama koşulları, proses sıcaklıkları.',
  },
  {
    id: 'proses-kaybi',
    name: 'Proses Kaybı',
    shortName: 'Proses',
    color: 'var(--chart-3)',
    quantityTon: 1.9,
    percentage: 15,
    financialImpactTry: 95000,
    trend: 'Hafif Artış',
    trendDirection: 'up',
    rootCause: 'Üretim sırasında oluşan teknik kayıplar.',
  },
  {
    id: 'ellecleme-depolama',
    name: 'Elleçleme / Depolama',
    shortName: 'Elleçleme',
    color: 'var(--chart-4)',
    quantityTon: 1.4,
    percentage: 11,
    financialImpactTry: 70000,
    trend: 'Dengeli',
    trendDirection: 'neutral',
    rootCause: 'Taşıma, depolama ve elleçleme süreçlerindeki kayıplar.',
  },
  {
    id: 'kalite-reddi',
    name: 'Kalite Reddi',
    shortName: 'Kalite Reddi',
    color: 'var(--chart-5)',
    quantityTon: 1.2,
    percentage: 10,
    financialImpactTry: 60000,
    trend: 'Artış Eğiliminde',
    trendDirection: 'up',
    rootCause: 'Kalite kriterlerini karşılamayan ürünler.',
  },
];

// Today's hourly loss points for primary curve (06:00 to 16:00 active)
export const TODAY_HOURLY_LOSS: HourlyLossPoint[] = [
  { hour: '06:00', actualKg: 7.2, forecastKg: 6.5, thresholdKg: 25.0 },
  { hour: '07:00', actualKg: 14.8, forecastKg: 11.2, thresholdKg: 25.0 },
  { hour: '08:00', actualKg: 16.5, forecastKg: 14.0, thresholdKg: 25.0 },
  { hour: '09:00', actualKg: 20.4, forecastKg: 18.2, thresholdKg: 25.0 },
  { hour: '10:00', actualKg: 21.0, forecastKg: 20.5, thresholdKg: 25.0 },
  { hour: '11:00', actualKg: 24.2, forecastKg: 22.8, thresholdKg: 25.0 },
  {
    hour: '12:00',
    actualKg: 34.5,
    forecastKg: 24.1,
    thresholdKg: 25.0,
    isAnomaly: true,
    anomalyNote: '12:30 Tepe Noktası: 34.5 kg / Öğle Servis Yoğunluğu: +%38 Tolerans Aşımı',
  },
  { hour: '13:00', actualKg: 24.6, forecastKg: 21.0, thresholdKg: 25.0 },
  { hour: '14:00', actualKg: 14.1, forecastKg: 17.5, thresholdKg: 25.0 },
  { hour: '15:00', actualKg: 8.2, forecastKg: 15.0, thresholdKg: 25.0 },
  { hour: '16:00', actualKg: 9.1, forecastKg: 14.2, thresholdKg: 25.0 },
];

// Station x Loss Category Heatmap Data (kg)
export const STATION_LOSS_MATRIX: Record<string, Record<string, number>> = {
  hazirlik: { 'asiri-uretim': 12, 'fire-bozulma': 28, 'proses-kaybi': 18, 'ellecleme-depolama': 10, 'kalite-reddi': 8 },
  kesim: { 'asiri-uretim': 20, 'fire-bozulma': 16, 'proses-kaybi': 42, 'ellecleme-depolama': 12, 'kalite-reddi': 6 },
  pisirme: { 'asiri-uretim': 48, 'fire-bozulma': 22, 'proses-kaybi': 64, 'ellecleme-depolama': 14, 'kalite-reddi': 18 },
  dolum: { 'asiri-uretim': 72, 'fire-bozulma': 88, 'proses-kaybi': 20, 'ellecleme-depolama': 16, 'kalite-reddi': 34 },
  paketleme: { 'asiri-uretim': 120, 'fire-bozulma': 64, 'proses-kaybi': 26, 'ellecleme-depolama': 58, 'kalite-reddi': 48 },
  'soguk-meze': { 'asiri-uretim': 16, 'fire-bozulma': 34, 'proses-kaybi': 12, 'ellecleme-depolama': 28, 'kalite-reddi': 20 },
  bulasikhane: { 'asiri-uretim': 8, 'fire-bozulma': 26, 'proses-kaybi': 10, 'ellecleme-depolama': 42, 'kalite-reddi': 14 },
  depo: { 'asiri-uretim': 14, 'fire-bozulma': 18, 'proses-kaybi': 16, 'ellecleme-depolama': 62, 'kalite-reddi': 8 },
};

// Weekly Day x Shift Loss Heatmap (kg)
export interface WeeklyShiftLossRow {
  day: string;
  shift1: number; // 06:00 - 14:00
  shift2: number; // 14:00 - 22:00
  shift3: number; // 22:00 - 06:00
}

export const WEEKLY_SHIFT_LOSS: WeeklyShiftLossRow[] = [
  { day: 'Pazartesi', shift1: 38, shift2: 72, shift3: 19 },
  { day: 'Salı', shift1: 42, shift2: 58, shift3: 14 },
  { day: 'Çarşamba', shift1: 35, shift2: 65, shift3: 22 },
  { day: 'Perşembe', shift1: 46, shift2: 84, shift3: 26 },
  { day: 'Cuma', shift1: 68, shift2: 118, shift3: 34 },
  { day: 'Cumartesi', shift1: 74, shift2: 104, shift3: 41 },
  { day: 'Pazar', shift1: 52, shift2: 62, shift3: 18 },
];

// Recent Operational Events
export const RECENT_LOSS_EVENTS: StationLossEvent[] = [
  {
    id: 'evt-1',
    date: '15 Ara',
    time: '15:20',
    product: 'Ürün A (Hünkar Beğendi)',
    lossCategory: 'Aşırı Üretim',
    quantityKg: 180,
    possibleCause: 'Planlama sapması',
    stationId: 'paketleme',
    shiftId: 'shift-2',
  },
  {
    id: 'evt-2',
    date: '15 Ara',
    time: '16:10',
    product: 'Ürün A (Sıcak Porsiyon)',
    lossCategory: 'Kalite Reddi',
    quantityKg: 95,
    possibleCause: 'Ambalaj hatası',
    stationId: 'paketleme',
    shiftId: 'shift-2',
  },
  {
    id: 'evt-3',
    date: '16 Ara',
    time: '14:45',
    product: 'Ürün B (Mevsim Salatası)',
    lossCategory: 'Fire / Bozulma',
    quantityKg: 72,
    possibleCause: 'Proses sıcaklığı',
    stationId: 'paketleme',
    shiftId: 'shift-2',
  },
  {
    id: 'evt-4',
    date: '17 Ara',
    time: '17:30',
    product: 'Ürün A (Çorba Hazırlık)',
    lossCategory: 'Aşırı Üretim',
    quantityKg: 60,
    possibleCause: 'Talep tahmini hatası',
    stationId: 'paketleme',
    shiftId: 'shift-2',
  },
  {
    id: 'evt-5',
    date: '18 Ara',
    time: '15:10',
    product: 'Ürün C (Tatlı Grubu)',
    lossCategory: 'Elleçleme / Depolama',
    quantityKg: 48,
    possibleCause: 'Taşıma sırasında hasar',
    stationId: 'paketleme',
    shiftId: 'shift-2',
  },
  {
    id: 'evt-6',
    date: '19 Ara',
    time: '11:15',
    product: 'Sebze Garnitür',
    lossCategory: 'Proses Kaybı',
    quantityKg: 35,
    possibleCause: 'Kesim bıçağı kalibrasyon sapması',
    stationId: 'kesim',
    shiftId: 'shift-1',
  },
  {
    id: 'evt-7',
    date: '20 Ara',
    time: '13:00',
    product: 'Fırın Tavuk',
    lossCategory: 'Kalite Reddi',
    quantityKg: 52,
    possibleCause: 'Reçete sıcaklık sapması',
    stationId: 'pisirme',
    shiftId: 'shift-1',
  },
];

// Initial Generated Reports List
export const INITIAL_REPORTS: GeneratedReport[] = [
  {
    id: 'rep-1',
    name: 'Aralık 2024 – Yönetici Özeti',
    reportType: 'Yönetici Özeti',
    dateRange: '01 – 31 Ara 2024',
    facility: 'Maslak',
    format: 'PDF',
    status: 'Tamamlandı',
    createdAt: '31 Ara 2024',
    fileSize: '2.4 MB',
  },
  {
    id: 'rep-2',
    name: 'Paketleme İstasyonu Analizi',
    reportType: 'Kayıp Kaynakları',
    dateRange: '01 – 28 Ara 2024',
    facility: 'Maslak',
    format: 'PDF',
    status: 'Tamamlandı',
    createdAt: '28 Ara 2024',
    fileSize: '1.8 MB',
  },
  {
    id: 'rep-3',
    name: 'Kasım 2024 – Operasyonel Rapor',
    reportType: 'İstasyon & Vardiya',
    dateRange: '01 – 30 Kas 2024',
    facility: 'Maslak',
    format: 'Excel',
    status: 'Tamamlandı',
    createdAt: '30 Kas 2024',
    fileSize: '840 KB',
  },
  {
    id: 'rep-4',
    name: 'Vardiya Analizi – Ekim 2024',
    reportType: 'İstasyon & Vardiya',
    dateRange: '01 – 31 Eki 2024',
    facility: 'Maslak',
    format: 'PDF',
    status: 'Tamamlandı',
    createdAt: '31 Eki 2024',
    fileSize: '3.1 MB',
  },
  {
    id: 'rep-5',
    name: 'Sürdürülebilirlik Raporu – Q4 2024',
    reportType: 'Sürdürülebilirlik Özeti',
    dateRange: '01 Eki – 31 Ara 2024',
    facility: 'Maslak',
    format: 'PDF',
    status: 'Tamamlandı',
    createdAt: '15 Oca 2025',
    fileSize: '4.2 MB',
  },
];

// Scheduled Reports List
export const INITIAL_SCHEDULED_REPORTS: ScheduledReport[] = [
  {
    id: 'sch-1',
    name: 'Haftalık Yönetici Özeti',
    reportType: 'Yönetici Özeti',
    frequency: 'Haftalık',
    nextRun: '6 Oca 2025',
    recipients: 'yonetim@sustina.com',
    status: 'Aktif',
  },
  {
    id: 'sch-2',
    name: 'Aylık Sürdürülebilirlik Raporu',
    reportType: 'Sürdürülebilirlik Özeti',
    frequency: 'Aylık',
    nextRun: '1 Şub 2025',
    recipients: 'surdurulebilirlik@sustina.com',
    status: 'Aktif',
  },
  {
    id: 'sch-3',
    name: 'Çeyreklik Kayıp Analizi',
    reportType: 'Kayıp Kaynakları',
    frequency: '3 Aylık',
    nextRun: '1 Nis 2025',
    recipients: 'operasyon@sustina.com',
    status: 'Aktif',
  },
];

// System Users (ONLY Derin Kaplan and Yasin Polat per requirement 11)
export const SYSTEM_USERS: UserAccount[] = [
  {
    id: 'usr-1',
    name: 'Derin Kaplan',
    email: 'derin.kaplan@sustina.com',
    role: 'Yönetici',
    status: 'Aktif',
    title: 'Proje Yöneticisi / Tesis Sorumlusu',
    phone: '+90 532 555 12 34',
  },
  {
    id: 'usr-2',
    name: 'Yasin Polat',
    email: 'yasin.polat@sustina.com',
    role: 'Düzenleyici',
    status: 'Aktif',
    title: 'Operasyon Sorumlusu',
    phone: '+90 533 444 98 76',
  },
];

// Notification Settings Matrix
export const INITIAL_NOTIFICATIONS: NotificationSetting[] = [
  {
    id: 'notif-1',
    title: 'Kritik anomali uyarıları',
    description: 'Normal aralığın üzerinde kayıp tespit edildiğinde.',
    inApp: true,
    email: true,
    mobile: true,
  },
  {
    id: 'notif-2',
    title: 'Haftalık özet',
    description: 'Her hafta e-posta ile özet rapor.',
    inApp: false,
    email: true,
    mobile: false,
  },
  {
    id: 'notif-3',
    title: 'Rapor tamamlama bildirimleri',
    description: 'Oluşturulan raporlar hazır olduğunda.',
    inApp: true,
    email: true,
    mobile: true,
  },
  {
    id: 'notif-4',
    title: 'Sistem güncellemeleri',
    description: 'Yeni özellikler ve bakım bildirimleri.',
    inApp: true,
    email: true,
    mobile: false,
  },
  {
    id: 'notif-5',
    title: 'Planlı bakım duyuruları',
    description: 'Planlı sistem bakımları öncesinde.',
    inApp: true,
    email: true,
    mobile: false,
  },
  {
    id: 'notif-6',
    title: 'Operasyonel uyarılar',
    description: 'Tesis, vardiya veya istasyon bazlı önemli gelişmeler.',
    inApp: true,
    email: true,
    mobile: true,
  },
];

// Real Operational Alerts
export const LIVE_ALERTS: AlertItem[] = [
  {
    id: 'alt-1',
    title: '12:30 Tepe Noktası Tolerans Aşımı',
    station: 'Hazırlık & Sıcak İstasyonu',
    severity: 'kritik',
    message: 'Öğle servisi başlangıcında aşırı parti üretimi kaynaklı 34.5 kg fire tespit edildi (+%38 tolerans aşımı).',
    time: '24 Eki, 12:45',
  },
  {
    id: 'alt-2',
    title: 'Paketleme Hattı Kayıp Eşiği',
    station: 'Paketleme İstasyonu',
    severity: 'kritik',
    message: 'Son 2 haftalık trendde %14 artış kaydedildi. 920 kg toplam hacim eşiği aşıldı.',
    time: '24 Eki, 11:20',
  },
  {
    id: 'alt-3',
    title: 'Soğuk Depo Sıcaklık Dalgalanması',
    station: 'Depo & Soğuk Hava',
    severity: 'uyari',
    message: 'Sensör 2B sıcaklık toleransı sınırında (+4.8°C). İnceleme önerilir.',
    time: '24 Eki, 09:15',
  },
];
