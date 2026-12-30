import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/app/AppContext';
import { Bell, ChevronDown, CheckCheck, AlertTriangle, AlertCircle, Info } from 'lucide-react';

export const TopBar: React.FC = () => {
  const { currentPage, currentUser, alerts, unreadAlertCount, markAlertsAsRead, navigateTo } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const getPageTitle = () => {
    switch (currentPage) {
      case 'bugun':
        return 'Bugün';
      case 'analiz-trendler':
        return 'Analiz & Trendler';
      case 'kayip-kaynaklari':
        return 'Kayıp Kaynakları';
      case 'yan-urun-pazar-alani':
        return 'Yan Ürün Pazar Alanı';
      case 'istasyonlar-vardiyalar':
        return 'İstasyonlar & Vardiyalar';
      case 'raporlar':
        return 'Raporlar';
      case 'ayarlar':
        return 'Ayarlar';
      default:
        return 'Operasyon Yönetimi';
    }
  };

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      className="sustina-header h-16 border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between gap-3 sticky top-0 z-20"
      data-purpose="topbar-header"
    >
      {/* Breadcrumb Navigation matching Stitch screens */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
        <span className="hidden text-slate-500 sm:inline">Sustina Analytics</span>
        <span className="hidden sm:inline">/</span>
        <span className="text-brand font-semibold">{getPageTitle()}</span>
      </div>

      {/* Right User Controls */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            aria-label="Bildirimler"
            className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-app-focus"
            type="button"
          >
            <Bell className="w-5 h-5 text-slate-500" />
            {unreadAlertCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-status-danger rounded-full ring-2 ring-white motion-safe:animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in-50 slide-in-from-top-2 duration-150">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">Operasyon Bildirimleri</span>
                  {unreadAlertCount > 0 && (
                    <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full">
                      {unreadAlertCount} yeni
                    </span>
                  )}
                </div>
                {unreadAlertCount > 0 && (
                  <button
                    onClick={markAlertsAsRead}
                    className="text-[11px] font-semibold text-brand hover:text-brand-ink flex items-center gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Okundu Say
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer text-xs ${
                      !alert.isRead ? 'bg-amber-50/30' : ''
                    }`}
                    onClick={() => {
                      setShowNotifications(false);
                      navigateTo('istasyonlar-vardiyalar', {
                        stationId: alert.station.includes('Paketleme') ? 'paketleme' : 'hazirlik',
                      });
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      {alert.severity === 'kritik' ? (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      ) : alert.severity === 'uyari' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">{alert.title}</span>
                          <span className="text-[10px] text-slate-400">{alert.time}</span>
                        </div>
                        <p className="text-slate-600 mt-1 leading-relaxed text-[11px]">{alert.message}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {alert.station}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-2.5 bg-slate-50/80 border-t border-slate-100 text-center">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    navigateTo('ayarlar');
                  }}
                  className="text-xs font-semibold text-brand hover:text-brand-ink"
                >
                  Bildirim Tercihlerini Yönet →
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="h-5 w-px bg-slate-200" />

        {/* User Profile Pill matching Stitch screen */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-3 cursor-pointer group focus:outline-none"
            type="button"
          >
            <div className="w-9 h-9 rounded-full bg-brand-selected border border-emerald-300/80 text-brand-ink flex items-center justify-center font-bold text-xs tracking-wider shadow-2xs">
              DK
            </div>
            <div className="flex flex-col text-left hidden sm:flex">
              <span className="text-xs font-semibold text-slate-800 group-hover:text-brand transition-colors">
                {currentUser.name}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                {currentUser.role === 'Yönetici' ? 'Tesis Sorumlusu' : currentUser.role}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-lg z-50 p-1 text-xs">
              <div className="px-3 py-2 border-b border-slate-100">
                <div className="font-bold text-slate-800">{currentUser.name}</div>
                <div className="text-[11px] text-slate-400">{currentUser.email}</div>
                <span className="inline-block mt-1 text-[10px] font-bold text-brand bg-brand-selected px-2 py-0.5 rounded-full">
                  {currentUser.role}
                </span>
              </div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  navigateTo('ayarlar');
                }}
                className="w-full text-left px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-brand rounded-lg font-medium transition-colors"
              >
                Profil ve Ayarlar
              </button>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  navigateTo('raporlar');
                }}
                className="w-full text-left px-3 py-2 text-slate-700 hover:bg-slate-50 hover:text-brand rounded-lg font-medium transition-colors"
              >
                Kayıtlı Raporlarım
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
