import React from 'react';
import { History, Lock, Plus, Shield, Smartphone } from 'lucide-react';
import type { UserAccount } from '@/shared/types';

interface UsersCardProps {
  systemUsers: UserAccount[];
  onUpdateRole: (userId: string, role: 'Yönetici' | 'Düzenleyici') => void;
  onAddUserInfo: () => void;
}

export const UsersCard: React.FC<UsersCardProps> = ({
  systemUsers,
  onUpdateRole,
  onAddUserInfo,
}) => (
  <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
    <div>
      <div className="flex items-center justify-between pb-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Kullanıcılar</h3>
          <p className="text-xs text-slate-400 mt-0.5">Ekip üyelerini yönetin ve erişim yetkilerini belirleyin.</p>
        </div>
        <button
          onClick={onAddUserInfo}
          className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1 transition"
        >
          <Plus className="w-3 h-3 text-emerald-700" />
          <span>Kullanıcı Ekle</span>
        </button>
      </div>

      <div className="mt-4 space-y-3 text-xs">
        {systemUsers.map((user) => (
          <div
            key={user.id}
            className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs">
                {user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
              <div>
                <div className="font-bold text-slate-900">{user.name}</div>
                <div className="text-[10px] text-slate-400">{user.email}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={user.role}
                onChange={(e) => onUpdateRole(user.id, e.target.value as 'Yönetici' | 'Düzenleyici')}
                className="bg-white border border-slate-200 text-slate-700 font-semibold rounded-lg px-2 py-1 text-xs focus:outline-none cursor-pointer"
              >
                <option value="Yönetici">Yönetici</option>
                <option value="Düzenleyici">Düzenleyici</option>
              </select>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                Aktif
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
      * Rol bazlı yetkilendirme (Yönetici / Düzenleyici) geçerlidir.
    </div>
  </div>
);

interface SecurityCardProps {
  onShowToast: (message: string) => void;
}

const SECURITY_ITEMS = [
  {
    icon: Lock,
    title: 'Şifreyi Değiştir',
    subtitle: 'Hesap şifrenizi güncelleyin.',
    toast: 'Şifre güncelleme sihirbazı açıldı.',
    highlight: false,
  },
  {
    icon: Shield,
    title: 'İki Faktörlü Doğrulama',
    subtitle: 'Hesabınızı daha güvenli hale getirin.',
    toast: 'İki faktörlü kimlik doğrulama (2FA) SMS ve TOTP yapılandırıldı.',
    highlight: true,
  },
  {
    icon: Smartphone,
    title: 'Aktif Oturumlar',
    subtitle: 'Açık olan oturumlarınızı yönetin.',
    toast: 'Aktif oturum: Google Chrome (Maslak Genel Merkez) • Açık',
    highlight: false,
  },
  {
    icon: History,
    title: 'Hesap Hareketleri',
    subtitle: 'Hesabınızın işlem geçmişini görüntüleyin.',
    toast: 'Son 30 günün denetim günlükleri (Audit Log) listelendi.',
    highlight: false,
  },
];

export const SecurityCard: React.FC<SecurityCardProps> = ({ onShowToast }) => (
  <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
    <div>
      <h3 className="text-sm font-bold text-slate-900">Güvenlik</h3>
      <p className="text-xs text-slate-400 mt-0.5">Hesap güvenliği ve erişim ayarlarınızı yönetin.</p>

      <div className="mt-4 space-y-2 text-xs">
        {SECURITY_ITEMS.map(({ icon: Icon, title, subtitle, toast, highlight }) => (
          <button
            key={title}
            onClick={() => onShowToast(toast)}
            className="w-full p-2.5 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/70 flex items-center justify-between text-left transition"
          >
            <div className="flex items-center gap-2.5">
              <Icon className={`w-4 h-4 ${highlight ? 'text-emerald-700' : 'text-slate-500'}`} />
              <div>
                <div className="font-bold text-slate-800">{title}</div>
                <div className="text-[10px] text-slate-400">{subtitle}</div>
              </div>
            </div>
            <span className="text-slate-400">›</span>
          </button>
        ))}
      </div>
    </div>
  </div>
);
