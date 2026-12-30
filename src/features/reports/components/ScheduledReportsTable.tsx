import React from 'react';
import { ArrowRight, Edit2, MoreVertical } from 'lucide-react';
import { Reveal } from '@/shared/components/Reveal';
import type { ScheduledReport } from '@/shared/types';

interface ScheduledReportsTableProps {
  scheduledReports: ScheduledReport[];
  onViewAll: () => void;
  onEdit: (report: ScheduledReport) => void;
  onShowOptions: (report: ScheduledReport) => void;
}

export const ScheduledReportsTable: React.FC<ScheduledReportsTableProps> = ({
  scheduledReports,
  onViewAll,
  onEdit,
  onShowOptions,
}) => (
  <section
    className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden"
    data-purpose="scheduled-reports"
  >
    <div className="p-4 sm:px-6 flex items-center justify-between border-b border-slate-100">
      <h2 className="text-sm font-bold text-slate-800">Planlanmış Raporlar</h2>
      <button
        onClick={onViewAll}
        className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition-colors cursor-pointer"
      >
        <span>Tümünü Gör</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>

    <Reveal kind="table" className="overflow-x-auto">
      <table className="w-full text-left text-xs text-slate-600">
        <thead className="bg-slate-50/75 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <tr>
            <th className="py-3 px-6">RAPOR ADI</th>
            <th className="py-3 px-4">TÜR</th>
            <th className="py-3 px-4">SIKLIK</th>
            <th className="py-3 px-4">SONRAKİ ÇALIŞMA</th>
            <th className="py-3 px-4">ALICILAR</th>
            <th className="py-3 px-4">DURUM</th>
            <th className="py-3 px-6 text-right">İŞLEMLER</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-medium">
          {scheduledReports.map((sch) => (
            <tr key={sch.id} className="hover:bg-slate-50/70 transition-colors">
              <td className="py-3.5 px-6 font-semibold text-slate-900 flex items-center gap-2">
                <span className="p-1 rounded bg-slate-100">📋</span>
                <span>{sch.name}</span>
              </td>
              <td className="py-3.5 px-4 text-slate-600">{sch.reportType}</td>
              <td className="py-3.5 px-4 text-slate-700 font-medium">{sch.frequency}</td>
              <td className="py-3.5 px-4 text-slate-500">{sch.nextRun}</td>
              <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">{sch.recipients}</td>
              <td className="py-3.5 px-4">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {sch.status}
                </span>
              </td>
              <td className="py-3.5 px-6 text-right space-x-3">
                <button
                  onClick={() => onEdit(sch)}
                  className="text-slate-400 hover:text-emerald-700 transition cursor-pointer"
                  title="Düzenle"
                >
                  <Edit2 className="w-4 h-4 inline" />
                </button>
                <button
                  onClick={() => onShowOptions(sch)}
                  className="text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  title="Seçenekler"
                >
                  <MoreVertical className="w-4 h-4 inline" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Reveal>
  </section>
);
