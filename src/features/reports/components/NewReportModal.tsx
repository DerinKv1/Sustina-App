import React from 'react';
import { AlertCircle, FileText, Sheet, X } from 'lucide-react';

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
                  <div className="mt-3 p-3 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center gap-2 font-bold text-amber-900">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Google Workspace bağlantısı gerekli</span>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">
                      Google Docs veya Google Sheets’e aktarabilmek için Google hesabınızı bağlayın.
                    </p>
                    <div className="pt-0.5">
                      <button
                        type="button"
                        onClick={onConnectGoogle}
                        disabled={isConnectingGoogle}
                        className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-amber-300 text-slate-800 rounded-lg font-semibold text-xs flex items-center gap-2 shadow-2xs transition cursor-pointer"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 48 48">
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          />
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          />
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          />
                        </svg>
                        <span>{isConnectingGoogle ? 'Bağlanıyor...' : 'Google ile Bağlan'}</span>
                      </button>
                    </div>
                  </div>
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
