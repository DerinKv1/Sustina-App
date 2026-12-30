import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/app/AppContext';
import {
  Plus,
  Building2,
  Calendar,
  Layers,
  FileText,
  Sheet,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import {
  FACILITIES,
  STATIONS,
  LOSS_CATEGORIES,
  RECENT_LOSS_EVENTS,
  SHIFTS,
  PRODUCT_GROUPS,
} from '@/shared/data/mockData';
import { GeneratedReport } from '@/shared/types';
import { createGoogleDoc, createGoogleSpreadsheet } from '@/shared/services/googleWorkspace';
import { initAuth, googleSignIn, hasAccessToken } from '@/shared/services/googleAuth';
import { ConfirmModal } from '@/shared/components/ConfirmModal';
import { LOSS_DATE_RANGES } from '@/shared/data/lossAnalytics';
import { buildLossReport } from '@/shared/data/lossReport';
import { LossReportPreview } from '@/features/reports/components/LossReportPreview';
import { ReportTemplatesGrid } from '@/features/reports/components/ReportTemplatesGrid';
import { RecentReportsTable } from '@/features/reports/components/RecentReportsTable';
import { ScheduledReportsTable } from '@/features/reports/components/ScheduledReportsTable';
import { NewReportModal } from '@/features/reports/components/NewReportModal';
import type { OutputFormat } from '@/features/reports/components/NewReportModal';

export const ReportsPage: React.FC = () => {
  const {
    filterState,
    lossAnalytics,
    updateFilter,
    reports,
    createReport,
    scheduledReports,
    downloadReport,
    showToast,
  } = useApp();

  const [selectedTemplate, setSelectedTemplate] = useState<GeneratedReport['reportType']>('Kayıp Kaynakları');
  const [selectedFormat, setSelectedFormat] = useState<OutputFormat>('PDF');
  const [archiveId, setArchiveId] = useState<string>();
  const preview = useRef<HTMLDivElement>(null);
  const archived = reports.find((report) => report.id === archiveId);
  const isLoss = selectedTemplate === 'Kayıp Kaynakları';
  const activeDateRange = LOSS_DATE_RANGES.find((option) => option === filterState.dateRange.replace(/^1 /, '01 ')) ?? LOSS_DATE_RANGES[0];
  const liveSnapshot = buildLossReport(lossAnalytics, {
    facility: FACILITIES.find(({ id }) => id === filterState.facilityId)?.name ?? filterState.facilityId,
    productGroup: PRODUCT_GROUPS.find(({ id }) => id === filterState.productGroupId)?.name ?? filterState.productGroupId,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('Tümü');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportingWorkspace, setIsExportingWorkspace] = useState(false);

  // Google Workspace connection state
  const [isGoogleConnected, setIsGoogleConnected] = useState<boolean>(false);
  const [isConnectingGoogle, setIsConnectingGoogle] = useState<boolean>(false);

  // New report form states
  const [newReportTitle, setNewReportTitle] = useState('');
  const [newReportType, setNewReportType] = useState<GeneratedReport['reportType']>('Kayıp Kaynakları');
  const [newReportFormat, setNewReportFormat] = useState<OutputFormat>('PDF');

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    affectedItems?: string[];
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  // Keep Google connection state in sync
  useEffect(() => {
    const unsubscribe = initAuth(
      () => setIsGoogleConnected(true),
      () => setIsGoogleConnected(false)
    );
    // Initial check
    setIsGoogleConnected(hasAccessToken());
    return () => unsubscribe();
  }, []);

  const handleConnectGoogle = async () => {
    setIsConnectingGoogle(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setIsGoogleConnected(true);
        showToast('Google hesabınız bağlandı. Raporunuzu oluşturabilirsiniz.');
      }
    } catch (err: any) {
      showToast(err.message || 'Google girişi başarısız oldu.', 'warning');
    } finally {
      setIsConnectingGoogle(false);
    }
  };

  /**
   * Google Docs Management Report Generation (PART 4)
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
  const executeGoogleDocExport = async (
    title: string,
    reportType: GeneratedReport['reportType'],
    facility: string
  ) => {
    setIsExportingWorkspace(true);
    try {
      const docHeader = `SUSTINA\n${title}\n\n${facility}\n${filterState.dateRange}`;

      const sections = [
        {
          title: '1. Yönetici Özeti',
          body: `Bu yönetim brifingi, Sustina operasyonel izleme sistemi tarafından ${facility} tesisi için oluşturulmuştur.\n` +
            `Rapor Türü: ${reportType}\n` +
            `Dönem: ${filterState.dateRange}\n` +
            `Oluşturulma: ${new Date().toLocaleString('tr-TR')}\n\n` +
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

      const res = await createGoogleDoc(docHeader, sections);

      createReport({
        name: title,
        reportType,
        dateRange: filterState.dateRange,
        facility,
        format: 'Google Docs',
        url: res.webViewLink,
      });

      showToast(`"${title}" Google Dokümanı oluşturuldu!`);
      window.open(res.webViewLink, '_blank');
    } catch (err: any) {
      console.error('Google Docs export error:', err);
      showToast(err.message || 'Google Dokümanı oluşturulamadı.', 'warning');
    } finally {
      setIsExportingWorkspace(false);
    }
  };

  /**
   * Google Sheets Analytical Data Export (PART 5)
   * Tabs:
   * - Özet
   * - Kayıp Olayları
   * - Kayıp Kaynakları
   * - İstasyonlar
   * - Vardiyalar
   * Constrained by current filters / report scope.
   */
  const executeGoogleSheetExport = async (
    title: string,
    reportType: GeneratedReport['reportType'],
    facility: string
  ) => {
    setIsExportingWorkspace(true);
    try {
      const fullTitle = `SUSTINA - ${title}`;

      // Filter operational events based on current scope
      const filteredEvents = RECENT_LOSS_EVENTS.filter((evt) => {
        if (filterState.stationId && filterState.stationId !== 'all' && evt.stationId !== filterState.stationId) return false;
        if (filterState.shiftId && filterState.shiftId !== 'all' && evt.shiftId !== filterState.shiftId) return false;
        return true;
      });

      const filteredStations = STATIONS.filter((s) => {
        if (filterState.stationId && filterState.stationId !== 'all' && s.id !== filterState.stationId) return false;
        return true;
      });

      const tabs = [
        {
          title: 'Özet',
          headers: ['Metrik Adı', 'Değer', 'Birim', 'Kapsam / Tesis', 'Dönem'],
          rows: [
            ['Tesis Adı', facility, 'Lokasyon', facility, filterState.dateRange],
            ['Rapor Türü', reportType, 'Kategori', facility, filterState.dateRange],
            ['Toplam Kayıp Miktarı', 3240, 'kg', facility, filterState.dateRange],
            ['Kayıp / Üretim Oranı', '%3.42', 'Oran', facility, filterState.dateRange],
            ['Toplam Finansal Etki', 498200, 'TRY (₺)', facility, filterState.dateRange],
            ['Ortalama İstasyon Verimliliği', '%94.3', 'Yüzde', facility, filterState.dateRange],
            ['Kayıt Tarihi', new Date().toLocaleDateString('tr-TR'), 'Tarih', facility, filterState.dateRange],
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

      const res = await createGoogleSpreadsheet(fullTitle, tabs);

      createReport({
        name: title,
        reportType,
        dateRange: filterState.dateRange,
        facility,
        format: 'Google Sheets',
        url: res.webViewLink,
      });

      showToast(`"${title}" Google E-Tablosu oluşturuldu!`);
      window.open(res.webViewLink, '_blank');
    } catch (err: any) {
      console.error('Google Sheets export error:', err);
      showToast(err.message || 'Google E-Tablosu oluşturulamadı.', 'warning');
    } finally {
      setIsExportingWorkspace(false);
    }
  };

  // Quick report creation flow
  const handleCreateQuickReport = async () => {
    const facilityName = FACILITIES.find((f) => f.id === filterState.facilityId)?.name || 'Maslak';
    const reportName = `${selectedTemplate} – ${new Date().toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}`;

    if (isLoss) {
      createReport({ name: `Kayıp Kaynakları · ${activeDateRange}`, reportType: 'Kayıp Kaynakları',
        dateRange: activeDateRange, facility: liveSnapshot.facility, format: 'CSV', lossSnapshot: liveSnapshot });
      setArchiveId(undefined);
      return;
    }

    if (selectedFormat === 'Google Docs') {
      if (!isGoogleConnected) {
        showToast('Google Workspace bağlantısı gerekli. Lütfen Google ile bağlanın.', 'warning');
        return;
      }
      setConfirmModal({
        isOpen: true,
        title: 'Google Dokümanı Oluşturulsun mu?',
        description: `"${reportName}" başlıklı operasyon brifingi Google Drive hesabınızda yeni bir Google Dokümanı olarak oluşturulacak.`,
        confirmLabel: 'Dokümanı Oluştur',
        affectedItems: [
          `Başlık: SUSTINA - ${reportName}`,
          `Tesis: ${facilityName}`,
          `Tarih Aralığı: ${filterState.dateRange}`,
        ],
        onConfirm: () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          executeGoogleDocExport(reportName, selectedTemplate, facilityName);
        },
      });
      return;
    }

    if (selectedFormat === 'Google Sheets') {
      if (!isGoogleConnected) {
        showToast('Google Workspace bağlantısı gerekli. Lütfen Google ile bağlanın.', 'warning');
        return;
      }
      setConfirmModal({
        isOpen: true,
        title: 'Google E-Tablosu Oluşturulsun mu?',
        description: `"${reportName}" başlıklı yapılandırılmış veri tablosu Google Drive hesabınızda 5 sekmeli ("Özet", "Kayıp Olayları", "Kayıp Kaynakları", "İstasyonlar", "Vardiyalar") bir Google E-Tablosu olarak oluşturulacak.`,
        confirmLabel: 'E-Tabloyu Oluştur',
        affectedItems: [
          `Başlık: SUSTINA - ${reportName}`,
          `Tesis: ${facilityName}`,
          `Sekmeler: Özet, Kayıp Olayları, Kayıp Kaynakları, İstasyonlar, Vardiyalar`,
        ],
        onConfirm: () => {
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
          executeGoogleSheetExport(reportName, selectedTemplate, facilityName);
        },
      });
      return;
    }

    // PDF or Excel
    createReport({
      name: reportName,
      reportType: selectedTemplate,
      dateRange: filterState.dateRange,
      facility: facilityName,
      format: selectedFormat,
    });
  };

  // Modal report creation submit
  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReportTitle.trim()) {
      showToast('Lütfen bir rapor adı girin.', 'warning');
      return;
    }
    const facilityName = FACILITIES.find((f) => f.id === filterState.facilityId)?.name || 'Maslak';
    const title = newReportTitle.trim();

    if (newReportType === 'Kayıp Kaynakları') {
      createReport({ name: title, reportType: 'Kayıp Kaynakları', dateRange: activeDateRange,
        facility: liveSnapshot.facility, format: 'CSV', lossSnapshot: liveSnapshot });
      setIsModalOpen(false);
      setNewReportTitle('');
      setArchiveId(undefined);
      return;
    }

    if (newReportFormat === 'Google Docs') {
      if (!isGoogleConnected) {
        showToast('Google Workspace bağlantısı gerekli. Lütfen Google ile bağlanın.', 'warning');
        return;
      }
      setIsModalOpen(false);
      setNewReportTitle('');
      await executeGoogleDocExport(title, newReportType, facilityName);
      return;
    }

    if (newReportFormat === 'Google Sheets') {
      if (!isGoogleConnected) {
        showToast('Google Workspace bağlantısı gerekli. Lütfen Google ile bağlanın.', 'warning');
        return;
      }
      setIsModalOpen(false);
      setNewReportTitle('');
      await executeGoogleSheetExport(title, newReportType, facilityName);
      return;
    }

    createReport({
      name: title,
      reportType: newReportType,
      dateRange: filterState.dateRange,
      facility: facilityName,
      format: newReportFormat,
    });
    setIsModalOpen(false);
    setNewReportTitle('');
  };

  const handleShare = (report: GeneratedReport) => {
    if (report.url) {
      navigator.clipboard?.writeText(report.url);
      showToast(`Google Workspace bağlantısı panoya kopyalandı.`);
    } else {
      navigator.clipboard?.writeText(window.location.href);
      showToast(`"${report.name}" bağlantısı panoya kopyalandı.`);
    }
  };

  // Filter reports
  const filteredReports = reports.filter((r) => {
    if (typeFilter !== 'Tümü' && r.reportType !== typeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return r.name.toLowerCase().includes(q) || r.facility.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4" data-purpose="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Raporlar</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Operasyonel verilerden özelleştirilmiş PDF, Excel, Google Docs ve Google Sheets raporları oluşturun.
          </p>
        </div>
        <div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-brand hover:bg-brand-hover active:bg-brand-ink text-white font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer"
            type="button"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Rapor Oluştur</span>
          </button>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3" data-purpose="top-filter-bar">
        {/* Tesis */}
        <div className="bg-white border border-slate-200 rounded-xl p-2.5 px-3.5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <Building2 className="w-4 h-4 text-emerald-700" />
            <select
              aria-label="Rapor tesisi" value={filterState.facilityId}
              onChange={(e) => updateFilter('facilityId', e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              {FACILITIES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tarih Aralığı */}
        <div className="bg-white border border-slate-200 rounded-xl p-2.5 px-3.5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <select
              aria-label="Rapor tarih aralığı" value={activeDateRange}
              onChange={(e) => updateFilter('dateRange', e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              {LOSS_DATE_RANGES.map((option) => <option key={option}>{option}</option>)}
              <option value="Son 90 Gün">Son 90 Gün</option>
            </select>
          </div>
        </div>

        {/* Rapor Türü */}
        <div className="bg-white border border-slate-200 rounded-xl p-2.5 px-3.5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <Layers className="w-4 h-4 text-emerald-700" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="Tümü">Rapor Türü: Tümü</option>
              <option value="Yönetici Özeti">Yönetici Özeti</option>
              <option value="Kayıp Kaynakları">Kayıp Kaynakları</option>
              <option value="İstasyon & Vardiya">İstasyon & Vardiya</option>
              <option value="Sürdürülebilirlik Özeti">Sürdürülebilirlik Özeti</option>
            </select>
          </div>
        </div>
      </div>

      <ReportTemplatesGrid
        selectedTemplate={selectedTemplate}
        onSelectTemplate={setSelectedTemplate}
      />

      {/* Quick Builder & Live Interactive Preview Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5" data-purpose="quick-generation-and-preview">
        {/* Left: Quick Report Form (5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm mb-4">Hızlı Rapor Oluştur</h3>
            <div className="space-y-3.5">
              {/* Select Template */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Rapor Türü</label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value as any)}
                  className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="Yönetici Özeti">📊 Yönetici Özeti</option>
                  <option value="Kayıp Kaynakları">⚙️ Kayıp Kaynakları</option>
                  <option value="İstasyon & Vardiya">👥 İstasyon & Vardiya</option>
                  <option value="Sürdürülebilirlik Özeti">🌿 Sürdürülebilirlik Özeti</option>
                </select>
              </div>

              {/* Facility & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Tesis</label>
                  <select
                    aria-label="Rapor tesisi" value={filterState.facilityId}
                    onChange={(e) => updateFilter('facilityId', e.target.value)}
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-2.5 text-xs font-medium text-slate-800 focus:outline-none cursor-pointer truncate"
                  >
                    {FACILITIES.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Tarih Aralığı</label>
                  <select
                    aria-label="Rapor tarih aralığı" value={activeDateRange}
                    onChange={(e) => updateFilter('dateRange', e.target.value)}
                    className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-2.5 text-xs font-medium text-slate-800 focus:outline-none cursor-pointer truncate"
                  >
                    {LOSS_DATE_RANGES.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </div>
              </div>

              {isLoss && <label className="block text-xs font-medium text-chart-label">Rapor ürün grubu
                <select value={filterState.productGroupId} onChange={(event) => updateFilter('productGroupId', event.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2">
                  {PRODUCT_GROUPS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>}
              {isLoss ? <p className="text-xs text-chart-label">Çıktı biçimi · CSV</p> : (
              /* Diğer rapor biçimleri */
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1.5">Çıktı Formatı</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFormat('PDF')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      selectedFormat === 'PDF'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                    }`}
                  >
                    PDF Dokümanı
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFormat('Excel')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      selectedFormat === 'Excel'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                    }`}
                  >
                    Excel / CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFormat('Google Docs')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      selectedFormat === 'Google Docs'
                        ? 'bg-blue-50 border-blue-500 text-blue-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>Google Docs</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFormat('Google Sheets')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      selectedFormat === 'Google Sheets'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                    }`}
                  >
                    <Sheet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Google Sheets</span>
                  </button>
                </div>

                {/* Inline Prompt if Google Workspace is NOT connected */}
                {(selectedFormat === 'Google Docs' || selectedFormat === 'Google Sheets') && !isGoogleConnected && (
                  <div className="mt-3 p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center gap-2 font-bold text-amber-900">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Google Workspace bağlantısı gerekli</span>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      Google Docs veya Google Sheets’e aktarabilmek için Google hesabınızı bağlayın.
                    </p>
                    <div className="pt-0.5">
                      <button
                        type="button"
                        onClick={handleConnectGoogle}
                        disabled={isConnectingGoogle}
                        className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-amber-300 text-slate-800 rounded-lg font-semibold text-xs flex items-center gap-2 shadow-2xs transition cursor-pointer"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 48 48">
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                        </svg>
                        <span>{isConnectingGoogle ? 'Bağlanıyor...' : 'Google ile Bağlan'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>)}
            </div>
          </div>

          <div className="mt-6 flex justify-end pt-3 border-t border-slate-100">
            <button
              onClick={handleCreateQuickReport}
              disabled={isExportingWorkspace}
              className="w-full sm:w-auto bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-2xs cursor-pointer disabled:opacity-60"
              type="button"
            >
              <span>{isExportingWorkspace ? 'Oluşturuluyor...' : 'Rapor Oluştur'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Live Interactive Report Preview Sheet (7 Cols) */}
        <div ref={preview} tabIndex={-1} aria-label="Rapor önizlemesi"
          className="lg:col-span-7 min-w-0 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs focus-visible:outline-2 focus-visible:outline-app-focus"
          data-purpose="report-preview-sheet">
          {archived?.lossSnapshot ? <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-chart-grid pb-3">
              <span className="text-xs font-semibold text-chart-foreground">{archived.name}</span>
              <button type="button" onClick={() => setArchiveId(undefined)} className="min-h-9 cursor-pointer rounded text-xs font-semibold text-emerald-800 underline">Güncel önizlemeye dön</button>
            </div>
            <LossReportPreview snapshot={archived.lossSnapshot} archived />
          </> : isLoss ? <LossReportPreview snapshot={liveSnapshot} archived={false} /> : (
            <p className="text-sm text-chart-label">Grafikli önizleme Kayıp Kaynakları raporu için hazır.</p>
          )}
        </div>
      </section>

      <RecentReportsTable
        reports={filteredReports}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        onPreviewArchive={(reportId) => {
          setArchiveId(reportId);
          preview.current?.focus({ preventScroll: true });
          preview.current?.scrollIntoView({ block: 'center' });
        }}
        onDownload={downloadReport}
        onShare={handleShare}
        onShowMeta={(report) => showToast(`Rapor meta bilgisi: ${report.fileSize || 'Hazır'}`)}
      />

      <ScheduledReportsTable
        scheduledReports={scheduledReports}
        onViewAll={() => showToast('Planlanmış raporlar listesi güncel.')}
        onEdit={(sch) => showToast(`Planlama düzenleme paneli açıldı: ${sch.name}`)}
        onShowOptions={(sch) => showToast(`Abonelik ayarları: ${sch.recipients}`)}
      />

      <NewReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        title={newReportTitle}
        onTitleChange={setNewReportTitle}
        reportType={newReportType}
        onReportTypeChange={setNewReportType}
        outputFormat={newReportFormat}
        onOutputFormatChange={setNewReportFormat}
        isGoogleConnected={isGoogleConnected}
        isConnectingGoogle={isConnectingGoogle}
        onConnectGoogle={handleConnectGoogle}
        isExporting={isExportingWorkspace}
      />

      {/* Confirmation Modal for Google Workspace Export */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        description={confirmModal.description}
        confirmLabel={confirmModal.confirmLabel}
        affectedItems={confirmModal.affectedItems}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
