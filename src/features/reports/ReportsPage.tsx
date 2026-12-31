import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/app/AppContext';
import { Plus, Building2, Calendar, Layers } from 'lucide-react';
import { FACILITIES, PRODUCT_GROUPS } from '@/shared/data/mockData';
import { GeneratedReport } from '@/shared/types';
import { createGoogleDoc, createGoogleSpreadsheet } from '@/shared/services/googleWorkspace';
import { initAuth, googleSignIn, hasAccessToken } from '@/shared/services/googleAuth';
import { ConfirmModal } from '@/shared/components/ConfirmModal';
import { LOSS_DATE_RANGES } from '@/shared/data/lossAnalytics';
import { buildLossReport } from '@/shared/data/lossReport';
import {
  buildGoogleDocPayload,
  buildGoogleSheetPayload,
  buildQuickReportName,
  filterReports,
} from '@/features/reports/data/reportExports';
import { QuickReportBuilder } from '@/features/reports/components/QuickReportBuilder';
import { ReportPreviewPanel } from '@/features/reports/components/ReportPreviewPanel';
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

  const executeGoogleDocExport = async (
    title: string,
    reportType: GeneratedReport['reportType'],
    facility: string
  ) => {
    setIsExportingWorkspace(true);
    try {
      const { header, sections } = buildGoogleDocPayload({
        title,
        reportType,
        facility,
        dateRange: filterState.dateRange,
      });

      const res = await createGoogleDoc(header, sections);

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

  const executeGoogleSheetExport = async (
    title: string,
    reportType: GeneratedReport['reportType'],
    facility: string
  ) => {
    setIsExportingWorkspace(true);
    try {
      const { fullTitle, tabs } = buildGoogleSheetPayload({
        title,
        reportType,
        facility,
        dateRange: filterState.dateRange,
        stationId: filterState.stationId,
        shiftId: filterState.shiftId,
      });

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
    const reportName = buildQuickReportName(selectedTemplate);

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
  const filteredReports = filterReports(reports, typeFilter, searchQuery);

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
        <QuickReportBuilder
          selectedTemplate={selectedTemplate}
          onSelectTemplate={setSelectedTemplate}
          facilityId={filterState.facilityId}
          onFacilityChange={(value) => updateFilter('facilityId', value)}
          activeDateRange={activeDateRange}
          onDateRangeChange={(value) => updateFilter('dateRange', value)}
          productGroupId={filterState.productGroupId}
          onProductGroupChange={(value) => updateFilter('productGroupId', value)}
          isLoss={isLoss}
          selectedFormat={selectedFormat}
          onSelectFormat={setSelectedFormat}
          isGoogleConnected={isGoogleConnected}
          isConnectingGoogle={isConnectingGoogle}
          onConnectGoogle={handleConnectGoogle}
          isExporting={isExportingWorkspace}
          onCreateReport={handleCreateQuickReport}
        />

        <ReportPreviewPanel
          ref={preview}
          archivedReport={archived}
          onClearArchive={() => setArchiveId(undefined)}
          isLoss={isLoss}
          liveSnapshot={liveSnapshot}
        />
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
