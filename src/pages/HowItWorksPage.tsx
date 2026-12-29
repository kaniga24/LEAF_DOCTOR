import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { FadeSection } from '../components/MotionPrimitives';

const STAGES = [
  {
    index: '01',
    title: 'Upload & Binary Verification',
    detail:
      'Images uploaded through drag-and-drop, file browsing, or mobile camera capture are validated for actual JPG, PNG, or WEBP magic-byte signatures, size under 10 MB, and readable dimensions.',
  },
  {
    index: '02',
    title: 'Foliage Screening Gate',
    detail:
      'Before any disease assessment is produced, the vision model checks whether the photograph actually shows recognizable plant foliage. Non-leaf or severely blurred photographs return an explicit uncertain status.',
  },
  {
    index: '03',
    title: 'Structured Pathology Analysis',
    detail:
      'The server-side Gemini Vision engine inspects visible lesions, color patterns, powdery coatings, margin necrosis, and stippling, returning a strictly schema-validated JSON assessment.',
  },
  {
    index: '04',
    title: 'Uncertainty & Guidance Formatting',
    detail:
      'Findings are paired with qualitative evidence strength (High, Moderate, Low, or Insufficient evidence), integrated pest management recommendations, and clear scientific screening caveats.',
  },
  {
    index: '05',
    title: 'Private Persistence & PDF Export',
    detail:
      'Each completed analysis is stored inside your authenticated history alongside the original uploaded photograph so you can inspect trends over time or download a formatted PDF assessment.',
  },
];

const PHOTO_TIPS = [
  {
    title: 'Use natural, even daylight',
    body: 'Overcast skies or shaded morning light reveal subtle chlorosis and water-soaked borders far better than harsh midday sun or camera flash.',
  },
  {
    title: 'Fill the frame with one affected leaf',
    body: 'Hold the camera roughly 15–25 cm away so lesion margins, powdery spores, or pest stippling remain sharply resolved.',
  },
  {
    title: 'Minimize background clutter',
    body: 'Keep fingers, soil, and overlapping healthy stems behind the focal leaf to avoid confusing symptom localization.',
  },
  {
    title: 'Inspect undersides when helpful',
    body: 'Oomycete downy growth, whiteflies, and spider mite webbing often appear clearly on the abaxial (lower) leaf surface.',
  },
];

export function HowItWorksPage() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-18 space-y-16">
      <FadeSection className="max-w-3xl space-y-4">
        <p className="text-sm font-medium text-[#52785B]">Detection Methodology</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#103A2B] tracking-tight text-balance">
          How PlantCare AI analyses leaf photographs
        </h1>
        <p className="text-base text-[#526056] leading-relaxed">
          Every uploaded photograph moves through a transparent, server-side screening pipeline
          designed to prioritize visual accuracy, honest uncertainty reporting, and secure record
          storage.
        </p>
      </FadeSection>

      <section className="border-t border-[#DCE2DA] divide-y divide-[#DCE2DA]">
        {STAGES.map((stage) => (
          <div
            key={stage.index}
            className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
          >
            <p className="md:col-span-2 font-mono text-sm font-medium text-[#52785B] tabular-nums">
              {stage.index}.
            </p>
            <h2 className="md:col-span-4 font-display text-lg font-semibold text-[#202A24]">
              {stage.title}
            </h2>
            <p className="md:col-span-6 text-sm sm:text-[15px] text-[#526056] leading-relaxed">
              {stage.detail}
            </p>
          </div>
        ))}
      </section>

      <section className="bg-white border border-[#DCE2DA] rounded-lg p-7 sm:p-10 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-medium text-[#52785B]">Best Practices</p>
          <h2 className="font-display text-2xl font-semibold text-[#103A2B]">
            Photography guidelines for reliable screening
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {PHOTO_TIPS.map((tip) => (
            <div key={tip.title} className="space-y-2">
              <h3 className="font-display text-base font-semibold text-[#202A24]">{tip.title}</h3>
              <p className="text-sm text-[#526056] leading-relaxed">{tip.body}</p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#E6EBE4] flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#758078] max-w-xl">
            Important: Visual AI screening cannot detect soil chemistry, hidden root pathogens, or
            early latent viral infections prior to foliar symptoms.
          </p>
          <Link
            to="/app/detect"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors whitespace-nowrap"
          >
            Open Detection Workspace
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
