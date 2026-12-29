import { Link } from 'react-router-dom';
import { FadeSection } from '../components/MotionPrimitives';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-18 space-y-14">
      <FadeSection className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-sm font-medium text-[#52785B]">About PlantCare AI</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#103A2B] tracking-tight text-balance">
            Practical botanical intelligence grounded in scientific honesty
          </h1>
          <p className="text-[15px] text-[#526056] leading-relaxed">
            PlantCare AI was created to give growers, greenhouse managers, extension educators, and
            researchers a focused workspace for screening leaf symptoms, documenting field
            observations, and consulting structured plant pathology references.
          </p>
          <p className="text-[15px] text-[#526056] leading-relaxed">
            Agricultural tools earn trust by being direct about what image analysis can and cannot
            confirm. Instead of displaying fabricated accuracy percentages or hiding model errors,
            PlantCare AI communicates qualitative evidence levels and recommends laboratory
            verification whenever severe or ambiguous crop conditions appear.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/10] rounded-lg overflow-hidden border border-[#DCE2DA] bg-[#EAF0E8]">
            <img
              src="/src/assets/images/field_agronomy_lab_1798032021725.jpg"
              alt="Agricultural research greenhouse facility"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </FadeSection>

      <section className="bg-white border border-[#DCE2DA] rounded-lg p-7 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-[#103A2B]">
            Evidence-first AI engine
          </h2>
          <p className="text-sm text-[#526056] leading-relaxed">
            Leaf photographs are processed exclusively on the server through a multimodal vision
            analysis pipeline with strict structured schema validation. When an image lacks clear
            foliage evidence, the system declines to guess.
          </p>
        </div>
        <div className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-[#103A2B]">
            Integrated management focus
          </h2>
          <p className="text-sm text-[#526056] leading-relaxed">
            Recommendations emphasize sanitation, airflow, resistant cultivars, irrigation timing,
            and soil testing before targeted crop protection products—always deferring to local
            regulatory labels.
          </p>
        </div>
        <div className="space-y-2.5">
          <h2 className="font-display text-lg font-semibold text-[#103A2B]">
            Private data stewardship
          </h2>
          <p className="text-sm text-[#526056] leading-relaxed">
            Every account stores salted password hashes, private session tokens, and owner-scoped
            leaf photographs. You remain in control of your field history and may delete any record
            and its stored image permanently.
          </p>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE2DA] pt-8">
        <p className="text-sm text-[#526056]">
          Ready to explore reference dossiers or upload a leaf photograph?
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/diseases"
            className="px-5 py-2.5 text-sm font-medium text-[#174B35] bg-white border border-[#DCE2DA] hover:bg-[#EAF0E8] rounded-md transition-colors"
          >
            Disease Library
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors"
          >
            Create Account
          </Link>
        </div>
      </section>
    </div>
  );
}
