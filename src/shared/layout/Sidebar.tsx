import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useApp } from '@/app/AppContext';
import { PageRoute } from '@/shared/types';
import { SustinaLogo } from '@/shared/components/Logo';
import {
  Calendar,
  TrendingUp,
  PieChart,
  Sprout,
  Users,
  FileText,
  Settings,
  Scale,
} from 'lucide-react';

interface NavItem {
  id: PageRoute;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'bugun', label: 'Bugün', icon: Calendar },
  { id: 'analiz-trendler', label: 'Analiz & Trendler', icon: TrendingUp },
  { id: 'kayip-kaynaklari', label: 'Kayıp Kaynakları', icon: PieChart },
  { id: 'yan-urun-pazar-alani', label: 'Yan Ürün Pazar Alanı', icon: Sprout },
  { id: 'istasyonlar-vardiyalar', label: 'İstasyonlar & Vardiyalar', icon: Users },
  { id: 'raporlar', label: 'Raporlar', icon: FileText },
  { id: 'ayarlar', label: 'Ayarlar', icon: Settings },
];

export const MobileNavigation: React.FC = () => {
  const { currentPage, navigateTo } = useApp();

  return (
    <nav aria-label="Ana menü" className="border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
      <label htmlFor="mobile-page" className="sr-only">Sayfa seçin</label>
      <select
        id="mobile-page"
        value={currentPage}
        onChange={(event) => {
          const page = NAV_ITEMS.find((item) => item.id === event.target.value);
          if (page) navigateTo(page.id);
        }}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-app-focus"
      >
        {NAV_ITEMS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>
    </nav>
  );
};

export const Sidebar: React.FC = () => {
  const { currentPage, navigateTo } = useApp();
  const reduceMotion = useReducedMotion();

  return (
    <aside
      className="sustina-sidebar hidden w-64 bg-white border-r border-slate-200/90 lg:flex flex-col justify-between shrink-0 fixed inset-y-0 left-0 z-30 select-none overflow-y-auto"
      data-purpose="sidebar-navigation"
    >
      <div className="flex flex-col">
        {/* Logo Container */}
        <div className="px-5 py-5 border-b border-slate-100 flex items-center">
          <SustinaLogo size="md" />
        </div>

        {/* Main Navigation Menu */}
        <nav aria-label="Ana menü" className="p-3 space-y-1.5 mt-2">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative isolate flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-app-focus ${
                  isActive
                    ? 'font-bold text-brand-ink'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                }`}
              >
                {isActive && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={reduceMotion ? undefined : 'sidebar-selection'}
                    className="sustina-nav-selection absolute inset-0 -z-10 rounded-xl"
                    transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
                <Icon
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    isActive ? 'text-brand' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Status Indicator matching Stitch screen */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between px-3 py-2 bg-white border border-slate-200/80 rounded-xl shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="size-2 shrink-0 rounded-full bg-status-success" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-700 leading-tight flex items-center gap-1">
                <Scale className="w-3 h-3 text-slate-400" /> Demo ortamı
              </span>
              <span className="text-[10px] text-slate-400">Örnek operasyon verileri</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
