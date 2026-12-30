import React, { useState, useEffect } from 'react';
import { useApp } from '@/app/AppContext';
import {
  initAuth,
  googleSignIn,
  logoutGoogle,
} from '@/shared/services/googleAuth';
import { User } from 'firebase/auth';
import { Calendar } from 'lucide-react';
import { DataSourcesCard } from '@/features/settings/components/DataSourcesCard';
import { GoogleWorkspaceCard } from '@/features/settings/components/GoogleWorkspaceCard';
import { NotificationsSection } from '@/features/settings/components/NotificationsSection';
import { SecurityCard, UsersCard } from '@/features/settings/components/UsersAndSecurityCards';

export const SettingsPage: React.FC = () => {
  const {
    currentUser,
    setCurrentUser,
    systemUsers,
    updateUserRole,
    notificationSettings,
    toggleNotification,
    resetNotificationDefaults,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>('Genel');
  const [profileName, setProfileName] = useState(currentUser.name);
  const [profileEmail, setProfileEmail] = useState(currentUser.email);
  const [profileTitle, setProfileTitle] = useState(currentUser.title || 'Proje Yöneticisi');
  const [profilePhone, setProfilePhone] = useState(currentUser.phone || '+90 532 555 12 34');

  // Preferences
  const [language, setLanguage] = useState('Türkçe');
  const [dateFormat, setDateFormat] = useState('DD.MM.YYYY (31.12.2024)');
  const [timeFormat, setTimeFormat] = useState('24 saat (14:00)');
  const [weightUnit, setWeightUnit] = useState('Kilogram (kg)');
  const [currency, setCurrency] = useState('TRY (₺)');
  const [defaultFacility, setDefaultFacility] = useState('Merkez Üretim Mutfağı - Maslak');

  // Data sources status
  const [testingSource, setTestingSource] = useState<string | null>(null);

  // Google Workspace connection state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState<boolean>(false);
  const [isAuthenticatingGoogle, setIsAuthenticatingGoogle] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user) => {
        setGoogleUser(user);
        setIsGoogleConnected(true);
      },
      () => {
        setGoogleUser(null);
        setIsGoogleConnected(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleConnectGoogle = async () => {
    setIsAuthenticatingGoogle(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setIsGoogleConnected(true);
        showToast('Google Workspace hesabı başarıyla bağlandı.');
      }
    } catch (err: any) {
      showToast(err.message || 'Google bağlantısı başarısız oldu.', 'warning');
    } finally {
      setIsAuthenticatingGoogle(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    await logoutGoogle();
    setGoogleUser(null);
    setIsGoogleConnected(false);
    showToast('Google Workspace bağlantısı kesildi.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentUser((prev) => ({
      ...prev,
      name: profileName,
      email: profileEmail,
      title: profileTitle,
      phone: profilePhone,
    }));
    showToast('Profil ve hesap tercihleri başarıyla kaydedildi.');
  };

  const handleTestSource = (sourceName: string) => {
    setTestingSource(sourceName);
    setTimeout(() => {
      setTestingSource(null);
      showToast(`${sourceName} bağlantısı doğrulandı: Senkronizasyon başarılı.`);
    }, 800);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <section data-purpose="page-header">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Ayarlar</h1>
        <p className="text-sm text-slate-500 mt-1">
          Hesap, tesis, veri, bildirim ve sistem tercihlerinizi yönetin.
        </p>

        {/* Tab Navigation matching spec: Genel, Tesis & Operasyon, Veri Kaynakları, Kullanıcılar, Rapor Ayarları, Güvenlik */}
        <div className="flex items-center gap-1 border-b border-slate-200 mt-5 overflow-x-auto">
          {['Genel', 'Tesis & Operasyon', 'Veri Kaynakları', 'Kullanıcılar', 'Rapor Ayarları', 'Güvenlik'].map(
            (tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors border-b-2 -mb-px ${
                  activeTab === tab
                    ? 'border-emerald-700 text-emerald-800 bg-emerald-50/40 rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>
      </section>

      {/* TOP ROW (3 Cards): Profil Bilgileri, Tercihler, Tesis Ayarları */}
      {(activeTab === 'Genel' || activeTab === 'Tesis & Operasyon') && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Profil Bilgileri */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Profil Bilgileri</h3>
              <p className="text-xs text-slate-400 mt-0.5">Hesap ve iletişim bilgilerinizi yönetin.</p>

              <form onSubmit={handleSaveProfile} className="mt-4 space-y-3 text-xs">
                {/* Avatar Row */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold flex items-center justify-center text-sm shadow-2xs">
                    DK
                  </div>
                  <button
                    type="button"
                    onClick={() => showToast('Fotoğraf yükleme terminali açıldı.')}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 transition"
                  >
                    Fotoğraf Değiştir
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Ad Soyad</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">E-posta</label>
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Unvan</label>
                  <select
                    value={profileTitle}
                    onChange={(e) => setProfileTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="Proje Yöneticisi">Proje Yöneticisi</option>
                    <option value="Tesis Sorumlusu">Tesis Sorumlusu</option>
                    <option value="Operasyon Müdürü">Operasyon Müdürü</option>
                    <option value="Kalite Şefi">Kalite Şefi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Telefon (Opsiyonel)</label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-brand hover:bg-brand-hover text-white rounded-xl font-semibold text-xs shadow-2xs transition"
                  >
                    Değişiklikleri Kaydet
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Card 2: Tercihler */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Tercihler</h3>
              <p className="text-xs text-slate-400 mt-0.5">Dil, tarih formatı ve birim tercihlerinizi ayarlayın.</p>

              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Dil</label>
                  <select
                    value={language}
                    onChange={(e) => {
                      setLanguage(e.target.value);
                      showToast(`Dil güncellendi: ${e.target.value}`);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-semibold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="Türkçe">Türkçe</option>
                    <option value="English">English</option>
                    <option value="Deutsch">Deutsch</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Tarih Formatı</label>
                  <select
                    value={dateFormat}
                    onChange={(e) => setDateFormat(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-medium text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="DD.MM.YYYY (31.12.2024)">DD.MM.YYYY (31.12.2024)</option>
                    <option value="YYYY-MM-DD (2024-12-31)">YYYY-MM-DD (2024-12-31)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Saat Formatı</label>
                  <select
                    value={timeFormat}
                    onChange={(e) => setTimeFormat(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-medium text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="24 saat (14:00)">24 saat (14:00)</option>
                    <option value="12 saat (02:00 PM)">12 saat (02:00 PM)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Ağırlık Birimi</label>
                  <select
                    value={weightUnit}
                    onChange={(e) => setWeightUnit(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-medium text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="Kilogram (kg)">Kilogram (kg)</option>
                    <option value="Ton (t)">Ton (t)</option>
                    <option value="Pounds (lbs)">Pounds (lbs)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Para Birimi</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-semibold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="TRY (₺)">TRY (₺)</option>
                    <option value="EUR (€)">EUR (€)</option>
                    <option value="USD ($)">USD ($)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Tesis Ayarları */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Tesis Ayarları</h3>
              <p className="text-xs text-slate-400 mt-0.5">Varsayılan tesis ve operasyon parametrelerini belirleyin.</p>

              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Varsayılan Tesis</label>
                  <select
                    value={defaultFacility}
                    onChange={(e) => {
                      setDefaultFacility(e.target.value);
                      showToast(`Varsayılan tesis: ${e.target.value}`);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-semibold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="Merkez Üretim Mutfağı - Maslak">Merkez Üretim Mutfağı - Maslak</option>
                    <option value="Üretim Testi">Üretim Testi</option>
                    <option value="Anadolu Dağıtım Mutfağı - Kartal">Anadolu Dağıtım Mutfağı - Kartal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Zaman Dilimi</label>
                  <select
                    defaultValue="(GMT+3) İstanbul"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-medium text-slate-800 focus:outline-none"
                  >
                    <option>(GMT+3) İstanbul</option>
                    <option>(GMT+2) Atina / Kahire</option>
                    <option>(GMT+1) Berlin / Paris</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Haftanın Başlangıcı</label>
                  <select
                    defaultValue="Pazartesi"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-medium text-slate-800 focus:outline-none"
                  >
                    <option>Pazartesi</option>
                    <option>Pazar</option>
                  </select>
                </div>

                {/* Operasyon Takvimi sub-box matching Image 19 */}
                <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div>
                      <div className="font-bold text-xs text-slate-800">Operasyon Takvimi</div>
                      <div className="text-[10px] text-slate-400">Resmi tatil ve planlı duruş günlerini yönetin.</div>
                    </div>
                  </div>
                  <button
                    onClick={() => showToast('Operasyon takvim düzenleyicisi açıldı.')}
                    className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 shadow-2xs transition"
                  >
                    Takvimi Düzenle
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MIDDLE ROW: Veri Kaynakları & Google Workspace, Kullanıcılar, Güvenlik */}
      {(activeTab === 'Genel' ||
        activeTab === 'Veri Kaynakları' ||
        activeTab === 'Kullanıcılar' ||
        activeTab === 'Güvenlik') && (
        <section className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {(activeTab === 'Genel' || activeTab === 'Veri Kaynakları') && (
            <>
              <DataSourcesCard
                testingSource={testingSource}
                onTestSource={handleTestSource}
                onAddSource={() => showToast('Yeni veri kaynağı entegrasyon sihirbazı başlatıldı.')}
              />
              <GoogleWorkspaceCard
                googleUser={googleUser}
                isGoogleConnected={isGoogleConnected}
                isAuthenticatingGoogle={isAuthenticatingGoogle}
                onConnect={handleConnectGoogle}
                onDisconnect={handleDisconnectGoogle}
              />
            </>
          )}

          {(activeTab === 'Genel' || activeTab === 'Kullanıcılar') && (
            <UsersCard
              systemUsers={systemUsers}
              onUpdateRole={updateUserRole}
              onAddUserInfo={() =>
                showToast('MVP sürümünde yetkili kullanıcı profilleri sabittir (Derin Kaplan & Yasin Polat).', 'info')
              }
            />
          )}

          {(activeTab === 'Genel' || activeTab === 'Güvenlik') && (
            <SecurityCard onShowToast={showToast} />
          )}
        </section>
      )}

      {/* BOTTOM FULL-WIDTH ROW: Bildirim Ayarları */}
      {(activeTab === 'Genel' || activeTab === 'Rapor Ayarları') && (
        <NotificationsSection
          notificationSettings={notificationSettings}
          onToggle={toggleNotification}
          onReset={resetNotificationDefaults}
        />
      )}
    </div>
  );
};
