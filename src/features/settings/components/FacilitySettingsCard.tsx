import React from 'react';
import { Calendar } from 'lucide-react';

interface FacilitySettingsCardProps {
  defaultFacility: string;
  onChangeFacility: (value: string) => void;
  onEditCalendar: () => void;
}

export const FacilitySettingsCard: React.FC<FacilitySettingsCardProps> = ({
  defaultFacility,
  onChangeFacility,
  onEditCalendar,
}) => (
  <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
    <div>
      <h3 className="text-sm font-bold text-slate-900">Tesis Ayarları</h3>
      <p className="text-xs text-slate-400 mt-0.5">Varsayılan tesis ve operasyon parametrelerini belirleyin.</p>

      <div className="mt-4 space-y-3 text-xs">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Varsayılan Tesis</label>
          <select
            value={defaultFacility}
            onChange={(e) => onChangeFacility(e.target.value)}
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
            onClick={onEditCalendar}
            className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 shadow-2xs transition"
          >
            Takvimi Düzenle
          </button>
        </div>
      </div>
    </div>
  </div>
);
