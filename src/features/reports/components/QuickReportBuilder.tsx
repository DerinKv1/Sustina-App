import React from 'react';
import { ArrowRight, FileText, Sheet } from 'lucide-react';
import { FACILITIES, PRODUCT_GROUPS } from '@/shared/data/mockData';
import { LOSS_DATE_RANGES } from '@/shared/data/lossAnalytics';
import type { GeneratedReport } from '@/shared/types';
import { GoogleConnectPrompt } from '@/features/reports/components/GoogleConnectPrompt';
import type { OutputFormat } from '@/features/reports/components/NewReportModal';

interface QuickReportBuilderProps {
  selectedTemplate: GeneratedReport['reportType'];
  onSelectTemplate: (template: GeneratedReport['reportType']) => void;
  facilityId: string;
  onFacilityChange: (facilityId: string) => void;
  activeDateRange: string;
  onDateRangeChange: (dateRange: string) => void;
  productGroupId: string;
  onProductGroupChange: (productGroupId: string) => void;
  isLoss: boolean;
  selectedFormat: OutputFormat;
  onSelectFormat: (format: OutputFormat) => void;
  isGoogleConnected: boolean;
  isConnectingGoogle: boolean;
  onConnectGoogle: () => void;
  isExporting: boolean;
  onCreateReport: () => void;
}

export const QuickReportBuilder: React.FC<QuickReportBuilderProps> = ({
  selectedTemplate,
  onSelectTemplate,
  facilityId,
  onFacilityChange,
  activeDateRange,
  onDateRangeChange,
  productGroupId,
  onProductGroupChange,
  isLoss,
  selectedFormat,
  onSelectFormat,
  isGoogleConnected,
  isConnectingGoogle,
  onConnectGoogle,
  isExporting,
  onCreateReport,
}) => {
  return (
    <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-slate-900 text-sm mb-4">Hızlı Rapor Oluştur</h3>
        <div className="space-y-3.5">
          {/* Select Template */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">Rapor Türü</label>
            <select
              value={selectedTemplate}
              onChange={(e) => onSelectTemplate(e.target.value as GeneratedReport['reportType'])}
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="Yönetici Özeti">📊 Yönetici Özeti</option>
              <option value="Kayıp Kaynakları">⚙️ Kayıp Kaynakları</option>
              <option value="İstasyon & Vardiya">👥 İstasyon & Vardiya</option>
              <option value="Sürdürülebilirlik Özeti">🌿 Sürdürülebilirlik Özeti</option>
            </select>
          </div>

          {/* Facility & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Tesis</label>
              <select
                aria-label="Rapor tesisi"
                value={facilityId}
                onChange={(e) => onFacilityChange(e.target.value)}
                className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-2.5 text-xs font-medium text-slate-800 focus:outline-none cursor-pointer truncate"
              >
                {FACILITIES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Tarih Aralığı</label>
              <select
                aria-label="Rapor tarih aralığı"
                value={activeDateRange}
                onChange={(e) => onDateRangeChange(e.target.value)}
                className="w-full bg-slate-50/80 border border-slate-200 rounded-xl p-2.5 text-xs font-medium text-slate-800 focus:outline-none cursor-pointer truncate"
              >
                {LOSS_DATE_RANGES.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
          </div>

          {isLoss && (
            <label className="block text-xs font-medium text-chart-label">Rapor ürün grubu
              <select
                value={productGroupId}
                onChange={(event) => onProductGroupChange(event.target.value)}
                className="mt-1 min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-2"
              >
                {PRODUCT_GROUPS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
          )}
          {isLoss ? <p className="text-xs text-chart-label">Çıktı biçimi · CSV</p> : (
            /* Diğer rapor biçimleri */
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1.5">Çıktı Formatı</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onSelectFormat('PDF')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    selectedFormat === 'PDF'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                  }`}
                >
                  PDF Dokümanı
                </button>
                <button
                  type="button"
                  onClick={() => onSelectFormat('Excel')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    selectedFormat === 'Excel'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                  }`}
                >
                  Excel / CSV
                </button>
                <button
                  type="button"
                  onClick={() => onSelectFormat('Google Docs')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    selectedFormat === 'Google Docs'
                      ? 'bg-blue-50 border-blue-500 text-blue-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>Google Docs</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectFormat('Google Sheets')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    selectedFormat === 'Google Sheets'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                  }`}
                >
                  <Sheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Google Sheets</span>
                </button>
              </div>

              {/* Inline Prompt if Google Workspace is NOT connected */}
              {(selectedFormat === 'Google Docs' || selectedFormat === 'Google Sheets') && !isGoogleConnected && (
                <GoogleConnectPrompt
                  isConnecting={isConnectingGoogle}
                  onConnect={onConnectGoogle}
                />
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-end pt-3 border-t border-slate-100">
        <button
          onClick={onCreateReport}
          disabled={isExporting}
          className="w-full sm:w-auto bg-emerald-800 hover:bg-emerald-900 active:bg-emerald-950 text-white font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-2xs cursor-pointer disabled:opacity-60"
          type="button"
        >
          <span>{isExporting ? 'Oluşturuluyor...' : 'Rapor Oluştur'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
