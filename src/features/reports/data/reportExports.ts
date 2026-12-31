import {
  LOSS_CATEGORIES,
  RECENT_LOSS_EVENTS,
  SHIFTS,
  STATIONS,
} from '@/shared/data/mockData';
import type { GeneratedReport } from '@/shared/types';

export interface GoogleDocSection {
  title: string;
  body: string;
}

export interface GoogleDocPayload {
  header: string;
  sections: GoogleDocSection[];
}

export interface GoogleDocPayloadInput {
  title: string;
  reportType: GeneratedReport['reportType'];
  facility: string;
  dateRange: string;
  createdAtLabel?: string;
}

export interface GoogleSheetTab {
  title: string;
  headers: string[];
  rows: (string | number)[][];
}

export interface GoogleSheetPayload {
  fullTitle: string;
  tabs: GoogleSheetTab[];
}

export interface GoogleSheetPayloadInput {
  title: string;
  reportType: GeneratedReport['reportType'];
  facility: string;
  dateRange: string;
  stationId?: string;
  shiftId?: string;
  createdDateLabel?: string;
}

/**
 * Google Docs Management Report Payload (PART 4)
 * Structure:
 * SUSTINA
 * [Report Name]
 * [Facility]
 * [Date Range]
 * 1. Yönetici Özeti
 * 2. Temel KPI’lar
 * 3. Ana Kayıp Kaynakları
 * 4. Kritik Operasyon Alanları
 * 5. Önemli Bulgular
 * 6. Sustina Insight
 * 7. Önerilen Aksiyonlar
 */
export function buildGoogleDocPayload({
  title,
  reportType,
  facility,
  dateRange,
  createdAtLabel = new Date().toLocaleString('tr-TR'),
}: GoogleDocPayloadInput): GoogleDocPayload {
  const header = `SUSTINA\n${title}\n\n${facility}\n${dateRange}`;

  const sections: GoogleDocSection[] = [
    {
      title: '1. Yönetici Özeti',
      body: `Bu yönetim brifingi, Sustina operasyonel izleme sistemi tarafından ${facility} tesisi için oluşturulmuştur.\n` +
        `Rapor Türü: ${reportType}\n` +
        `Dönem: ${dateRange}\n` +
        `Oluşturulma: ${createdAtLabel}\n\n` +
        `Tesis genelinde gıda üretim ve catering süreçlerindeki kaynak kayıplarını en aza indirmek ve operasyonel verimliliği maksimize etmek hedeflenmektedir. Bu raporda öne çıkan veriler ve aksiyon planları aşağıda detaylandırılmıştır.`,
    },
    {
      title: '2. Temel KPI’lar',
      body: `• Toplam Kayıp: 3.240 kg (Hedef tolerans: 2.800 kg altı)\n` +
        `• Kayıp / Üretim Oranı: %3,42 (Sektörel referans: %4,50)\n` +
        `• Finansal Maliyet Etkisi: ₺498.200\n` +
        `• Tesis İstasyon Sayısı: ${STATIONS.length} aktif hat\n` +
        `• Ortalama İstasyon Verimliliği: %94,3\n` +
        `• Kritik Risk Seviyesindeki İstasyon: Paketleme Hattı (%28 kayıp payı)`,
    },
    {
      title: '3. Ana Kayıp Kaynakları',
      body: LOSS_CATEGORIES.map(
        (c) =>
          `• ${c.name}: ${c.quantityTon} ton (%${c.percentage} pay, ₺${c.financialImpactTry.toLocaleString('tr-TR')}) – Kök Neden: ${c.rootCause} [Eğilim: ${c.trend}]`
      ).join('\n'),
    },
    {
      title: '4. Kritik Operasyon Alanları',
      body: STATIONS.map(
        (s) =>
          `• ${s.name} (${s.type}): ${s.lossKg} kg kayıp (%${s.lossShare} pay), Verimlilik: %${s.efficiency} [Durum: ${s.status}, 2 Haftalık Değişim: ${s.trend2Weeks > 0 ? '+' : ''}${s.trend2Weeks}%]`
      ).join('\n'),
    },
    {
      title: '5. Önemli Bulgular',
      body: `• Öğle pik servisinde (12:00 - 13:30) paketleme ve dolum hatlarında +%38 oranında tolerans sapması kaydedilmiştir.\n` +
        `• Hazırlık hattında bıçak bileme periyodunun gecikmesi soyma firesini %14 artırmıştır.\n` +
        `• Vardiya 2 (Öğle) operasyonunda porsiyonlama firesi Vardiya 1'e göre 180 kg daha yüksek gerçekleşmiştir.`,
    },
    {
      title: '6. Sustina Insight',
      body: `• Aşırı üretim ve porsiyonlama firesi, toplam mali kayıp tutarının %64'lük dilimini oluşturmaktadır.\n` +
        `• Gerçek zamanlı ağırlık kontrol sensörleri ile haftalık 1,2 ton ilave kayıp önleme potansiyeli saptanmıştır.\n` +
        `• Hazırlık tartım toleransı ±15g bandına çekildiğinde aylık geri kazanım beklentisi ₺145.000 düzeyindedir.`,
    },
    {
      title: '7. Önerilen Aksiyonlar',
      body: `1. Hazırlık ve kesim istasyonlarında terazi kalibrasyonlarının vardiya başlangıcında yinelenmesi.\n` +
        `2. Vardiya 2 paketleme hattı personeline yönelik porsiyonlama firesi odaklı eğitim planlanması.\n` +
        `3. Aşırı üretim riskini minimize etmek üzere yemekhane talep projeksiyonlarının saatlik senkronize edilmesi.`,
    },
  ];

  return { header, sections };
}

