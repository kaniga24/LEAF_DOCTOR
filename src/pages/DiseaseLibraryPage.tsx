import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { DiseaseEntry } from '../types';
import { DISEASE_CATEGORIES } from '../utils/format';
import { LeafSpecimenVisual } from '../components/LeafSpecimenVisual';
import { FadeSection } from '../components/MotionPrimitives';
import { SeverityLabel } from '../components/SeverityLabel';

export function DiseaseLibraryPage() {
  const [diseases, setDiseases] = useState<DiseaseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (category !== 'All') params.set('category', category);
        if (query.trim()) params.set('q', query.trim());
        const data = await apiFetch<{ diseases: DiseaseEntry[] }>(
          `/api/diseases?${params.toString()}`,
          { signal: controller.signal },
        );
        setDiseases(data.diseases);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Unable to load disease library.');
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, query]);

  const filterTabs = ['All', ...DISEASE_CATEGORIES];

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-10">
      <FadeSection className="space-y-3 max-w-3xl">
        <p className="text-sm font-medium text-[#52785B]">Scientific Reference</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#103A2B] tracking-tight">
          Plant Disease Library
        </h1>
        <p className="text-base text-[#526056] leading-relaxed">
          Verified educational dossiers covering fungal, bacterial, and viral pathogens alongside
          pest injury, nutrient deficiencies, and environmental stress conditions.
        </p>
      </FadeSection>

      {/* Search & Category Filter Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#758078]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by disease, pathogen, or crop…"
              aria-label="Search disease library"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DCE2DA] rounded-md text-[#202A24] placeholder:text-[#758078] focus:outline-none focus:border-[#174B35]"
            />
          </div>
          <p className="text-xs text-[#758078] tabular-nums">
            {loading ? 'Loading reference entries…' : `${diseases.length} entries`}
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5 border-b border-[#DCE2DA] pb-3"
          role="tablist"
          aria-label="Filter diseases by category"
        >
          {filterTabs.map((tab) => {
            const active = category === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#174B35] text-white'
                    : 'bg-transparent text-[#526056] hover:bg-[#EAF0E8] hover:text-[#103A2B]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="px-5 py-4 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white border border-[#DCE2DA] rounded-md overflow-hidden">
              <div className="aspect-[4/3] bg-[#EAF0E8] animate-pulse" />
              <div className="p-5 space-y-2.5">
                <div className="h-3 w-28 bg-[#EAF0E8] rounded animate-pulse" />
                <div className="h-5 w-2/3 bg-[#EAF0E8] rounded animate-pulse" />
                <div className="h-10 w-full bg-[#F1F4EE] rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : diseases.length === 0 ? (
        <div className="bg-white border border-[#DCE2DA] rounded-lg p-12 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#202A24]">
            No matching reference entries
          </h2>
          <p className="text-sm text-[#526056]">
            Try broadening your search keyword or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="mt-2 px-4 py-2 text-sm font-medium text-[#174B35] bg-[#EAF0E8] hover:bg-[#DDE7DA] rounded-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {diseases.map((disease) => (
            <Link
              key={disease.id}
              to={`/diseases/${disease.slug}`}
              className="group bg-white border border-[#DCE2DA] rounded-md overflow-hidden flex flex-col hover:border-[#91A68D] transition-colors"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EAF0E8]">
                <LeafSpecimenVisual
                  imageUrl={disease.image_url}
                  alt={`${disease.name} botanical specimen`}
                  category={disease.category}
                  className="w-full h-full transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs text-[#758078]">
                    {disease.category}
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    {disease.affected_plants.slice(0, 3).join(', ')}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-[#202A24] group-hover:text-[#174B35] transition-colors">
                    {disease.name}
                  </h2>
                  <p className="text-xs italic text-[#758078]">{disease.scientific_name}</p>
                  <p className="text-sm text-[#526056] leading-relaxed line-clamp-2 pt-0.5">
                    {disease.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EEF2EC] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#758078]">
                    Typical severity: <SeverityLabel severity={disease.severity_typical} compact />
                  </span>
                  <span className="font-medium text-[#174B35]">View dossier</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
