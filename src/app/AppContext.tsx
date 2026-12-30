import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { ByProductTab } from '@/shared/types';
import { selectLossAnalytics } from '@/shared/data/lossAnalytics';
import { buildLossReport, lossReportCsv } from '@/shared/data/lossReport';
import {
  PageRoute,
  GlobalFilterState,
  GeneratedReport,
  ScheduledReport,
  UserAccount,
  NotificationSetting,
  AlertItem,
  Station,
} from '@/shared/types';
import {
  FACILITIES,
  PRODUCT_GROUPS,
  SHIFTS,
  STATIONS,
  INITIAL_REPORTS,
  INITIAL_SCHEDULED_REPORTS,
  SYSTEM_USERS,
  INITIAL_NOTIFICATIONS,
  LIVE_ALERTS,
} from '@/shared/data/mockData';

interface DrillDownSelection {
  stationId: string;
  stationName: string;
  shiftId: string;
  shiftName: string;
  categoryId?: string;
  categoryName?: string;
  eventId?: string;
  weekday?: number;
}

type NavigationContext = Partial<GlobalFilterState> & {
  drillDown?: Partial<DrillDownSelection>;
  byProductStreamId?: string;
  byProductTab?: ByProductTab;
};

interface AppContextType {
  currentPage: PageRoute;
  byProductStreamId?: string;
  byProductTab?: ByProductTab;
  navigateTo: (page: PageRoute, context?: NavigationContext) => void;
  
  // Filter state
  filterState: GlobalFilterState;
  updateFilter: (key: keyof GlobalFilterState, value: any) => void;
  resetFilters: () => void;

  // Drilldown selection
  drillDown: DrillDownSelection;
  setDrillDown: React.Dispatch<React.SetStateAction<DrillDownSelection>>;
  clearDrillDown: () => void;

  // Reports
  reports: GeneratedReport[];
  createReport: (report: Omit<GeneratedReport, 'id' | 'createdAt' | 'status'>) => void;
  scheduledReports: ScheduledReport[];
  downloadReport: (report: GeneratedReport) => void;

  // Users & Settings
  currentUser: UserAccount;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserAccount>>;
  systemUsers: UserAccount[];
  updateUserRole: (userId: string, newRole: 'Yönetici' | 'Düzenleyici') => void;
  
  notificationSettings: NotificationSetting[];
  toggleNotification: (id: string, channel: 'inApp' | 'email' | 'mobile') => void;
  resetNotificationDefaults: () => void;

  // Alerts
  alerts: AlertItem[];
  unreadAlertCount: number;
  markAlertsAsRead: () => void;

  // Toast notification feedback
  toast: { message: string; type?: 'success' | 'info' | 'warning' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'warning') => void;

  // Dynamic filtered aggregations
  activeFacilityName: string;
  activeStations: Station[];
  lossAnalytics: ReturnType<typeof selectLossAnalytics>;
  totalOperationalLossKg: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [{ currentPage, byProductStreamId, byProductTab }, setNavigation] = useState<{
    currentPage: PageRoute;
    byProductStreamId?: string;
    byProductTab?: ByProductTab;
  }>({ currentPage: 'bugun' });

  const [filterState, setFilterState] = useState<GlobalFilterState>({
    facilityId: 'maslak',
    dateRange: '01 – 31 Ara 2024',
    productGroupId: 'all',
    stationId: undefined,
    shiftId: 'shift-2',
    timeGranularity: 'haftalik',
  });

  const [drillDown, setDrillDown] = useState<DrillDownSelection>({
    stationId: 'paketleme',
    stationName: 'Paketleme',
    shiftId: 'shift-2',
    shiftName: 'Vardiya 2',
  });

  // Load persisted reports if in localStorage or fallback
  const [reports, setReports] = useState<GeneratedReport[]>(() => {
    try {
      const saved = localStorage.getItem('sustina_reports');
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sustina_reports', JSON.stringify(reports));
    } catch {}
  }, [reports]);

