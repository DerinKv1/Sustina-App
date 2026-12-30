import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { NotificationSetting } from '@/shared/types';

interface NotificationsSectionProps {
  notificationSettings: NotificationSetting[];
  onToggle: (id: string, channel: 'inApp' | 'email' | 'mobile') => void;
  onReset: () => void;
}

export const NotificationsSection: React.FC<NotificationsSectionProps> = ({
  notificationSettings,
  onToggle,
  onReset,
}) => (
  <section
    className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden"
    data-purpose="notification-settings-section"
  >
    <div className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
      <div>
        <h2 className="text-sm font-bold text-slate-800">Bildirim Ayarları</h2>
        <p className="text-xs text-slate-400 mt-0.5">Hangi durumlarda ve nasıl bildirim almak istediğinizi seçin.</p>
      </div>
      <button
        onClick={onReset}
        className="text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5 transition"
      >
        <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
        <span>Varsayılanlara Dön</span>
      </button>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50/75 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
          <tr>
            <th className="py-3 px-6">BİLDİRİM TÜRÜ</th>
            <th className="py-3 px-4">AÇIKLAMA</th>
            <th className="py-3 px-4 text-center">UYGULAMA İÇİ</th>
            <th className="py-3 px-4 text-center">E-POSTA</th>
            <th className="py-3 px-6 text-center">MOBİL (OPSİYONEL)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-medium">
          {notificationSettings.map((notif) => (
            <tr key={notif.id} className="hover:bg-slate-50/60 transition-colors">
              <td className="py-3.5 px-6 font-bold text-slate-900 flex items-center gap-2.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    notif.title.includes('Kritik')
                      ? 'bg-rose-500'
                      : notif.title.includes('Haftalık')
                      ? 'bg-emerald-500'
                      : notif.title.includes('Rapor')
                      ? 'bg-blue-500'
                      : 'bg-amber-500'
                  }`}
                />
                <span>{notif.title}</span>
              </td>
              <td className="py-3.5 px-4 text-slate-500 text-xs">{notif.description}</td>
              {(['inApp', 'email', 'mobile'] as const).map((channel) => (
                <td key={channel} className={`py-3.5 ${channel === 'mobile' ? 'px-6' : 'px-4'} text-center`}>
                  <button
                    type="button"
                    onClick={() => onToggle(notif.id, channel)}
                    className={`w-10 h-5 flex items-center rounded-full p-1 duration-200 cursor-pointer mx-auto ${
                      notif[channel] ? 'bg-emerald-600 justify-end' : 'bg-slate-200 justify-start'
                    }`}
                  >
                    <div className="bg-white w-3.5 h-3.5 rounded-full shadow-md transform" />
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);
