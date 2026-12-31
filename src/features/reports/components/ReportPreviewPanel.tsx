import React from 'react';
import type { LossReportSnapshot } from '@/shared/data/lossReport';
import type { GeneratedReport } from '@/shared/types';
import { LossReportPreview } from '@/features/reports/components/LossReportPreview';

interface ReportPreviewPanelProps {
  archivedReport?: GeneratedReport;
  onClearArchive: () => void;
  isLoss: boolean;
  liveSnapshot: LossReportSnapshot;
}

export const ReportPreviewPanel = React.forwardRef<HTMLDivElement, ReportPreviewPanelProps>(
  ({ archivedReport, onClearArchive, isLoss, liveSnapshot }, ref) => {
    return (
      <div
        ref={ref}
        tabIndex={-1}
        aria-label="Rapor önizlemesi"
        className="lg:col-span-7 min-w-0 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs focus-visible:outline-2 focus-visible:outline-app-focus"
        data-purpose="report-preview-sheet"
      >
        {archivedReport?.lossSnapshot ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-chart-grid pb-3">
              <span className="text-xs font-semibold text-chart-foreground">{archivedReport.name}</span>
              <button
                type="button"
                onClick={onClearArchive}
                className="min-h-9 cursor-pointer rounded text-xs font-semibold text-emerald-800 underline"
              >
                Güncel önizlemeye dön
              </button>
            </div>
            <LossReportPreview snapshot={archivedReport.lossSnapshot} archived />
          </>
        ) : isLoss ? (
          <LossReportPreview snapshot={liveSnapshot} archived={false} />
        ) : (
          <p className="text-sm text-chart-label">Grafikli önizleme Kayıp Kaynakları raporu için hazır.</p>
        )}
      </div>
    );
  }
);

ReportPreviewPanel.displayName = 'ReportPreviewPanel';
