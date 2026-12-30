import React from 'react';
import { ArrowRight, BarChart2, Leaf, Sliders, Users2 } from 'lucide-react';

export type ReportTemplate =
  | 'Yönetici Özeti'
  | 'Kayıp Kaynakları'
  | 'İstasyon & Vardiya'
  | 'Sürdürülebilirlik Özeti';

interface ReportTemplatesGridProps {
  selectedTemplate: ReportTemplate;
  onSelectTemplate: (template: ReportTemplate) => void;
}

const TEMPLATES: Array<{
  id: ReportTemplate;
  description: string;
  icon: typeof BarChart2;
  iconClass: string;
}> = [
  {
    id: 'Yönetici Özeti',
    description: 'Temel metrikler, trendler ve önemli bulguların özeti.',
    icon: BarChart2,
    iconClass: 'bg-emerald-100/80 text-emerald-700',
  },
  {
    id: 'Kayıp Kaynakları',
    description: 'Kayıp miktarlarını, nedenlerini ve etki analizlerini gösterir.',
    icon: Sliders,
    iconClass: 'bg-sky-50 text-sky-600',
  },
  {
    id: 'İstasyon & Vardiya',
    description: 'İstasyon bazlı kayıp, verimlilik ve vardiya karşılaştırmaları.',
    icon: Users2,
    iconClass: 'bg-purple-50 text-purple-600',
  },
  {
    id: 'Sürdürülebilirlik Özeti',
    description: 'Çevresel etki, kaynak kullanımı ve sürdürülebilirlik metrikleri.',
    icon: Leaf,
    iconClass: 'bg-emerald-50 text-emerald-600',
  },
];

export const ReportTemplatesGrid: React.FC<ReportTemplatesGridProps> = ({
  selectedTemplate,
  onSelectTemplate,
}) => (
  <section data-purpose="report-templates">
    <h2 className="text-sm font-bold text-slate-800 mb-3 tracking-wide">Rapor Şablonları</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {TEMPLATES.map(({ id, description, icon: Icon, iconClass }) => (
        <div
          key={id}
          onClick={() => onSelectTemplate(id)}
          className={`bg-white rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:shadow-md transition-all cursor-pointer border-2 ${
            selectedTemplate === id
              ? 'border-emerald-600 ring-2 ring-emerald-500/20'
              : 'border-slate-200'
          }`}
        >
          <div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${iconClass}`}>
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">{id}</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{description}</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center">
            <span className="text-emerald-700 text-xs font-bold inline-flex items-center gap-1.5">
              Şablonu Seç <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      ))}
    </div>
  </section>
);
