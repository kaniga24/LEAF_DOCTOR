import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { DiseaseEntry } from '../types';
import { LeafSpecimenVisual } from '../components/LeafSpecimenVisual';
import { FadeSection, SubtleReveal } from '../components/MotionPrimitives';
import { SeverityLabel } from '../components/SeverityLabel';

const HERO_IMAGE = '/src/assets/images/hero_botanical_leaf_1798032020061.jpg';
const GREENHOUSE_IMAGE = '/src/assets/images/field_agronomy_lab_1798032021725.jpg';

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Capture a Clear Leaf Photograph',
    description:
      'Upload a JPG, PNG, or WEBP photograph from your desktop or mobile camera in natural, diffused lighting.',
  },
  {
    number: '02',
    title: 'Validate Image & Foliage Presence',
    description:
      'Every upload undergoes format signature verification, dimension checks, and screening to confirm recognizable plant foliage.',
  },
  {
    number: '03',
    title: 'Structured Visual Symptom Analysis',
    description:
      'Server-side vision analysis examines lesion patterns, chlorosis distribution, powdery coatings, and necrotic margins.',
  },
  {
    number: '04',
    title: 'Actionable Report & Historical Tracking',
    description:
      'Review preliminary findings, qualitative evidence strength, IPM guidance, and download a formatted PDF report.',
  },
];

const PLANT_CATEGORIES = [
  {
    title: 'Solanaceae Crops',
    crops: 'Tomato, potato, pepper, eggplant',
    focus: 'Early & late blight, bacterial spot, viral leaf curl, nutrient chlorosis',
  },
  {
    title: 'Cucurbits & Vines',
    crops: 'Cucumber, squash, pumpkin, grape',
    focus: 'Powdery mildew, mosaic viruses, spider mite stippling, canopy stress',
  },
  {
    title: 'Leafy Greens & Brassicas',
    crops: 'Spinach, lettuce, cabbage, kale, broccoli',
    focus: 'Black rot vascular lesions, leaf miner trails, marginal tip burn',
  },
  {
    title: 'Field Grains & Legumes',
    crops: 'Maize, wheat, soybean, common bean',
    focus: 'Mobile nutrient deficiencies, foliar rusts, water stress indicators',
  },
  {
    title: 'Orchard & Berry Foliage',
    crops: 'Apple, citrus, strawberry, blueberry',
    focus: 'Interveinal iron chlorosis, surface mites, heat scorch, scab lesions',
  },
  {
    title: 'Greenhouse Ornamentals',
    crops: 'Rose, indoor foliage, nursery seedlings',
    focus: 'Humidity-driven mildews, transplant shock, abiotic salt injury',
  },
];

const FIELD_GUIDES = [
  {
    category: 'Field Photography',
    title: 'Capturing diagnostic leaf images in variable light',
    summary:
      'Overcast daylight reduces glare across waxy cuticles and preserves true chlorosis coloration without harsh shadow clipping.',
    to: '/how-it-works',
  },
  {
    category: 'Differential Scouting',
    title: 'Distinguishing nutrient deficiency from infectious blight',
    summary:
      'Mobile deficiencies such as nitrogen appear evenly across older lower leaves, whereas pathogens start as localized irregular lesions.',
    to: '/diseases/nitrogen-deficiency',
  },
  {
    category: 'Integrated Management',
    title: 'Reducing fungal spread through canopy airflow and sanitation',
    summary:
      'Drip irrigation, lower-leaf pruning, and crop rotation disrupt wet spore germination cycles before protective sprays are required.',
    to: '/diseases/late-blight',
  },
];

