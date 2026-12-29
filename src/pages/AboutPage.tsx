import { ArrowRight } from 'lucide-react';
import { HOSPITAL_ASSETS } from '../constants/assets';
import { PageRoute, SiteSettings } from '../types';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  settings: SiteSettings;
  onNavigate: (route: PageRoute) => void;
}

const VALUE_DESCRIPTIONS: Record<string, string> = {
  Compassion: 'We treat every person with warmth, empathy, and genuine kindness.',
  Integrity: 'We uphold honest medical communication, transparency, and ethical practice.',
  Excellence: 'We pursue safe, evidence-based clinical standards across every department.',
  Respect: 'We protect every patient’s dignity, privacy, and individual voice.',
  Teamwork: 'We collaborate across specialties to provide coordinated whole-person care.',
};

export function AboutPage({ settings, onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white">
      {/* Page Header */}
      <section className="bg-[#073F35] text-white py-14 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#C4A84A] tracking-wide mb-3">
            About {settings.hospitalName}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight max-w-3xl">
            {settings.tagline} — Committed to your body and soul
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed">
            Delivering dignified, accessible, and patient-centred specialist healthcare to New Nyanya
            and surrounding communities in Nasarawa State.
          </p>
        </div>
      </section>

      {/* Introduction & Photography */}
      <section className="py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl font-semibold text-[#073F35]">
              Hospital introduction
            </h2>
            <p className="text-base leading-relaxed text-[#4B5D59]">
              {settings.hospitalName} is a specialist healthcare facility built around the conviction
              that medical excellence and human compassion belong together. Every consultation,
              investigation, and follow-up visit is guided by careful listening, respect, and
              clinical clarity.
            </p>
            <p className="text-base leading-relaxed text-[#4B5D59]">
              From everyday family consultations and childhood immunisations to obstetrics,
              gynaecology, fertility support, diagnostics, and pharmacy services, our goal is to be a
              steadfast partner in your family’s lifelong health.
            </p>
            <div className="pt-4 border-t border-[#C4A84A]/60">
              <h3 className="font-display text-xl font-semibold text-[#073F35]">Our history</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5D59]">
                {settings.aboutHistoryNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-[#F0F8F5]">
              <SafeImage
                src={HOSPITAL_ASSETS.welcomeInterior}
                alt="Bethrafah Medical Centre interior reception atrium"
                className="w-full h-full object-cover"
                fallbackTitle="Bethrafah Medical Centre Facility"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy of Care */}
      <section className="py-16 lg:py-20 bg-[#F0F8F5]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-white">
              <SafeImage
                src={HOSPITAL_ASSETS.maternalLab}
                alt="Clinical diagnostic and maternal care room"
                className="w-full h-full object-cover"
                fallbackTitle="Patient Care Suite"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold text-[#937721] tracking-wide">
              Philosophy of Care
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#073F35]">
              Treating the whole person, never just a symptom
            </h2>
            <p className="text-base leading-relaxed text-[#4B5D59]">
              Good medicine listens first. We recognise that behind every chart, laboratory test, or
              appointment request is a person and a family seeking reassurance, clarity, and recovery.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="pt-4 border-t-2 border-[#C4A84A]">
                <h3 className="font-display text-lg font-semibold text-[#073F35]">Our Vision</h3>
                <p className="mt-2 text-sm text-[#4B5D59] leading-relaxed">{settings.vision}</p>
              </div>
              <div className="pt-4 border-t-2 border-[#C4A84A]">
                <h3 className="font-display text-lg font-semibold text-[#073F35]">Our Mission</h3>
                <p className="mt-2 text-sm text-[#4B5D59] leading-relaxed">{settings.mission}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-24">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#073F35]">
              Core values
            </h2>
            <p className="mt-3 text-base text-[#4B5D59]">
              Five principles that shape every interaction at {settings.hospitalName}.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            {settings.coreValues.map((value, idx) => (
              <div key={value} className="pt-4 border-t-2 border-[#C4A84A]">
                <p className="font-mono text-xs text-[#937721] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#073F35]">{value}</h3>
                <p className="mt-2 text-sm text-[#4B5D59] leading-relaxed">
                  {VALUE_DESCRIPTIONS[value] || 'A foundational commitment guiding patient care.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Commitment to Patients */}
      <section className="py-16 bg-[#073F35] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-3xl font-semibold">Our commitment to patients</h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              We commit to transparent communication, respectful bedside manner, strict privacy
              around personal information, and continuous improvement of our clinical and booking
              services.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#C4A84A] text-[#052E27] text-sm font-semibold hover:bg-[#d6bb5e] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book a Consultation
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
