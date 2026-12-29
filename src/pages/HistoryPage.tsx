import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, Search, Trash2 } from 'lucide-react';
import { apiFetch, downloadPdfReport } from '../services/api';
import type { DetectionRecord } from '../types';
import { formatDate } from '../utils/format';
import { FadeSection } from '../components/MotionPrimitives';
import { SeverityLabel } from '../components/SeverityLabel';

export function HistoryPage() {
  const [records, setRecords] = useState<DetectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('newest');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (severity !== 'All') params.set('severity', severity);
        if (status !== 'All') params.set('status', status);
        params.set('sort', sort);
        const data = await apiFetch<{ detections: DetectionRecord[] }>(
          `/api/detection/history?${params.toString()}`,
          { signal: controller.signal },
        );
        setRecords(data.detections);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Unable to load detection history.');
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, severity, status, sort]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await apiFetch(`/api/detection/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setRecords((prev) => prev.filter((r) => r.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete detection record.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <FadeSection className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[#103A2B] tracking-tight">
            Detection History
          </h2>
          <p className="text-sm text-[#526056]">
            Search, filter, review, and manage your saved plant health assessments.
          </p>
        </div>
        <Link
          to="/app/detect"
          className="px-4 py-2 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md whitespace-nowrap self-start sm:self-auto"
        >
          Analyse New Leaf
        </Link>
      </div>

      {/* Controls */}
      <div className="bg-white border border-[#DCE2DA] rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#758078]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plant, disease, or report ID…"
            aria-label="Search detection history"
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F7F8F5] border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
          />
        </div>
        <div className="md:col-span-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by health status"
            className="w-full px-3 py-2 text-sm bg-[#F7F8F5] border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
          >
            <option value="All">All Statuses</option>
            <option value="Healthy">Healthy</option>
            <option value="Diseased">Diseased</option>
            <option value="Uncertain">Uncertain</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            aria-label="Filter by severity"
            className="w-full px-3 py-2 text-sm bg-[#F7F8F5] border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
          >
            <option value="All">All Severities</option>
            <option value="Healthy">Healthy</option>
            <option value="Mild">Mild</option>
            <option value="Moderate">Moderate</option>
            <option value="Severe">Severe</option>
            <option value="Uncertain">Uncertain</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort detection history"
            className="w-full px-3 py-2 text-sm bg-[#F7F8F5] border border-[#DCE2DA] rounded-md focus:outline-none focus:border-[#174B35]"
          >
            <option value="newest">Sort: Newest first</option>
            <option value="oldest">Sort: Oldest first</option>
            <option value="severity">Sort: Highest severity</option>
            <option value="plant">Sort: Plant name (A–Z)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-[#F1F4EE] rounded animate-pulse" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white border border-[#DCE2DA] rounded-lg p-12 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-[#202A24]">
            No detection records found
          </h3>
          <p className="text-sm text-[#526056]">
            {query || severity !== 'All' || status !== 'All'
              ? 'Try clearing your search or filters to view all saved analyses.'
              : 'Analyse a plant leaf photograph to begin building your detection history.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#DCE2DA] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F7F8F5] text-xs text-[#758078] border-b border-[#DCE2DA]">
                <tr>
                  <th className="py-3 px-5 font-medium">Specimen</th>
                  <th className="py-3 px-4 font-medium">Detected Condition</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Severity</th>
                  <th className="py-3 px-4 font-medium">Date</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EC]">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-[#F7F8F5]/70 transition-colors">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={record.image_url}
                          alt={record.plant_name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded object-cover border border-[#DCE2DA] bg-[#EAF0E8] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#202A24] truncate max-w-[160px]">
                            {record.plant_name}
                          </p>
                          <p className="text-xs font-mono text-[#758078] tabular-nums">
                            {record.analysis_code}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-[#202A24] font-medium">{record.disease_name}</p>
                      <p className="text-xs text-[#758078]">{record.disease_category}</p>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-[#526056]">
                      {record.health_status}
                    </td>
                    <td className="py-3 px-4">
                      <SeverityLabel severity={record.severity} compact />
                    </td>
                    <td className="py-3 px-4 text-xs text-[#758078] tabular-nums whitespace-nowrap">
                      {formatDate(record.created_at)}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      {confirmDeleteId === record.id ? (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            disabled={deletingId === record.id}
                            onClick={() => handleDelete(record.id)}
                            className="px-2.5 py-1 text-white bg-[#C85D50] hover:bg-[#A84338] rounded font-medium"
                          >
                            {deletingId === record.id ? 'Deleting…' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-[#526056] hover:text-[#202A24]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/app/history/${record.id}`}
                            aria-label={`View report ${record.analysis_code}`}
                            className="p-2 text-[#526056] hover:text-[#174B35] hover:bg-[#EAF0E8] rounded-md transition-colors"
                          >
                            <Eye size={16} />
                          </Link>
                          <button
                            type="button"
                            aria-label={`Download PDF ${record.analysis_code}`}
                            onClick={() =>
                              void downloadPdfReport(record.id, record.analysis_code).catch((err) =>
                                setError(
                                  err instanceof Error ? err.message : 'Unable to download PDF.',
                                ),
                              )
                            }
                            className="p-2 text-[#526056] hover:text-[#174B35] hover:bg-[#EAF0E8] rounded-md transition-colors"
                          >
                            <Download size={16} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete record ${record.analysis_code}`}
                            onClick={() => setConfirmDeleteId(record.id)}
                            className="p-2 text-[#526056] hover:text-[#A84338] hover:bg-[#FDF3F2] rounded-md transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </FadeSection>
  );
}
