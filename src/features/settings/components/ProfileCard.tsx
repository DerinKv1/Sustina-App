import React from 'react';

interface ProfileCardProps {
  profileName: string;
  profileEmail: string;
  profileTitle: string;
  profilePhone: string;
  onChangeName: (value: string) => void;
  onChangeEmail: (value: string) => void;
  onChangeTitle: (value: string) => void;
  onChangePhone: (value: string) => void;
  onChangePhoto: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profileName,
  profileEmail,
  profileTitle,
  profilePhone,
  onChangeName,
  onChangeEmail,
  onChangeTitle,
  onChangePhone,
  onChangePhoto,
  onSubmit,
}) => (
  <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
    <div>
      <h3 className="text-sm font-bold text-slate-900">Profil Bilgileri</h3>
      <p className="text-xs text-slate-400 mt-0.5">Hesap ve iletişim bilgilerinizi yönetin.</p>

      <form onSubmit={onSubmit} className="mt-4 space-y-3 text-xs">
        {/* Avatar Row */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold flex items-center justify-center text-sm shadow-2xs">
            DK
          </div>
          <button
            type="button"
            onClick={onChangePhoto}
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
            onChange={(e) => onChangeName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">E-posta</label>
          <input
            type="email"
            value={profileEmail}
            onChange={(e) => onChangeEmail(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Unvan</label>
          <select
            value={profileTitle}
            onChange={(e) => onChangeTitle(e.target.value)}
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
            onChange={(e) => onChangePhone(e.target.value)}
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
);
