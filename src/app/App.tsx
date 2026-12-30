import React, { lazy, Suspense } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { AppProvider, useApp } from '@/app/AppContext';
import { MobileNavigation, Sidebar } from '@/shared/layout/Sidebar';
import { TopBar } from '@/shared/layout/TopBar';
import { TodayPage } from '@/features/today/TodayPage';
import { ByProductMarketPage } from '@/features/by-product-market/ByProductMarketPage';
import { StationsShiftsPage } from '@/features/stations-shifts/StationsShiftsPage';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const LossSourcesPage = lazy(() => import('@/features/loss-sources/LossSourcesPage').then(({ LossSourcesPage }) => ({ default: LossSourcesPage })));
const TrendsPage = lazy(() => import('@/features/trends/TrendsPage').then(({ TrendsPage }) => ({ default: TrendsPage })));
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage').then(({ ReportsPage }) => ({ default: ReportsPage })));
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage').then(({ SettingsPage }) => ({ default: SettingsPage })));

const AppContent: React.FC = () => {
  const { currentPage, byProductStreamId, byProductTab, toast } = useApp();
  const reduceMotion = useReducedMotion();

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'bugun':
        return <TodayPage />;
      case 'analiz-trendler':
        return <TrendsPage />;
      case 'kayip-kaynaklari':
        return <LossSourcesPage />;
      case 'yan-urun-pazar-alani':
        return <ByProductMarketPage initialStreamId={byProductStreamId} initialTab={byProductTab} />;
      case 'istasyonlar-vardiyalar':
        return <StationsShiftsPage />;
      case 'raporlar':
        return <ReportsPage />;
      case 'ayarlar':
        return <SettingsPage />;
      default:
        return <TodayPage />;
    }
  };

  return (
    <div className="sustina-shell flex min-h-screen flex-col text-app-ink antialiased font-sans lg:flex-row">
      <MobileNavigation />
      {/* Persistent Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Persistent Top Navigation Bar */}
        <TopBar />

        {/* Dynamic Route View */}
        <main className="min-w-0 flex-1 pb-16">
          <Suspense fallback={<p role="status" className="p-6 text-sm text-slate-700">Sayfa açılıyor…</p>}>
            <motion.div
              key={JSON.stringify([currentPage, byProductStreamId, byProductTab])}
              className="sustina-route"
              initial={reduceMotion ? false : { opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderCurrentPage()}
            </motion.div>
          </Suspense>
        </main>

        {/* Global Toast Feedback Notification */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 animate-in fade-in-50 slide-in-from-bottom-3 duration-200">
            <div
              className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold ${
                toast.type === 'warning'
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : toast.type === 'info'
                  ? 'bg-blue-50 text-blue-900 border-blue-200'
                  : 'bg-emerald-900 text-white border-emerald-800'
              }`}
            >
              {toast.type === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              ) : toast.type === 'info' ? (
                <Info className="w-4 h-4 text-blue-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MotionConfig reducedMotion="user">
        <AppContent />
      </MotionConfig>
    </AppProvider>
  );
}
