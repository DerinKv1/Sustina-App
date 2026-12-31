import React, { useState, useEffect } from 'react';
import { useApp } from '@/app/AppContext';
import {
  initAuth,
  googleSignIn,
  logoutGoogle,
} from '@/shared/services/googleAuth';
import { User } from 'firebase/auth';
import { DataSourcesCard } from '@/features/settings/components/DataSourcesCard';
import { FacilitySettingsCard } from '@/features/settings/components/FacilitySettingsCard';
import { GoogleWorkspaceCard } from '@/features/settings/components/GoogleWorkspaceCard';
import { NotificationsSection } from '@/features/settings/components/NotificationsSection';
import { PreferencesCard } from '@/features/settings/components/PreferencesCard';
import { ProfileCard } from '@/features/settings/components/ProfileCard';
import { SecurityCard, UsersCard } from '@/features/settings/components/UsersAndSecurityCards';

const SETTINGS_TABS = [
  'Genel',
  'Tesis & Operasyon',
  'Veri Kaynakları',
  'Kullanıcılar',
  'Rapor Ayarları',
  'Güvenlik',
];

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
          {SETTINGS_TABS.map((tab) => (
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
          ))}
        </div>
      </section>

      {/* TOP ROW (3 Cards): Profil Bilgileri, Tercihler, Tesis Ayarları */}
      {(activeTab === 'Genel' || activeTab === 'Tesis & Operasyon') && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ProfileCard
            profileName={profileName}
            profileEmail={profileEmail}
            profileTitle={profileTitle}
            profilePhone={profilePhone}
            onChangeName={setProfileName}
            onChangeEmail={setProfileEmail}
            onChangeTitle={setProfileTitle}
            onChangePhone={setProfilePhone}
            onChangePhoto={() => showToast('Fotoğraf yükleme terminali açıldı.')}
            onSubmit={handleSaveProfile}
          />
          <PreferencesCard
            language={language}
            dateFormat={dateFormat}
            timeFormat={timeFormat}
            weightUnit={weightUnit}
            currency={currency}
            onChangeLanguage={(value) => {
              setLanguage(value);
              showToast(`Dil güncellendi: ${value}`);
            }}
            onChangeDateFormat={setDateFormat}
            onChangeTimeFormat={setTimeFormat}
            onChangeWeightUnit={setWeightUnit}
            onChangeCurrency={setCurrency}
          />
          <FacilitySettingsCard
            defaultFacility={defaultFacility}
            onChangeFacility={(value) => {
              setDefaultFacility(value);
              showToast(`Varsayılan tesis: ${value}`);
            }}
            onEditCalendar={() => showToast('Operasyon takvim düzenleyicisi açıldı.')}
          />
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
