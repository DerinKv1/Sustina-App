import React from 'react';

interface PreferencesCardProps {
  language: string;
  dateFormat: string;
  timeFormat: string;
  weightUnit: string;
  currency: string;
  onChangeLanguage: (value: string) => void;
  onChangeDateFormat: (value: string) => void;
  onChangeTimeFormat: (value: string) => void;
  onChangeWeightUnit: (value: string) => void;
  onChangeCurrency: (value: string) => void;
}

export const PreferencesCard: React.FC<PreferencesCardProps> = ({
  language,
  dateFormat,
  timeFormat,
  weightUnit,
  currency,
  onChangeLanguage,
  onChangeDateFormat,
  onChangeTimeFormat,
  onChangeWeightUnit,
  onChangeCurrency,
}) => (
  <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
    <div>
      <h3 className="text-sm font-bold text-slate-900">Tercihler</h3>
      <p className="text-xs text-slate-400 mt-0.5">Dil, tarih formatı ve birim tercihlerinizi ayarlayın.</p>

      <div className="mt-4 space-y-3 text-xs">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Dil</label>
          <select
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value)}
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
            onChange={(e) => onChangeDateFormat(e.target.value)}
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
            onChange={(e) => onChangeTimeFormat(e.target.value)}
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
            onChange={(e) => onChangeWeightUnit(e.target.value)}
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
            onChange={(e) => onChangeCurrency(e.target.value)}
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
);