  const [scheduledReports] = useState<ScheduledReport[]>(INITIAL_SCHEDULED_REPORTS);

  // Users state
  const [systemUsers, setSystemUsers] = useState<UserAccount[]>(SYSTEM_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount>(SYSTEM_USERS[0]);

  // Notifications matrix
  const [notificationSettings, setNotificationSettings] = useState<NotificationSetting[]>(() => {
    try {
      const saved = localStorage.getItem('sustina_notif_prefs');
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('sustina_notif_prefs', JSON.stringify(notificationSettings));
    } catch {}
  }, [notificationSettings]);

  // Alerts
  const [alerts, setAlerts] = useState<AlertItem[]>(LIVE_ALERTS);

  // Toast
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'info' | 'warning' } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const updateFilter = (key: keyof GlobalFilterState, value: any) => {
    setFilterState((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilterState({
      facilityId: 'maslak',
      dateRange: '01 – 31 Ara 2024',
      productGroupId: 'all',
      stationId: undefined,
      shiftId: 'shift-2',
      timeGranularity: 'haftalik',
    });
    showToast('Filtreler sıfırlandı.', 'info');
  };

  const clearDrillDown = () => {
    setDrillDown({
      stationId: '',
      stationName: '',
      shiftId: '',
      shiftName: '',
    });
    showToast('Alan seçimi temizlendi.', 'info');
  };

  const navigateTo = (
    page: PageRoute,
    context?: NavigationContext
  ) => {
    const { drillDown: dDown, byProductStreamId: streamId, byProductTab: tab, ...filters } = context ?? {};
    if (Object.keys(filters).length > 0) {
      setFilterState((prev) => ({ ...prev, ...filters }));
    }
    if (dDown) {
      setDrillDown((prev) => ({ ...prev, eventId: undefined, weekday: undefined, categoryId: undefined, categoryName: undefined, ...dDown }));
    }
    setNavigation({
      currentPage: page,
      byProductStreamId: page === 'yan-urun-pazar-alani' ? streamId : undefined,
      byProductTab: page === 'yan-urun-pazar-alani' ? tab : undefined,
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const createReport = (reportData: Omit<GeneratedReport, 'id' | 'createdAt' | 'status'>) => {
    const localLoss = reportData.reportType === 'Kayıp Kaynakları' && !reportData.url;
    const lossSnapshot = localLoss ? reportData.lossSnapshot ?? buildLossReport(lossAnalytics, {
      facility: reportData.facility,
      productGroup: PRODUCT_GROUPS.find(({ id }) => id === filterState.productGroupId)?.name ?? filterState.productGroupId,
    }) : undefined;
    const newReport: GeneratedReport = {
      ...reportData,
      id: `rep-${crypto.randomUUID()}`,
      status: 'Tamamlandı',
      createdAt: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }),
      format: localLoss ? 'CSV' : reportData.format,
      lossSnapshot,
      fileSize: lossSnapshot ? `${new Blob([lossReportCsv(lossSnapshot)]).size.toLocaleString('tr-TR')} B` : reportData.fileSize,
    };
    setReports((prev) => [newReport, ...prev]);
    showToast(`"${newReport.name}" raporu başarıyla oluşturuldu ve arşive eklendi.`);
  };

  const downloadReport = (report: GeneratedReport) => {
    if (report.url) {
      window.open(report.url, '_blank');
      showToast(`"${report.name}" Google Workspace üzerinde açılıyor.`);
      return;
    }

    if (report.reportType === 'Kayıp Kaynakları') {
      if (!report.lossSnapshot) {
        showToast('Bu eski raporda ölçümler saklanmamış. Güncel filtrelerle yeni bir rapor oluşturun.', 'warning');
        return;
      }
      const blob = new Blob([lossReportCsv(report.lossSnapshot)], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sustina-kayip-kaynaklari-${report.lossSnapshot.range.start}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Kayıp Kaynakları CSV dosyası indirildi.');
      return;
    }

    // Generate functional file download with report content
    const reportText = `========================================================
SUSTINA BY CROSSFIELD SOCIETY - OPERASYONEL ANALİTİK RAPORU
========================================================
Rapor Adı: ${report.name}
Tür: ${report.reportType}
Tarih: ${report.createdAt} (Kapsam: ${report.dateRange})
Tesis: ${report.facility}
Format: ${report.format}
Durum: ${report.status}
Oluşturan: ${currentUser.name} (${currentUser.role})
--------------------------------------------------------
ÖZET VERİLER:
- Toplam Gıda Kaybı: 12.4 ton (İşlenen hacme göre kayıp oranı: %4.8)
- Finansal Maliyet Etkisi: ₺620.000
- En Yüksek Kayıp İstasyonu: Paketleme (920 kg, Pay: %28)
- En Yüksek Kayıp Kaynağı: Aşırı Üretim (5.1 ton, Pay: %41)
- Pareto Doğrulaması: Aşırı Üretim + Fire toplam kaybın %64'ü
--------------------------------------------------------
Sustina Akıllı Öneri:
Vardiya 2 başlangıcında ambalaj hazırlık ve porsiyonlama
parametrelerini talep tahminine göre senkronize edin.
========================================================
`;
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.name.toLowerCase().replace(/\s+/g, '_')}.${report.format === 'Excel' ? 'csv' : 'txt'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`${report.name} indirildi.`);
  };

  const updateUserRole = (userId: string, newRole: 'Yönetici' | 'Düzenleyici') => {
    setSystemUsers((prev) =>
      prev.map((user) => (user.id === userId ? { ...user, role: newRole } : user))
    );
    showToast('Kullanıcı yetkisi güncellendi.');
  };

  const toggleNotification = (id: string, channel: 'inApp' | 'email' | 'mobile') => {
    setNotificationSettings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [channel]: !item[channel] } : item))
    );
  };

  const resetNotificationDefaults = () => {
    setNotificationSettings(INITIAL_NOTIFICATIONS);
    showToast('Bildirim ayarları varsayılanlara sıfırlandı.');
  };

  const markAlertsAsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
  };

  const unreadAlertCount = alerts.filter((a) => !a.isRead).length;

  // Filter calculations:
  // If product group is filtered or facility changes, apply proportionate factor
  const facilityFactor = filterState.facilityId === 'test' ? 0.8 : filterState.facilityId === 'kartal' ? 1.15 : 1.0;
  const productFactor = filterState.productGroupId === 'all' ? 1.0 : 0.65;
  const multiplier = facilityFactor * productFactor;

  const activeFacility = FACILITIES.find((f) => f.id === filterState.facilityId) || FACILITIES[0];
  const activeFacilityName = activeFacility.name;

  const activeStations = STATIONS.map((s) => ({
    ...s,
    lossKg: Math.round(s.lossKg * multiplier),
  }));

  const { facilityId, productGroupId, dateRange } = filterState;
  const lossAnalytics = useMemo(() => selectLossAnalytics({ facilityId, productGroupId, dateRange }),
    [facilityId, productGroupId, dateRange]);
  const totalOperationalLossKg = Math.round(3240 * multiplier);

  return (
    <AppContext.Provider
      value={{
        currentPage,
        byProductStreamId,
        byProductTab,
        navigateTo,
        filterState,
        updateFilter,
        resetFilters,
        drillDown,
        setDrillDown,
        clearDrillDown,
        reports,
        createReport,
        scheduledReports,
        downloadReport,
        currentUser,
        setCurrentUser,
        systemUsers,
        updateUserRole,
        notificationSettings,
        toggleNotification,
        resetNotificationDefaults,
        alerts,
        unreadAlertCount,
        markAlertsAsRead,
        toast,
        showToast,
        activeFacilityName,
        activeStations,
        lossAnalytics,
        totalOperationalLossKg,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
