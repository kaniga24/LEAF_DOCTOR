import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileText } from 'lucide-react';
import { apiFetch, downloadPdfReport } from '../services/api';
import type { DetectionRecord } from '../types';
import { formatDateTime } from '../utils/format';
import { FadeSection } from '../components/MotionPrimitives';
import { SeverityLabel } from '../components/SeverityLabel';

export function ReportsPage() {
  const [records, setRecords] = useState<DetectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ detections: DetectionRecord[] }>('/api/detection/history?sort=newest')
      .then((data) => {
        if (active) setRecords(data.detections);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDownload = async (record: DetectionRecord) => {
    setDownloadingId(record.id);
    setError(null);
    try {
      await downloadPdfReport(record.id, record.analysis_code);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to download PDF report.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <FadeSection className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-semibold text-[#103A2B] tracking-tight">
          Assessment Reports
        </h2>
        <p className="text-sm text-[#526056]">
          Download formatted PDF documents embedding your leaf photograph, findings, and screening
          disclaimer.
        </p>
      </div>

      {error && (
        <div className="px-4 py-3 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 bg-white border border-[#DCE2DA] rounded-lg animate-pulse" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white border border-[#DCE2DA] rounded-lg p-12 text-center space-y-3">
          <FileText size={28} className="mx-auto text-[#91A68D]" />
          <h3 className="font-display text-lg font-semibold text-[#202A24]">
            No reports available yet
          </h3>
          <p className="text-sm text-[#526056]">
            Completed leaf analyses automatically generate downloadable PDF reports here.
          </p>
          <Link
            to="/app/detect"
            className="inline-block mt-2 px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md"
          >
            Analyse a Leaf
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#DCE2DA] rounded-lg divide-y divide-[#EEF2EC]">
          {records.map((record) => (
            <div
              key={record.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F8F5]/60 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={record.image_url}
                  alt={record.plant_name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-12 rounded object-cover border border-[#DCE2DA] bg-[#EAF0E8] shrink-0"
                />
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#758078]">
                    <span className="font-mono text-[#202A24] tabular-nums">
                      {record.analysis_code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateTime(record.created_at)}</span>
                  </div>
                  <p className="text-sm sm:text-base font-medium text-[#202A24] truncate">
                    {record.disease_name} ({record.plant_name})
                  </p>
                  <SeverityLabel severity={record.severity} compact />
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  to={`/app/history/${record.id}`}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium text-[#202A24] bg-white border border-[#DCE2DA] hover:bg-[#F1F4EE] rounded-md whitespace-nowrap"
                >
                  Open Report
                </Link>
                <button
                  type="button"
                  disabled={downloadingId === record.id}
                  onClick={() => handleDownload(record)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] disabled:opacity-60 rounded-md whitespace-nowrap"
                >
                  <Download size={14} />
                  {downloadingId === record.id ? 'Generating…' : 'Download PDF'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </FadeSection>
  );
}