export function LandingPage() {
  const [featuredDiseases, setFeaturedDiseases] = useState<DiseaseEntry[]>([]);
  const [loadingDiseases, setLoadingDiseases] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ diseases: DiseaseEntry[] }>('/api/diseases?featured=true')
      .then((data) => {
        if (active) setFeaturedDiseases(data.diseases);
      })
      .catch(() => {
        if (active) setFeaturedDiseases([]);
      })
      .finally(() => {
        if (active) setLoadingDiseases(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const spotlight = featuredDiseases[0] || null;

  return (
    <div className="bg-[#F7F8F5]">
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <FadeSection className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-medium text-[#52785B]">
              Agricultural Health &amp; Leaf Pathology Platform
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.1vw,3.6rem)] leading-[1.08] tracking-tight font-semibold text-[#103A2B] text-balance">
              Healthy Plants. Smarter Detection. Better Harvests.
            </h1>
            <p className="text-base sm:text-lg text-[#526056] leading-relaxed max-w-xl">
              Identify potential plant diseases through intelligent image analysis. Understand
              symptoms, assess plant health and discover practical treatment guidance.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/app/detect"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                Analyse a Leaf
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/diseases"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-[#174B35] bg-white border border-[#DCE2DA] hover:bg-[#EAF0E8] rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                Explore Disease Library
              </Link>
            </div>
            <p className="text-xs text-[#758078] pt-2">
              Supports JPG, JPEG, PNG, and WEBP · Up to 10 MB per photograph · Preliminary field
              screening
            </p>
          </FadeSection>

          <FadeSection delay={0.08} className="lg:col-span-6">
            <div className="h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] rounded-lg overflow-hidden border border-[#DCE2DA] bg-[#EAF0E8]">
              <img
                src={HERO_IMAGE}
                alt="Healthy tomato crop foliage in natural morning greenhouse light"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </FadeSection>
        </div>
      </section>

      {/* 2. Platform Introduction */}
      <section className="bg-white border-y border-[#DCE2DA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <SubtleReveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#DCE2DA] bg-[#EAF0E8]">
                <img
                  src={GREENHOUSE_IMAGE}
                  alt="Modern agricultural research greenhouse with organized crop rows"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-5 space-y-5">
              <p className="text-sm font-medium text-[#52785B]">Platform Purpose</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight text-balance">
                Calm, evidence-first plant screening built for real field workflows
              </h2>
              <p className="text-[15px] text-[#526056] leading-relaxed">
                PlantCare AI pairs server-side multimodal leaf analysis with a curated botanical
                reference library and persistent crop health logs. Instead of showing guesswork as
                certainty, every report highlights observable visual symptoms, notes qualitative
                evidence strength, and clearly flags unclear or non-leaf photographs.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#174B35] hover:text-[#103A2B] border-b border-[#91A68D] hover:border-[#174B35] pb-0.5 transition-colors"
                >
                  Read our scientific approach
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </SubtleReveal>
        </div>
      </section>

      {/* 3. How Detection Works */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <SubtleReveal>
          <div className="max-w-2xl mb-12 space-y-3">
            <p className="text-sm font-medium text-[#52785B]">Detection Workflow</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight text-balance">
              From leaf photograph to structured pathology report
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-[#DCE2DA] pt-8">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.number} className="space-y-3">
                <p className="font-mono text-sm font-medium text-[#52785B] tabular-nums">
                  {step.number}.
                </p>
                <h3 className="font-display text-lg font-semibold text-[#202A24] leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </SubtleReveal>
      </section>

      {/* 4. Supported Plant Categories */}
      <section className="bg-white border-y border-[#DCE2DA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <SubtleReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div className="max-w-xl space-y-2.5">
                <p className="text-sm font-medium text-[#52785B]">Botanical Coverage</p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight text-balance">
                  Supported plant categories and common stress indicators
                </h2>
              </div>
              <Link
                to="/diseases"
                className="text-sm font-medium text-[#174B35] hover:text-[#103A2B] border-b border-[#91A68D] hover:border-[#174B35] pb-0.5 self-start md:self-auto whitespace-nowrap"
              >
                Browse all reference entries
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#DCE2DA]">
              {PLANT_CATEGORIES.map((cat) => (
                <div
                  key={cat.title}
                  className="p-6 sm:p-7 border-r border-b border-[#DCE2DA] space-y-2 bg-white"
                >
                  <h3 className="font-display text-base font-semibold text-[#202A24]">
                    {cat.title}
                  </h3>
                  <p className="text-xs font-medium text-[#52785B]">{cat.crops}</p>
                  <p className="text-sm text-[#526056] leading-relaxed pt-1">{cat.focus}</p>
                </div>
              ))}
            </div>
          </SubtleReveal>
        </div>
      </section>

      {/* 5. Common Plant Diseases */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <SubtleReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-xl space-y-2.5">
              <p className="text-sm font-medium text-[#52785B]">Reference Specimens</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight text-balance">
                Common plant diseases and physiological conditions
              </h2>
            </div>
            <Link
              to="/diseases"
              className="text-sm font-medium text-[#174B35] hover:text-[#103A2B] border-b border-[#91A68D] hover:border-[#174B35] pb-0.5 self-start md:self-auto whitespace-nowrap"
            >
              Open Disease Library
            </Link>
          </div>

          {loadingDiseases ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="bg-white border border-[#DCE2DA] rounded-md overflow-hidden">
                  <div className="aspect-[4/3] bg-[#EAF0E8] animate-pulse" />
                  <div className="p-5 space-y-2.5">
                    <div className="h-3 w-24 bg-[#EAF0E8] rounded animate-pulse" />
                    <div className="h-5 w-3/4 bg-[#EAF0E8] rounded animate-pulse" />
                    <div className="h-4 w-full bg-[#F1F4EE] rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredDiseases.map((disease) => (
                <Link
                  key={disease.id}
                  to={`/diseases/${disease.slug}`}
                  className="group bg-white border border-[#DCE2DA] rounded-md overflow-hidden flex flex-col hover:border-[#91A68D] transition-colors"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EAF0E8]">
                    <LeafSpecimenVisual
                      imageUrl={disease.image_url}
                      alt={`${disease.name} leaf specimen`}
                      category={disease.category}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs text-[#758078]">
                        {disease.category} · {disease.affected_plants.slice(0, 2).join(', ')}
                      </p>
                      <h3 className="font-display text-base font-semibold text-[#202A24] group-hover:text-[#174B35] transition-colors">
                        {disease.name}
                      </h3>
                      <p className="text-xs italic text-[#758078]">{disease.scientific_name}</p>
                    </div>
                    <div className="pt-3 border-t border-[#EEF2EC] flex items-center justify-between">
                      <SeverityLabel severity={disease.severity_typical} compact />
                      <span className="text-xs font-medium text-[#174B35]">Read dossier</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SubtleReveal>
      </section>

      {/* 6. Featured Disease Spotlight */}
      {spotlight && (
        <section className="bg-[#EAF0E8]/65 border-y border-[#DCE2DA]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
            <SubtleReveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <p className="text-sm font-medium text-[#52785B]">Featured Pathology Entry</p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight">
                  {spotlight.name}{' '}
                  <span className="block text-lg font-normal italic text-[#52785B] mt-1">
                    {spotlight.scientific_name}
                  </span>
                </h2>
                <p className="text-[15px] text-[#3E4C42] leading-relaxed">{spotlight.summary}</p>
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-semibold text-[#103A2B]">Key Observable Symptoms</p>
                  <ul className="space-y-1.5 text-sm text-[#3E4C42]">
                    {spotlight.symptoms.slice(0, 3).map((sym, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="text-[#52785B]" aria-hidden="true">
                          —
                        </span>
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2">
                  <Link
                    to={`/diseases/${spotlight.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors"
                  >
                    View Complete Dossier
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#C8D4C6] bg-white">
                  <LeafSpecimenVisual
                    imageUrl={spotlight.image_url}
                    alt={`${spotlight.name} macro leaf photograph`}
                    category={spotlight.category}
                  />
                </div>
              </div>
            </SubtleReveal>
          </div>
        </section>
      )}

      {/* 7. Why PlantCare AI */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <SubtleReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-sm font-medium text-[#52785B]">Design Principles</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight text-balance">
                Why PlantCare AI stays transparent about uncertainty
              </h2>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 border-t lg:border-t-0 border-[#DCE2DA] pt-8 lg:pt-0">
              <div className="space-y-2 border-b border-[#DCE2DA] pb-6">
                <h3 className="font-display text-base font-semibold text-[#202A24]">
                  No fabricated confidence scores
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">
                  Visual assessments distinguish qualitative evidence strength from calibrated
                  laboratory probability so growers make cautious, well-informed field decisions.
                </p>
              </div>
              <div className="space-y-2 border-b border-[#DCE2DA] pb-6">
                <h3 className="font-display text-base font-semibold text-[#202A24]">
                  Non-leaf &amp; poor-light screening
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">
                  Uploaded photographs are checked for recognizable plant foliage before assigning
                  any condition, returning uncertain results when evidence is insufficient.
                </p>
              </div>
              <div className="space-y-2 border-b border-[#DCE2DA] pb-6">
                <h3 className="font-display text-base font-semibold text-[#202A24]">
                  Private user-scoped records
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">
                  Every saved leaf specimen, image file, report, and seasonal trend chart is tied
                  strictly to your authenticated account.
                </p>
              </div>
              <div className="space-y-2 border-b border-[#DCE2DA] pb-6">
                <h3 className="font-display text-base font-semibold text-[#202A24]">
                  Exportable agronomic reports
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">
                  Download formatted PDF assessment documents containing the uploaded leaf image,
                  symptoms, causes, IPM guidance, and disclaimers for field advisors.
                </p>
              </div>
            </div>
          </div>
        </SubtleReveal>
      </section>

      {/* 8. Educational Agricultural Content */}
      <section className="bg-white border-t border-[#DCE2DA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
          <SubtleReveal>
            <div className="max-w-xl mb-10 space-y-2">
              <p className="text-sm font-medium text-[#52785B]">Agricultural Notes</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight">
                Practical guides for accurate field observation
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#DCE2DA] pt-8">
              {FIELD_GUIDES.map((guide) => (
                <Link
                  key={guide.title}
                  to={guide.to}
                  className="group flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <p className="text-xs font-medium text-[#758078]">{guide.category}</p>
                    <h3 className="font-display text-lg font-semibold text-[#202A24] group-hover:text-[#174B35] transition-colors leading-snug">
                      {guide.title}
                    </h3>
                    <p className="text-sm text-[#526056] leading-relaxed">{guide.summary}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#174B35]">
                    Read guide
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </SubtleReveal>
        </div>
      </section>

      {/* 9. Final Call to Action */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div className="bg-[#174B35] text-white rounded-lg p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
              Begin documenting crop health with structured leaf assessments
            </h2>
            <p className="text-sm sm:text-base text-[#D3E2D5] leading-relaxed">
              Create your private workspace to run leaf analyses, compare historical trends across
              seasons, and generate printable PDF assessment reports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3 text-sm font-medium text-[#103A2B] bg-white hover:bg-[#EAF0E8] rounded-md transition-colors whitespace-nowrap"
            >
              Get Started
            </Link>
            <Link
              to="/diseases"
              className="px-6 py-3 text-sm font-medium text-white border border-[#5B876C] hover:bg-[#103A2B] rounded-md transition-colors whitespace-nowrap"
            >
              Explore Disease Library
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
