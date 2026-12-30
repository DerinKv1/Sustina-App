import React from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  MoreVertical,
  Search,
  Share2,
  Sheet,
  Table,
} from 'lucide-react';
import { Reveal } from '@/shared/components/Reveal';
import type { GeneratedReport } from '@/shared/types';

interface RecentReportsTableProps {
  reports: GeneratedReport[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  typeFilter: string;
  onTypeFilterChange: (value: string) => void;
  onPreviewArchive: (reportId: string) => void;
  onDownload: (report: GeneratedReport) => void;
  onShare: (report: GeneratedReport) => void;
  onShowMeta: (report: GeneratedReport) => void;
}

export const RecentReportsTable: React.FC<RecentReportsTableProps> = ({
  reports,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onPreviewArchive,
  onDownload,
  onShare,
  onShowMeta,
}) => (
  <section
    className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden"
    data-purpose="recent-reports"
  >
    <div className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
      <h2 className="text-sm font-bold text-slate-800">Son Oluşturulan Raporlar</h2>
      <div className="flex items-center gap-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </span>
          <input
            type="text"
            placeholder="Raporlarda ara..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 w-48"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => onTypeFilterChange(e.target.value)}
          className="text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 cursor-pointer focus:outline-none"
        >
          <option value="Tümü">Tümü</option>
          <option value="Yönetici Özeti">Yönetici Özeti</option>
          <option value="Kayıp Kaynakları">Kayıp Kaynakları</option>
          <option value="İstasyon & Vardiya">İstasyon & Vardiya</option>
          <option value="Sürdürülebilirlik Özeti">Sürdürülebilirlik Özeti</option>
        </select>
      </div>
    </div>

    <Reveal kind="table" className="overflow-x-auto">
      <table className="w-full text-left text-xs text-slate-600">
        <thead className="bg-slate-50/75 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          <tr>
            <th className="py-3 px-6">RAPOR ADI</th>
            <th className="py-3 px-4">TÜR</th>
            <th className="py-3 px-4">TARİH</th>
            <th className="py-3 px-4">TESİS</th>
            <th className="py-3 px-4">FORMAT</th>
            <th className="py-3 px-4">DURUM</th>
            <th className="py-3 px-6 text-right">İŞLEMLER</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 font-medium">
          {reports.map((report) => (
            <tr key={report.id} className="hover:bg-slate-50/70 transition-colors">
              <td className="py-3.5 px-6 font-semibold text-slate-900 flex items-center gap-2.5">
                <span
                  className={`p-1 rounded ${
                    report.format === 'Google Docs'
                      ? 'bg-blue-50 text-blue-600'
                      : report.format === 'Google Sheets'
                      ? 'bg-emerald-50 text-emerald-600'
                      : report.format === 'Excel'
                      ? 'bg-teal-50 text-teal-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {report.format === 'Google Sheets' ? (
                    <Sheet className="w-4 h-4" />
                  ) : (
                    <FileText className="w-4 h-4" />
                  )}
                </span>
                <span>{report.name}</span>
              </td>
              <td className="py-3.5 px-4 text-slate-600">{report.reportType}</td>
              <td className="py-3.5 px-4 text-slate-500">{report.createdAt}</td>
              <td className="py-3.5 px-4 text-slate-600">{report.facility}</td>
              <td className="py-3.5 px-4">
                {report.format === 'CSV' ? (
                  <span className="font-semibold text-chart-label">CSV</span>
                ) : report.format === 'Google Docs' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    <FileText className="w-3 h-3 text-blue-600" />
                    Google Docs
                  </span>
                ) : report.format === 'Google Sheets' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <Sheet className="w-3 h-3 text-emerald-600" />
                    Google Sheets
                  </span>
                ) : report.format === 'Excel' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    <Table className="w-3 h-3 text-slate-500" />
                    Excel
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    PDF
                  </span>
                )}
              </td>
              <td className="py-3.5 px-4">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                  {report.status}
                </span>
              </td>
              <td className="py-3.5 px-6 text-right space-x-2.5">
                {report.lossSnapshot && (
                  <button
                    type="button"
                    onClick={() => onPreviewArchive(report.id)}
                    className="min-h-9 cursor-pointer whitespace-nowrap text-xs font-semibold text-emerald-800 underline"
                  >
                    Önizle
                  </button>
                )}
                {report.url ? (
                  <a
                    href={report.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold transition"
                    title="Google Workspace'te Aç"
                  >
                    <span>Aç</span>
                    <ExternalLink className="w-3 h-3 inline" />
                  </a>
                ) : (
                  <button
                    onClick={() => onDownload(report)}
                    aria-label={report.lossSnapshot ? 'CSV indir' : 'Raporu indir'}
                    className="text-slate-400 hover:text-emerald-700 transition"
                    title="İndir"
                  >
                    <Download className="w-4 h-4 inline" />
                  </button>
                )}
                <button
                  onClick={() => onShare(report)}
                  className="text-slate-400 hover:text-emerald-700 transition"
                  title="Bağlantıyı Paylaş"
                >
                  <Share2 className="w-4 h-4 inline" />
                </button>
                <button
                  onClick={() => onShowMeta(report)}
                  className="text-slate-400 hover:text-slate-700 transition"
                  title="Daha fazla"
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
