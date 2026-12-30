import React from 'react';
import { Database, ExternalLink, Plus, RefreshCw } from 'lucide-react';

interface DataSourcesCardProps {
  testingSource: string | null;
  onTestSource: (sourceName: string) => void;
  onAddSource: () => void;
}

const DATA_SOURCES = [
  {
    name: 'Üretim Sistemi (ERP)',
    meta: 'Son senkronizasyon: 24 Eyl 2026, 10:32',
    status: 'Bağlı',
    tone: 'emerald' as const,
    icon: Database,
  },
  {
    name: 'Envanter Sistemi',
    meta: 'Son senkronizasyon: 24 Eyl 2026, 10:28',
    status: 'Bağlı',
    tone: 'emerald' as const,
    icon: Database,
  },
  {
    name: 'Atık Takip Sistemi',
    meta: 'Son senkronizasyon: 24 Eyl 2026, 08:15',
    status: 'Bağlantı kontrol ediliyor',
    tone: 'amber' as const,
    icon: RefreshCw,
  },
  {
    name: 'Manuel Veri Girişi',
    meta: 'Son giriş: 23 Eyl 2026, 17:42',
    status: 'Aktif',
    tone: 'emerald' as const,
    icon: ExternalLink,
  },
];

export const DataSourcesCard: React.FC<DataSourcesCardProps> = ({
  testingSource,
  onTestSource,
  onAddSource,
}) => (
  <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
    <div>
      <h3 className="text-sm font-bold text-slate-900">Veri Kaynakları</h3>
      <p className="text-xs text-slate-400 mt-0.5">Sisteme entegre olan veri kaynaklarını yönetin.</p>

      <div className="mt-4 space-y-2.5 text-xs">
        {DATA_SOURCES.map(({ name, meta, status, tone, icon: Icon }) => (
          <div
            key={name}
            onClick={() => onTestSource(name)}
            className="p-2.5 bg-slate-50 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 flex items-center justify-between cursor-pointer transition"
          >
            <div className="flex items-center gap-2.5">
              <Icon className={`w-4 h-4 ${tone === 'amber' ? 'text-amber-500' : 'text-slate-500'}`} />
              <div>
                <div className="font-bold text-slate-800">{name}</div>
                <div className="text-[10px] text-slate-400">{meta}</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${tone === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              <span className={`text-[11px] font-semibold ${tone === 'amber' ? 'text-amber-800' : 'text-emerald-800'}`}>
                {testingSource === name ? 'Test ediliyor...' : status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="mt-4 pt-3 border-t border-slate-100">
      <button
        onClick={onAddSource}
        className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition"
      >
        <Plus className="w-3.5 h-3.5 text-emerald-700" />
        <span>Yeni Veri Kaynağı Ekle</span>
      </button>
    </div>
  </div>
);