/**
 * Google Sheets Analytical Data Export Payload (PART 5)
 * Tabs: Özet, Kayıp Olayları, Kayıp Kaynakları, İstasyonlar, Vardiyalar
 * Constrained by current filters / report scope.
 */
export function buildGoogleSheetPayload({
  title,
  reportType,
  facility,
  dateRange,
  stationId,
  shiftId,
  createdDateLabel = new Date().toLocaleDateString('tr-TR'),
}: GoogleSheetPayloadInput): GoogleSheetPayload {
  const fullTitle = `SUSTINA - ${title}`;

  // Filter operational events based on current scope
  const filteredEvents = RECENT_LOSS_EVENTS.filter((evt) => {
    if (stationId && stationId !== 'all' && evt.stationId !== stationId) return false;
    if (shiftId && shiftId !== 'all' && evt.shiftId !== shiftId) return false;
    return true;
  });

  const filteredStations = STATIONS.filter((s) => {
    if (stationId && stationId !== 'all' && s.id !== stationId) return false;
    return true;
  });

  const tabs: GoogleSheetTab[] = [
    {
      title: 'Özet',
      headers: ['Metrik Adı', 'Değer', 'Birim', 'Kapsam / Tesis', 'Dönem'],
      rows: [
        ['Tesis Adı', facility, 'Lokasyon', facility, dateRange],
        ['Rapor Türü', reportType, 'Kategori', facility, dateRange],
        ['Toplam Kayıp Miktarı', 3240, 'kg', facility, dateRange],
        ['Kayıp / Üretim Oranı', '%3.42', 'Oran', facility, dateRange],
        ['Toplam Finansal Etki', 498200, 'TRY (₺)', facility, dateRange],
        ['Ortalama İstasyon Verimliliği', '%94.3', 'Yüzde', facility, dateRange],
        ['Kayıt Tarihi', createdDateLabel, 'Tarih', facility, dateRange],
      ],
    },
    {
      title: 'Kayıp Olayları',
      headers: ['Tarih', 'Saat', 'Ürün Adı', 'Kayıp Kategorisi', 'Miktar (kg)', 'Olası Kök Neden', 'İstasyon Kodu', 'Vardiya Kodu'],
      rows: filteredEvents.map((e) => [
        e.date,
        e.time,
        e.product,
        e.lossCategory,
        e.quantityKg,
        e.possibleCause,
        e.stationId,
        e.shiftId,
      ]),
    },
    {
      title: 'Kayıp Kaynakları',
      headers: ['Kategori Adı', 'Miktar (Ton)', 'Pay (%)', 'Maliyet (TRY)', 'Eğilim', 'Kök Neden'],
      rows: LOSS_CATEGORIES.map((c) => [
        c.name,
        c.quantityTon,
        `%${c.percentage}`,
        c.financialImpactTry,
        c.trend,
        c.rootCause,
      ]),
    },
    {
      title: 'İstasyonlar',
      headers: ['İstasyon Adı', 'İstasyon Türü', 'Kayıp (kg)', 'Kayıp Payı (%)', 'Verimlilik (%)', 'Durum', 'Trend (2 Hafta)'],
      rows: filteredStations.map((s) => [
        s.name,
        s.type,
        s.lossKg,
        `%${s.lossShare}`,
        `%${s.efficiency}`,
        s.status,
        `${s.trend2Weeks > 0 ? '+' : ''}${s.trend2Weeks}%`,
      ]),
    },
    {
      title: 'Vardiyalar',
      headers: ['Vardiya Adı', 'Zaman Aralığı', 'Başlangıç', 'Bitiş', 'Durum'],
      rows: SHIFTS.filter((sh) => sh.id !== 'all').map((sh) => [
        sh.name,
        sh.timeRange,
        sh.startTime,
        sh.endTime,
        sh.isActive ? 'Aktif Vardiya' : 'Tamamlandı',
      ]),
    },
  ];

  return { fullTitle, tabs };
}

export function buildQuickReportName(
  template: GeneratedReport['reportType'],
  date: Date = new Date()
): string {
  return `${template} – ${date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}`;
}

export function filterReports(
  reports: GeneratedReport[],
  typeFilter: string,
  searchQuery: string
): GeneratedReport[] {
  return reports.filter((r) => {
    if (typeFilter !== 'Tümü' && r.reportType !== typeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return r.name.toLowerCase().includes(q) || r.facility.toLowerCase().includes(q);
    }
    return true;
  });
}
