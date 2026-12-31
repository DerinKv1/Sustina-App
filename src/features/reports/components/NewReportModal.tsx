import React from 'react';
import { FileText, Sheet, X } from 'lucide-react';
import { GoogleConnectPrompt } from '@/features/reports/components/GoogleConnectPrompt';

export type OutputFormat = 'PDF' | 'Excel' | 'Google Docs' | 'Google Sheets';

interface NewReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  title: string;
  onTitleChange: (value: string) => void;
  reportType: string;
  onReportTypeChange: (value: any) => void;
  outputFormat: OutputFormat;
  onOutputFormatChange: (format: OutputFormat) => void;
  isGoogleConnected: boolean;
  isConnectingGoogle: boolean;
  onConnectGoogle: () => void;
  isExporting: boolean;
}

export const NewReportModal: React.FC<NewReportModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  title,
  onTitleChange,
  reportType,
  onReportTypeChange,
  outputFormat,
  onOutputFormatChange,
  isGoogleConnected,
  isConnectingGoogle,
  onConnectGoogle,
  isExporting,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-900 text-base">Yeni Rapor Oluştur</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Rapor Başlığı</label>
            <input
              type="text"
              placeholder="Örn: 2024 Yıl Sonu Tesis Kayıp Denetimi"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Rapor Türü</label>
            <select
              value={reportType}
              onChange={(e) => onReportTypeChange(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="Yönetici Özeti">Yönetici Özeti</option>
              <option value="Kayıp Kaynakları">Kayıp Kaynakları</option>
              <option value="İstasyon & Vardiya">İstasyon & Vardiya</option>
              <option value="Sürdürülebilirlik Özeti">Sürdürülebilirlik Özeti</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1.5">Çıktı Formatı</label>
            {reportType === 'Kayıp Kaynakları' ? (
              <p className="text-xs text-chart-label">CSV</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOutputFormatChange('PDF')}
                    className={`p-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      outputFormat === 'PDF'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => onOutputFormatChange('Excel')}
                    className={`p-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      outputFormat === 'Excel'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    Excel
                  </button>
                  <button
                    type="button"
                    onClick={() => onOutputFormatChange('Google Docs')}
                    className={`p-2.5 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      outputFormat === 'Google Docs'
                        ? 'bg-blue-50 border-blue-500 text-blue-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    <span>Google Docs</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOutputFormatChange('Google Sheets')}
                    className={`p-2.5 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      outputFormat === 'Google Sheets'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <Sheet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Google Sheets</span>
                  </button>
                </div>

                {(outputFormat === 'Google Docs' || outputFormat === 'Google Sheets') && !isGoogleConnected && (
                  <GoogleConnectPrompt
                    isConnecting={isConnectingGoogle}
                    onConnect={onConnectGoogle}
                    compact
                  />
                )}
              </>
            )}
          </div>

          <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={isExporting}
              className="px-5 py-2 bg-brand text-white rounded-xl font-semibold hover:bg-brand-hover shadow-xs cursor-pointer disabled:opacity-60"
            >
              {isExporting ? 'Oluşturuluyor...' : 'Raporu Oluştur'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
