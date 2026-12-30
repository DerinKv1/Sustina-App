import React from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, FileText, RefreshCw, Sheet } from 'lucide-react';

interface GoogleWorkspaceCardProps {
  googleUser: User | null;
  isGoogleConnected: boolean;
  isAuthenticatingGoogle: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export const GoogleWorkspaceCard: React.FC<GoogleWorkspaceCardProps> = ({
  googleUser,
  isGoogleConnected,
  isAuthenticatingGoogle,
  onConnect,
  onDisconnect,
}) => (
  <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
    <div>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Google Workspace</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Google Docs ve Google Sheets entegrasyonunu yönetin.
          </p>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${
            isGoogleConnected
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isGoogleConnected ? 'bg-emerald-500' : 'bg-slate-400'
            }`}
          />
          {isGoogleConnected ? 'Bağlı' : 'Bağlı Değil'}
        </span>
      </div>

      {!isGoogleConnected ? (
        <div className="mt-4 space-y-3 text-xs">
          <p className="text-xs text-slate-600 leading-relaxed">
            Google Docs ve Google Sheets’e rapor aktarabilmek için Google hesabınızı bağlayın.
          </p>

          <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl space-y-2">
            <div className="text-[11px] font-semibold text-slate-500">Desteklenen Çıktılar:</div>
            <div className="flex items-center gap-3 text-[11px] text-slate-600">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-600" /> Google Docs
              </span>
              <span className="flex items-center gap-1.5">
                <Sheet className="w-3.5 h-3.5 text-emerald-600" /> Google Sheets
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3 text-xs">
          <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                {googleUser?.displayName ? googleUser.displayName.charAt(0).toUpperCase() : 'G'}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-slate-800 text-xs truncate">
                  {googleUser?.displayName || 'Bağlı Google Hesabı'}
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  {googleUser?.email || 'kaplanderin15@gmail.com'}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-500">Aktif Çıktı Yetenekleri:</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-100 flex items-center gap-1.5 text-[11px] text-emerald-800 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Google Docs</span>
              </div>
              <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-100 flex items-center gap-1.5 text-[11px] text-emerald-800 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Google Sheets</span>
              </div>
            </div>
          </div>

          <div className="pt-1 text-[11px] text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Bağlantı Durumu:</span>
              <span className="font-medium text-slate-600">Aktif / Çevrimiçi</span>
            </div>
            <div className="flex justify-between">
              <span>Son Başarılı Aktarım:</span>
              <span className="font-medium text-slate-600">Hazır</span>
            </div>
          </div>
        </div>
      )}
    </div>

    <div className="mt-5 pt-3 border-t border-slate-100">
      {!isGoogleConnected ? (
        <button
          type="button"
          onClick={onConnect}
          disabled={isAuthenticatingGoogle}
          className="w-full py-2.5 bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2.5 transition shadow-2xs cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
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
          <span>{isAuthenticatingGoogle ? 'Bağlanıyor...' : 'Google ile Bağlan'}</span>
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onConnect}
            disabled={isAuthenticatingGoogle}
            className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Yeniden Bağlan</span>
          </button>
          <button
            type="button"
            onClick={onDisconnect}
            className="py-2 px-3 border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            Bağlantıyı Kes
          </button>
        </div>
      )}
    </div>
  </div>
);
