import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { DetectionRecord } from '../types';
import { FadeSection } from '../components/MotionPrimitives';
import { ReportDocument } from '../components/ReportDocument';

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [detection, setDetection] = useState<DetectionRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    apiFetch<{ detection: DetectionRecord }>(`/api/detection/${encodeURIComponent(id)}`)
      .then((data) => {
        if (active) setDetection(data.detection);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load report.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="h-96 bg-white border border-[#DCE2DA] rounded-lg animate-pulse" />;
  }

  if (error || !detection) {
    return (
      <div className="bg-white border border-[#DCE2DA] rounded-lg p-12 text-center space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#202A24]">Report not found</h2>
        <p className="text-sm text-[#526056]">
          {error || 'This detection record does not exist or belongs to another account.'}
        </p>
        <Link
          to="/app/history"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#174B35] rounded-md"
        >
          <ArrowLeft size={15} />
          Back to History
        </Link>
      </div>
    );
  }

  return (
    <FadeSection className="space-y-5">
      <div className="no-print">
        <Link
          to="/app/history"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#526056] hover:text-[#103A2B]"
        >
          <ArrowLeft size={15} />
          Back to Detection History
        </Link>
      </div>
      <ReportDocument detection={detection} />
    </FadeSection>
  );
}
