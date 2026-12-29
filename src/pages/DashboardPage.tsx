import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, ScanLine } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import type {
  AnalyticsOverview,
  CategoryDistributionItem,
  MonthlyTrendItem,
} from '../types';
import { SEVERITY_META, formatDate, formatMonthLabel } from '../utils/format';
import { FadeSection } from '../components/MotionPrimitives';
import { SeverityLabel } from '../components/SeverityLabel';

const CATEGORY_COLORS = ['#174B35', '#52785B', '#91A68D', '#D69B36', '#C85D50', '#6B8278'];

export function DashboardPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [categories, setCategories] = useState<CategoryDistributionItem[]>([]);
  const [trends, setTrends] = useState<MonthlyTrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<AnalyticsOverview>('/api/analytics/overview'),
      apiFetch<{ distribution: CategoryDistributionItem[] }>(
        '/api/analytics/disease-distribution',
      ),
      apiFetch<{ trends: MonthlyTrendItem[] }>('/api/analytics/monthly-trends'),
    ])
      .then(([ov, dist, tr]) => {
        if (!active) return;
        setOverview(ov);
        setCategories(dist.distribution);
        setTrends(tr.trends);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 bg-white border border-[#DCE2DA] rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white border border-[#DCE2DA] rounded-md animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-white border border-[#DCE2DA] rounded-md animate-pulse" />
          <div className="h-72 bg-white border border-[#DCE2DA] rounded-md animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="px-5 py-4 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md">
        {error || 'Unable to display overview right now.'}
      </div>
    );
  }

  const hasData = overview.total_analyses > 0;
  const trendChartData = trends.map((t) => ({
    ...t,
    label: formatMonthLabel(t.month),
  }));

  return (
    <FadeSection className="space-y-8">
      {/* Header row with prominent New Detection CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight">
            Welcome back, {user?.name.split(' ')[0]}
          </h2>
          <p className="text-sm text-[#526056]">
            Summary of all leaf health assessments recorded in your private workspace.
          </p>
        </div>
        <Link
          to="/app/detect"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <ScanLine size={16} />
          New Detection
        </Link>
      </div>

      {/* KPI Summary Strip — real DB records only */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#DCE2DA] rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-[#DCE2DA]">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#758078]">Total Analyses</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#103A2B] tabular-nums">
            {overview.total_analyses}
          </p>
        </div>
        <div className="p-5 sm:p-6 border-l lg:border-l-0 border-[#DCE2DA]">
          <p className="text-xs font-medium text-[#758078]">Healthy Leaves</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#174B35] tabular-nums">
            {overview.healthy_count}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#758078]">Disease Detections</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#A84338] tabular-nums">
            {overview.diseased_count}
          </p>
        </div>
        <div className="p-5 sm:p-6 border-l lg:border-l-0 border-[#DCE2DA]">
          <p className="text-xs font-medium text-[#758078]">Uncertain Results</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#9F6F1D] tabular-nums">
            {overview.uncertain_count}
          </p>
        </div>
      </div>

      {!hasData ? (
        <div className="bg-white border border-[#DCE2DA] rounded-lg p-10 sm:p-14 text-center space-y-4">
          <h3 className="font-display text-xl font-semibold text-[#103A2B]">
            No leaf assessments recorded yet
          </h3>
          <p className="text-sm text-[#526056] max-w-md mx-auto leading-relaxed">
            Upload your first clear leaf photograph to generate a preliminary pathology assessment.
            Your charts, trends, and severity breakdowns will populate automatically from saved
            database records.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to="/app/detect"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md"
            >
              <ScanLine size={16} />
              Analyse First Leaf
            </Link>
            <Link
              to="/diseases"
              className="px-5 py-2.5 text-sm font-medium text-[#174B35] bg-[#EAF0E8] hover:bg-[#DDE7DA] rounded-md"
            >
              Browse Disease Library
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-[#202A24]">
                  Monthly Analysis Trends
                </h3>
                <Link
                  to="/app/analytics"
                  className="text-xs font-medium text-[#174B35] hover:underline"
                >
                  Full analytics
                </Link>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendChartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE4" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#758078', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#758078', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#DCE2DA',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="healthy" name="Healthy" stackId="a" fill="#174B35" />
                    <Bar dataKey="diseased" name="Disease detected" stackId="a" fill="#C85D50" />
                    <Bar dataKey="uncertain" name="Uncertain" stackId="a" fill="#D69B36" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#202A24]">
                Severity Distribution
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={overview.severity_distribution}
                    layout="vertical"
                    margin={{ top: 4, right: 18, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE4" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fill: '#758078', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" width={72} tick={{ fill: '#202A24', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#DCE2DA',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Analyses" radius={[0, 3, 3, 0]}>
                      {overview.severity_distribution.map((entry) => {
                        const meta =
                          SEVERITY_META[entry.name as keyof typeof SEVERITY_META] ||
                          SEVERITY_META.Uncertain;
                        return <Cell key={entry.name} fill={meta.chartColor} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Category distribution & recent analyses */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#202A24]">
                Category Distribution
              </h3>
              <ul className="space-y-3">
                {categories.map((item, idx) => {
                  const pct = Math.round((item.count / overview.total_analyses) * 100);
                  return (
                    <li key={item.category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#202A24] font-medium truncate pr-2">
                          {item.category}
                        </span>
                        <span className="text-[#758078] tabular-nums shrink-0">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#EEF2EC] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="lg:col-span-8 bg-white border border-[#DCE2DA] rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-[#DCE2DA] flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-[#202A24]">
                  Recent Analyses
                </h3>
                <Link
                  to="/app/history"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#174B35] hover:underline"
                >
                  View all history
                  <ArrowRight size={13} />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F7F8F5] text-xs text-[#758078] border-b border-[#DCE2DA]">
                    <tr>
                      <th className="py-2.5 px-5 font-medium">Specimen</th>
                      <th className="py-2.5 px-4 font-medium">Assessment</th>
                      <th className="py-2.5 px-4 font-medium">Severity</th>
                      <th className="py-2.5 px-5 font-medium text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2EC]">
                    {overview.recent_analyses.map((row) => (
                      <tr key={row.id} className="hover:bg-[#F7F8F5]/70 transition-colors">
                        <td className="py-3 px-5">
                          <Link
                            to={`/app/history/${row.id}`}
                            className="flex items-center gap-3 group"
                          >
                            <img
                              src={row.image_url}
                              alt={row.plant_name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded object-cover border border-[#DCE2DA] shrink-0 bg-[#EAF0E8]"
                            />
                            <div className="min-w-0">
                              <p className="font-medium text-[#202A24] group-hover:text-[#174B35] truncate max-w-[160px]">
                                {row.plant_name}
                              </p>
                              <p className="text-xs font-mono text-[#758078] tabular-nums">
                                {row.analysis_code}
                              </p>
                            </div>
                          </Link>
                        </td>
                        <td className="py-3 px-4 text-[#202A24]">{row.disease_name}</td>
                        <td className="py-3 px-4">
                          <SeverityLabel severity={row.severity} compact />
                        </td>
                        <td className="py-3 px-5 text-right text-xs text-[#758078] tabular-nums whitespace-nowrap">
                          {formatDate(row.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </FadeSection>
  );
}
