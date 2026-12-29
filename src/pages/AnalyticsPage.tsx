import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ScanLine } from 'lucide-react';
import { apiFetch } from '../services/api';
import type {
  AnalyticsOverview,
  CategoryDistributionItem,
  MonthlyTrendItem,
} from '../types';
import { SEVERITY_META, formatDate, formatMonthLabel } from '../utils/format';
import { FadeSection } from '../components/MotionPrimitives';
import { SeverityLabel } from '../components/SeverityLabel';

const RANGE_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
  { value: '12m', label: '12 Months' },
];

const PIE_COLORS = ['#174B35', '#52785B', '#91A68D', '#D69B36', '#C85D50', '#6B8278'];

export function AnalyticsPage() {
  const [range, setRange] = useState('all');
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [categories, setCategories] = useState<CategoryDistributionItem[]>([]);
  const [trends, setTrends] = useState<MonthlyTrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const qs = range === 'all' ? '' : `?range=${encodeURIComponent(range)}`;
    Promise.all([
      apiFetch<AnalyticsOverview>(`/api/analytics/overview${qs}`),
      apiFetch<{ distribution: CategoryDistributionItem[] }>(
        `/api/analytics/disease-distribution${qs}`,
      ),
      apiFetch<{ trends: MonthlyTrendItem[] }>(`/api/analytics/monthly-trends${qs}`),
    ])
      .then(([ov, dist, tr]) => {
        if (!active) return;
        setOverview(ov);
        setCategories(dist.distribution);
        setTrends(tr.trends);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  const healthBreakdown = overview
    ? [
        { name: 'Healthy', value: overview.healthy_count, color: '#174B35' },
        { name: 'Disease detected', value: overview.diseased_count, color: '#C85D50' },
        { name: 'Uncertain', value: overview.uncertain_count, color: '#D69B36' },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <FadeSection className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[#103A2B] tracking-tight">
            Crop Health Analytics
          </h2>
          <p className="text-sm text-[#526056]">
            Metrics and distributions computed strictly from your stored database analyses.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-[#EAEFE7] rounded-md self-start sm:self-auto flex-wrap">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                range === opt.value
                  ? 'bg-white text-[#103A2B] shadow-xs'
                  : 'text-[#526056] hover:text-[#103A2B]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-72 bg-white border border-[#DCE2DA] rounded-lg animate-pulse" />
          ))}
        </div>
      ) : !overview || overview.total_analyses === 0 ? (
        <div className="bg-white border border-[#DCE2DA] rounded-lg p-12 text-center space-y-4">
          <h3 className="font-display text-lg font-semibold text-[#202A24]">
            No records in this timeframe
          </h3>
          <p className="text-sm text-[#526056] max-w-md mx-auto">
            Analytics charts appear once you have completed leaf analyses within the selected date
            filter.
          </p>
          <Link
            to="/app/detect"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md"
          >
            <ScanLine size={16} />
            Run New Detection
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#DCE2DA] rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-[#DCE2DA]">
            <div className="p-5">
              <p className="text-xs text-[#758078]">Total Detections</p>
              <p className="mt-1.5 font-display text-3xl font-semibold text-[#103A2B] tabular-nums">
                {overview.total_analyses}
              </p>
            </div>
            <div className="p-5 border-l lg:border-l-0 border-[#DCE2DA]">
              <p className="text-xs text-[#758078]">Healthy Plants</p>
              <p className="mt-1.5 font-display text-3xl font-semibold text-[#174B35] tabular-nums">
                {overview.healthy_count}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-[#758078]">Diseased Plants</p>
              <p className="mt-1.5 font-display text-3xl font-semibold text-[#A84338] tabular-nums">
                {overview.diseased_count}
              </p>
            </div>
            <div className="p-5 border-l lg:border-l-0 border-[#DCE2DA]">
              <p className="text-xs text-[#758078]">Uncertain</p>
              <p className="mt-1.5 font-display text-3xl font-semibold text-[#9F6F1D] tabular-nums">
                {overview.uncertain_count}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly trends line chart */}
            <div className="bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#202A24]">
                Monthly Detection Trend
              </h3>
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={trends.map((t) => ({ ...t, label: formatMonthLabel(t.month) }))}
                    margin={{ top: 8, right: 16, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE4" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#758078', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#758078', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE2DA', borderRadius: '6px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="total" name="Total" stroke="#103A2B" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="diseased" name="Diseased" stroke="#C85D50" strokeWidth={1.75} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="healthy" name="Healthy" stroke="#52785B" strokeWidth={1.75} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Healthy vs Diseased breakdown */}
            <div className="bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#202A24]">
                Healthy vs. Diseased Breakdown
              </h3>
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={healthBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={58}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {healthBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE2DA', borderRadius: '6px', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category distribution */}
            <div className="bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#202A24]">
                Disease Category Distribution
              </h3>
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categories}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE4" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fill: '#758078', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      dataKey="category"
                      type="category"
                      width={130}
                      tick={{ fill: '#202A24', fontSize: 11.5 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE2DA', borderRadius: '6px', fontSize: '12px' }}
                    />
                    <Bar dataKey="count" name="Records" radius={[0, 3, 3, 0]}>
                      {categories.map((entry, idx) => (
                        <Cell key={entry.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Severity distribution */}
            <div className="bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#202A24]">
                Severity Distribution
              </h3>
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={overview.severity_distribution}
                    margin={{ top: 8, right: 16, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6EBE4" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#202A24', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#758078', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DCE2DA', borderRadius: '6px', fontSize: '12px' }}
                    />
                    <Bar dataKey="count" name="Analyses" radius={[3, 3, 0, 0]}>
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Frequently identified diseases */}
            <div className="bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#202A24]">
                Frequently Identified Diseases
              </h3>
              {overview.top_diseases.length === 0 ? (
                <p className="text-sm text-[#758078]">
                  No diseased specimens have been identified in this timeframe.
                </p>
              ) : (
                <ul className="divide-y divide-[#EEF2EC]">
                  {overview.top_diseases.map((item) => (
                    <li
                      key={`${item.name}-${item.category}`}
                      className="py-3 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#202A24] truncate">{item.name}</p>
                        <p className="text-xs text-[#758078]">{item.category}</p>
                      </div>
                      <span className="font-mono text-sm font-medium text-[#103A2B] tabular-nums shrink-0">
                        {item.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recent Activity */}
            <div className="bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-[#202A24]">
                Recent Activity
              </h3>
              <ul className="divide-y divide-[#EEF2EC]">
                {overview.recent_analyses.map((row) => (
                  <li key={row.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/app/history/${row.id}`}
                        className="text-sm font-medium text-[#202A24] hover:text-[#174B35] truncate block"
                      >
                        {row.plant_name} — {row.disease_name}
                      </Link>
                      <p className="text-xs text-[#758078] tabular-nums">
                        {row.analysis_code} · {formatDate(row.created_at)}
                      </p>
                    </div>
                    <SeverityLabel severity={row.severity} compact />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </FadeSection>
  );
}
