import { useState } from 'react';
import { Download, Printer, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadPdfReport } from '../services/api';
import type { DetectionRecord } from '../types';
import { formatBytes, formatDateTime } from '../utils/format';
import { SeverityLabel } from './SeverityLabel';

interface ReportDocumentProps {
  detection: DetectionRecord;
  onAnalyseAnother?: () => void;
}

export function ReportDocument({ detection, onAnalyseAnother }: ReportDocumentProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      await downloadPdfReport(detection.id, detection.analysis_code);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Unable to download PDF report.');
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const sections = [
    { title: 'Observable Symptoms', items: detection.observable_symptoms },
    { title: 'Possible Causes', items: detection.possible_causes },
    { title: 'Treatment Recommendations', items: detection.treatment_recommendations },
    { title: 'Prevention Guidance', items: detection.prevention_guidance },
  ].filter((s) => s.items.length > 0);

  return (
    <div className="print-container bg-white border border-[#DCE2DA] rounded-lg overflow-hidden">
      {/* Top action & reference strip */}
      <div className="px-6 py-4 bg-[#F7F8F5] border-b border-[#DCE2DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#758078]">
          <span className="font-mono text-[#202A24] font-medium tabular-nums">
            {detection.analysis_code}
          </span>
          <span aria-hidden="true">·</span>
          <span>Saved to history</span>
          <span aria-hidden="true">·</span>
          <span>{formatDateTime(detection.created_at)}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#202A24] bg-white border border-[#DCE2DA] hover:bg-[#F1F4EE] rounded-md transition-colors whitespace-nowrap"
          >
            <Printer size={15} />
            Print Report
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap"
          >
            <Download size={15} />
            {downloading ? 'Preparing PDF…' : 'Download PDF'}
          </button>
          {onAnalyseAnother ? (
            <button
              type="button"
              onClick={onAnalyseAnother}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#174B35] bg-[#EAF0E8] hover:bg-[#DDE7DA] rounded-md transition-colors whitespace-nowrap"
            >
              <ScanLine size={15} />
              Analyse Another
            </button>
          ) : (
            <Link
              to="/app/detect"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#174B35] bg-[#EAF0E8] hover:bg-[#DDE7DA] rounded-md transition-colors whitespace-nowrap"
            >
              <ScanLine size={15} />
              Analyse Another
            </Link>
          )}
        </div>
      </div>

      {downloadError && (
        <div className="mx-6 mt-4 px-4 py-3 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md no-print">
          {downloadError}
        </div>
      )}

      {/* Primary report header */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-[#DCE2DA]">
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] w-full bg-[#F1F4EE] border border-[#DCE2DA] rounded-md overflow-hidden flex items-center justify-center">
            {!imgError ? (
              <img
                src={detection.image_url}
                alt={`Uploaded specimen: ${detection.plant_name}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <p className="text-xs text-[#758078] px-4 text-center">
                Image preview unavailable
              </p>
            )}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#758078]">
            <span className="truncate max-w-[200px]">{detection.original_filename}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatBytes(detection.file_size_bytes)}</span>
            {detection.image_width && detection.image_height && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {detection.image_width} × {detection.image_height} px
                </span>
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#758078]">
              <span>{detection.disease_category}</span>
              <span aria-hidden="true">·</span>
              <span>{detection.health_status}</span>
              {!detection.is_plant_leaf && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9F6F1D] font-medium">No leaf detected</span>
                </>
              )}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#202A24] tracking-tight">
              {detection.disease_name}
            </h2>
            <p className="text-base text-[#52785B]">
              {detection.plant_name}
              {detection.scientific_name && (
                <span className="italic text-[#758078]"> · {detection.scientific_name}</span>
              )}
            </p>
          </div>

          <p className="text-sm sm:text-[15px] leading-relaxed text-[#202A24]">
            {detection.visual_summary}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 pt-4 border-t border-[#E6EBE4]">
            <div>
              <p className="text-xs text-[#758078] mb-1">Severity Assessment</p>
              <SeverityLabel severity={detection.severity} />
            </div>
            <div>
              <p className="text-xs text-[#758078] mb-1">Evidence Level</p>
              <p className="text-sm font-medium text-[#202A24]">{detection.confidence_level}</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-[#758078] mb-1">Analysis Engine</p>
              <p className="text-sm font-medium text-[#202A24] truncate">
                {detection.engine_source}
              </p>
            </div>
          </div>

          <div className="bg-[#EAF0E8]/70 px-4 py-3 rounded-md border border-[#DCE2DA]">
            <p className="text-xs font-medium text-[#103A2B] mb-0.5">
              Qualitative Confidence Note
            </p>
            <p className="text-xs text-[#435147] leading-relaxed">{detection.confidence_note}</p>
          </div>
        </div>
      </div>

      {/* Detailed structured pathology findings */}
      <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {sections.map((section) => (
          <div key={section.title} className="space-y-3">
            <h3 className="font-display text-base font-semibold text-[#103A2B] pb-2 border-b border-[#E6EBE4]">
              {section.title}
            </h3>
            <ul className="space-y-2.5">
              {section.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#202A24] leading-relaxed">
                  <span className="text-[#52785B] font-semibold mt-[1px]" aria-hidden="true">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {detection.additional_notes && (
        <div className="px-6 sm:px-8 pb-6">
          <div className="pt-5 border-t border-[#E6EBE4]">
            <h3 className="font-display text-sm font-semibold text-[#103A2B] mb-1.5">
              Additional Notes
            </h3>
            <p className="text-sm text-[#526056] leading-relaxed">{detection.additional_notes}</p>
          </div>
        </div>
      )}

      {/* Mandatory agricultural disclaimer */}
      <div className="px-6 sm:px-8 py-4 bg-[#F7F8F5] border-t border-[#DCE2DA] text-xs text-[#758078] leading-relaxed">
        <strong className="text-[#202A24] font-medium">Preliminary Screening Notice:</strong>{' '}
        Visual AI analysis supports early field observation and does not substitute for certified
        agricultural laboratory testing, microscopy, or professional agronomic advice. Always verify
        treatment products against local regulatory labels before application.
      </div>
    </div>
  );
}
