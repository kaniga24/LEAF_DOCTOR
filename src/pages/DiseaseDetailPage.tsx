import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ScanLine } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { DiseaseEntry } from '../types';
import { LeafSpecimenVisual } from '../components/LeafSpecimenVisual';
import { FadeSection } from '../components/MotionPrimitives';
import { SeverityLabel } from '../components/SeverityLabel';

export function DiseaseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [disease, setDisease] = useState<DiseaseEntry | null>(null);
  const [related, setRelated] = useState<DiseaseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError(null);
    apiFetch<{ disease: DiseaseEntry; related: DiseaseEntry[] }>(
      `/api/diseases/${encodeURIComponent(slug)}`,
    )
      .then((data) => {
        if (active) {
          setDisease(data.disease);
          setRelated(data.related);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load disease dossier.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 space-y-6">
        <div className="h-4 w-40 bg-[#EAF0E8] rounded animate-pulse" />
        <div className="h-72 bg-white border border-[#DCE2DA] rounded-lg animate-pulse" />
      </div>
    );
  }

  if (error || !disease) {
    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold text-[#202A24]">
          Reference entry not found
        </h1>
        <p className="text-sm text-[#526056]">
          {error || 'The requested disease dossier could not be located.'}
        </p>
        <Link
          to="/diseases"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] rounded-md"
        >
          <ArrowLeft size={15} />
          Back to Disease Library
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 lg:py-14 space-y-12">
      <div>
        <Link
          to="/diseases"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#526056] hover:text-[#103A2B] transition-colors"
        >
          <ArrowLeft size={15} />
          Back to Disease Library
        </Link>
      </div>

      <FadeSection className="bg-white border border-[#DCE2DA] rounded-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 lg:p-10 border-b border-[#DCE2DA] items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs text-[#758078]">
              {disease.category} · Reference Dossier
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#103A2B] tracking-tight">
              {disease.name}
            </h1>
            <p className="text-base italic text-[#52785B]">{disease.scientific_name}</p>
            <p className="text-[15px] text-[#202A24] leading-relaxed">{disease.summary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E6EBE4]">
              <div>
                <p className="text-xs text-[#758078] mb-1">Typical Severity</p>
                <SeverityLabel severity={disease.severity_typical} />
              </div>
              <div>
                <p className="text-xs text-[#758078] mb-1">Commonly Affected Plants</p>
                <p className="text-sm font-medium text-[#202A24]">
                  {disease.affected_plants.join(', ')}
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/app/detect"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors"
              >
                <ScanLine size={15} />
                Analyse a Suspected Leaf
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-md overflow-hidden border border-[#DCE2DA] bg-[#EAF0E8]">
              <LeafSpecimenVisual
                imageUrl={disease.image_url}
                alt={`${disease.name} scientific specimen`}
                category={disease.category}
              />
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#103A2B] pb-2 border-b border-[#E6EBE4]">
              Characteristic Symptoms
            </h2>
            <ul className="space-y-2.5 text-sm text-[#202A24] leading-relaxed">
              {disease.symptoms.map((s, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#52785B] font-semibold" aria-hidden="true">
                    —
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#103A2B] pb-2 border-b border-[#E6EBE4]">
              Primary Causes
            </h2>
            <ul className="space-y-2.5 text-sm text-[#202A24] leading-relaxed">
              {disease.causes.map((c, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#52785B] font-semibold" aria-hidden="true">
                    —
                  </span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#103A2B] pb-2 border-b border-[#E6EBE4]">
              Treatment &amp; Management Options
            </h2>
            <ul className="space-y-2.5 text-sm text-[#202A24] leading-relaxed">
              {disease.treatment_options.map((t, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#52785B] font-semibold" aria-hidden="true">
                    —
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#103A2B] pb-2 border-b border-[#E6EBE4]">
              Preventive Practices
            </h2>
            <ul className="space-y-2.5 text-sm text-[#202A24] leading-relaxed">
              {disease.prevention.map((p, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-[#52785B] font-semibold" aria-hidden="true">
                    —
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="px-6 sm:px-8 lg:px-10 pb-8 lg:pb-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#F7F8F5] border border-[#DCE2DA] rounded-md p-5 space-y-1.5">
            <h3 className="font-display text-sm font-semibold text-[#103A2B]">
              Favorable Environmental Conditions
            </h3>
            <p className="text-sm text-[#526056] leading-relaxed">
              {disease.environmental_conditions}
            </p>
          </div>
          <div className="bg-[#EAF0E8]/65 border border-[#DCE2DA] rounded-md p-5 space-y-1.5">
            <h3 className="font-display text-sm font-semibold text-[#103A2B]">
              Additional Educational Notes
            </h3>
            <p className="text-sm text-[#3E4C42] leading-relaxed">{disease.educational_notes}</p>
          </div>
        </div>
      </FadeSection>

      {related.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#103A2B]">
            Related in {disease.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/diseases/${item.slug}`}
                className="group bg-white border border-[#DCE2DA] rounded-md overflow-hidden hover:border-[#91A68D] transition-colors"
              >
                <div className="aspect-[4/3] bg-[#EAF0E8] overflow-hidden">
                  <LeafSpecimenVisual
                    imageUrl={item.image_url}
                    alt={`${item.name} reference`}
                    category={item.category}
                  />
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-display text-base font-semibold text-[#202A24] group-hover:text-[#174B35]">
                    {item.name}
                  </h3>
                  <p className="text-xs italic text-[#758078]">{item.scientific_name}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
