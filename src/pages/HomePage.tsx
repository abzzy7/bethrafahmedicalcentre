import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Baby,
  ChevronDown,
  ExternalLink,
  Flower2,
  HeartHandshake,
  HeartPulse,
  MapPin,
  MessageCircle,
  Microscope,
  Phone,
  Pill,
  Stethoscope,
  Users,
} from 'lucide-react';
import { HOSPITAL_ASSETS } from '../constants/assets';
import {
  Announcement,
  BookingPrefill,
  Department,
  Doctor,
  FaqItem,
  HealthArticle,
  PageRoute,
  ResourcesTab,
  SiteSettings,
  Testimonial,
} from '../types';
import { DoctorAvatar } from '../components/DoctorAvatar';
import { Reveal, useInViewOnce } from '../components/Reveal';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  settings: SiteSettings;
  departments: Department[];
  doctors: Doctor[];
  announcements: Announcement[];
  faqs: FaqItem[];
  articles: HealthArticle[];
  testimonials: Testimonial[];
  onNavigate: (route: PageRoute, tab?: ResourcesTab) => void;
  onBookWithPrefill: (prefill: BookingPrefill) => void;
}

const FACILITY_GALLERY = [
  {
    id: 'front-desk',
    label: 'Reception & Lobby',
    subtitle: 'A warm, sunlit welcome for every family visit',
    image: HOSPITAL_ASSETS.welcomeInterior,
  },
  {
    id: 'consulting',
    label: 'Consulting Suite',
    subtitle: 'Private, unhurried specialist consultations',
    image: HOSPITAL_ASSETS.heroCare,
  },
  {
    id: 'maternal',
    label: 'Maternal & Scan Room',
    subtitle: 'Modern antenatal care and diagnostic ultrasound',
    image: HOSPITAL_ASSETS.maternalLab,
  },
  {
    id: 'team',
    label: 'Specialist Team',
    subtitle: 'Compassionate physicians dedicated to your healing',
    image: HOSPITAL_ASSETS.doctorObgyn,
  },
];

const CARE_JOURNEY_STEPS = [
  {
    id: 'hoping',
    title: 'Hoping for a baby',
    detail: 'Fertility clinic and IVF support',
    icon: Flower2,
    deptId: 'dept-fertility',
    dark: false,
  },
  {
    id: 'pregnancy',
    title: 'Pregnancy',
    detail: 'Antenatal visits and ultrasound scans',
    icon: HeartHandshake,
    deptId: 'dept-obgyn',
    dark: true,
  },
  {
    id: 'birth',
    title: 'Birth',
    detail: 'Safe obstetric and delivery care',
    icon: HeartPulse,
    deptId: 'dept-obgyn',
    dark: false,
  },
  {
    id: 'first-days',
    title: 'First days',
    detail: 'Newborn and maternal support',
    icon: Baby,
    deptId: 'dept-maternal',
    dark: true,
  },
  {
    id: 'growing-up',
    title: 'Growing up',
    detail: 'Paediatric care through childhood',
    icon: Stethoscope,
    deptId: 'dept-paediatrics',
    dark: false,
  },
];

export function HomePage({
  settings,
  departments,
  doctors,
  announcements,
  faqs,
  onNavigate,
  onBookWithPrefill,
}: HomePageProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);
  const [dismissedNotice, setDismissedNotice] = useState(false);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);

  const { ref: journeyRef, inView: journeyInView } = useInViewOnce<HTMLDivElement>(0.2);

  // Subtle hero micro-parallax (opposite-direction float on surrounding specialty tiles)
  const [heroScrollY, setHeroScrollY] = useState(0);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const clamped = Math.min(600, Math.max(0, window.scrollY));
        setHeroScrollY(clamped);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);
  const tileShift = heroScrollY * 0.032;

  // Interactive WhatsApp Quick-Booking Builder State
  const [waName, setWaName] = useState('');
  const [waFor, setWaFor] = useState('myself');
  const [waService, setWaService] = useState('Paediatrics');
  const [waTime, setWaTime] = useState('morning');

  const activeAnnouncements = announcements.filter((a) => a.active);
  const activeDepartments = departments.filter((d) => d.active);
  const activeDoctors = doctors.filter((d) => d.active);

  const findDept = (id: string) => activeDepartments.find((d) => d.id === id);

  const obgynDept = findDept('dept-obgyn');
  const paedsDept = findDept('dept-paediatrics');
  const fertilityDept = findDept('dept-fertility');
  const generalDept = findDept('dept-general');
  const maternalDept = findDept('dept-maternal');
  const labDept = findDept('dept-lab');
  const pharmacyDept = findDept('dept-pharmacy');

  const secondaryBentoCards = useMemo(
    () => [
      {
        dept: fertilityDept,
        fallbackId: 'dept-fertility',
        title: 'Fertility and IVF',
        desc: 'Help, counselling and assessment for couples trying to conceive',
        icon: Flower2,
        tone: 'teal' as const,
      },
      {
        dept: generalDept,
        fallbackId: 'dept-general',
        title: 'General Consultation',
        desc: 'Symptoms, ongoing conditions and routine family checks',
        icon: Stethoscope,
        tone: 'soft' as const,
      },
      {
        dept: maternalDept,
        fallbackId: 'dept-maternal',
        title: 'Maternal and Child Health',
        desc: 'Support for mothers and young children, including immunisation',
        icon: Users,
        tone: 'soft' as const,
      },
      {
        dept: labDept,
        fallbackId: 'dept-lab',
        title: 'Laboratory and Diagnostics',
        desc: 'Reliable clinical tests that guide accurate diagnosis and treatment',
        icon: Microscope,
        tone: 'forest' as const,
      },
      {
        dept: pharmacyDept,
        fallbackId: 'dept-pharmacy',
        title: 'Pharmacy',
        desc: 'Prescribed medicines, dosage counselling and essential health products',
        icon: Pill,
        tone: 'mint' as const,
      },
      {
        dept: undefined,
        fallbackId: 'dept-emergency',
        title: 'Online Appointment Portal',
        desc: 'Request a date and time online or check your booking reference status',
        icon: HeartPulse,
        tone: 'gold' as const,
        isPortal: true,
      },
    ],
    [fertilityDept, generalDept, maternalDept, labDept, pharmacyDept]
  );

  const composedWaMessage = [
    `Hello ${settings.hospitalName},`,
    `Name: ${waName.trim() || 'your name'}`,
    `Visit for: ${waFor}`,
    `Service: ${waService}`,
    `Preferred time: ${waTime}`,
  ].join('\n');

  const waHref = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    composedWaMessage
  )}`;

  const mapsQuery = encodeURIComponent(settings.address);
  const mapsOpenUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    'Chief House Close, Angwan Doka, New Nyanya, Nasarawa State, Nigeria'
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  const scrollToMap = () => {
    const el = document.getElementById('hospital-map');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToServices = () => {
    const el = document.getElementById('home-services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-white">
      {/* Subtle Dismissible Hospital Notice */}
      {!dismissedNotice && activeAnnouncements.length > 0 && (
        <div className="bg-[#F0F8F5] border-b border-[#073F35]/10">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-[#073F35]">
            <p className="leading-snug">
              <strong className="font-semibold">{activeAnnouncements[0].title}:</strong>{' '}
              <span className="text-[#394A47]">{activeAnnouncements[0].message}</span>
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="font-semibold text-[#073F35] underline underline-offset-2 whitespace-nowrap cursor-pointer"
              >
                Book now
              </button>
              <button
                type="button"
                onClick={() => setDismissedNotice(true)}
                className="text-[#4B5D59] hover:text-[#073F35] whitespace-nowrap cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. HERO BAND — Deep Forest Green with Animated Cross/Plus Grid */}
      <section className="bg-[#073F35] text-white overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs sm:text-sm font-medium text-[#C4A84A] tracking-wide hero-enter delay-1">
                {settings.hospitalName} · {settings.tagline}
              </p>
              <h1 className="font-display font-semibold text-white text-[clamp(2.2rem,4.4vw,3.5rem)] leading-[1.08] tracking-tight hero-enter delay-2">
                Specialist care in New Nyanya for your whole family
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-white/85 max-w-lg hero-enter delay-3">
                Antenatal care and women’s health, fertility and IVF support, children’s care,
                family medicine, laboratory tests, and pharmacy services at one hospital.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 hero-enter delay-4">
                <button
                  type="button"
                  onClick={() => onNavigate('book')}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg bg-[#C4A84A] text-[#052E27] text-sm font-semibold hover:bg-[#d6bb5e] whitespace-nowrap cursor-pointer bmc-btn"
                >
                  Book an appointment
                </button>
                <button
                  type="button"
                  onClick={scrollToServices}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg border border-white/35 text-white text-sm font-semibold hover:bg-white/10 whitespace-nowrap cursor-pointer bmc-btn"
                >
                  See our services
                </button>
              </div>
            </div>

            {/* Right Column — Iconic Cross/Plus Tiles with Staggered Entrance */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="grid grid-cols-4 grid-rows-4 gap-2.5 sm:gap-3 w-full max-w-[440px] aspect-square">
                {/* Top tile: Antenatal */}
                <div
                  className="col-start-2 col-span-2 row-start-1 row-span-1 flex"
                  style={{ transform: `translate3d(0, ${-tileShift}px, 0)` }}
                >
                  <button
                    type="button"
                    onClick={() => onBookWithPrefill({ departmentId: 'dept-obgyn' })}
                    className="w-full h-full rounded-2xl bg-[#075B59] hover:bg-[#09706d] p-3 flex flex-col items-center justify-center text-center gap-1 cursor-pointer hero-tile-enter delay-2 bmc-card-lift"
                  >
                    <HeartHandshake className="w-6 h-6 text-[#C4A84A]" strokeWidth={1.75} />
                    <span className="text-xs sm:text-sm font-semibold text-white">Antenatal</span>
                  </button>
                </div>

                {/* Left tile: Children */}
                <div
                  className="col-start-1 col-span-1 row-start-2 row-span-2 flex"
                  style={{ transform: `translate3d(${-tileShift * 0.75}px, ${tileShift * 0.35}px, 0)` }}
                >
                  <button
                    type="button"
                    onClick={() => onBookWithPrefill({ departmentId: 'dept-paediatrics' })}
                    className="w-full h-full rounded-2xl bg-[#0D7563] hover:bg-[#108974] p-2.5 flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer hero-tile-enter delay-3 bmc-card-lift"
                  >
                    <Baby className="w-6 h-6 text-white" strokeWidth={1.75} />
                    <span className="text-xs font-semibold text-white leading-tight">Children</span>
                  </button>
                </div>

                {/* Center Focal Photo with subtle Ken Burns breath */}
                <div className="col-start-2 col-span-2 row-start-2 row-span-2 rounded-2xl bg-white p-1.5 shadow-lg overflow-hidden hero-tile-enter delay-1">
                  <div className="w-full h-full rounded-xl overflow-hidden">
                    <SafeImage
                      src={HOSPITAL_ASSETS.welcomeInterior}
                      alt="Bethrafah Medical Centre healing atrium and reception"
                      className="w-full h-full object-cover bmc-hero-breath"
                      fallbackTitle="Bethrafah Medical Centre"
                    />
                  </div>
                </div>

                {/* Right tile: Fertility & IVF */}
                <div
                  className="col-start-4 col-span-1 row-start-2 row-span-2 flex"
                  style={{ transform: `translate3d(${tileShift * 0.75}px, ${-tileShift * 0.35}px, 0)` }}
                >
                  <button
                    type="button"
                    onClick={() => onBookWithPrefill({ departmentId: 'dept-fertility' })}
                    className="w-full h-full rounded-2xl bg-[#C4A84A] hover:bg-[#d3b759] p-2.5 flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer hero-tile-enter delay-4 bmc-card-lift"
                  >
                    <Flower2 className="w-6 h-6 text-[#052E27]" strokeWidth={1.75} />
                    <span className="text-xs font-semibold text-[#052E27] leading-tight">
                      Fertility & IVF
                    </span>
                  </button>
                </div>

                {/* Bottom tile: Diagnostics & Family Care */}
                <div
                  className="col-start-2 col-span-2 row-start-4 row-span-1 flex"
                  style={{ transform: `translate3d(0, ${tileShift}px, 0)` }}
                >
                  <button
                    type="button"
                    onClick={() => onBookWithPrefill({ departmentId: 'dept-lab' })}
                    className="w-full h-full rounded-2xl bg-[#075B59] hover:bg-[#09706d] p-3 flex flex-col items-center justify-center text-center gap-1 cursor-pointer hero-tile-enter delay-5 bmc-card-lift"
                  >
                    <Microscope className="w-6 h-6 text-[#C4A84A]" strokeWidth={1.75} />
                    <span className="text-xs sm:text-sm font-semibold text-white">
                      Lab & Family Care
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THREE-CARD QUICK CONTACT STRIP */}
      <section className="bg-white pt-6 pb-8 lg:pt-8 lg:pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Reveal delayMs={40}>
            <div className="rounded-2xl bg-[#F4F7F6] p-5 flex items-start gap-3.5 h-full bmc-card-lift">
              <Phone className="w-5 h-5 text-[#073F35] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#4B5D59]">Call us</p>
                <div className="flex flex-col gap-0.5 text-sm font-semibold text-[#073F35] tabular-nums">
                  <a
                    href={`tel:${settings.primaryPhone}`}
                    className="underline underline-offset-2 hover:text-[#075B59]"
                  >
                    {settings.primaryPhone}
                  </a>
                  <a
                    href={`tel:${settings.secondaryPhone}`}
                    className="underline underline-offset-2 hover:text-[#075B59]"
                  >
                    {settings.secondaryPhone}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={110}>
            <div className="rounded-2xl bg-[#EAF5F0] p-5 flex items-start gap-3.5 h-full bmc-card-lift">
              <MessageCircle className="w-5 h-5 text-[#075B59] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#4B5D59]">WhatsApp</p>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-[#073F35] underline underline-offset-2 hover:text-[#075B59] tabular-nums inline-block"
                >
                  {settings.whatsappNumber.startsWith('234')
                    ? `0${settings.whatsappNumber.slice(3)}`
                    : settings.whatsappNumber}
                </a>
                <p className="text-xs text-[#4B5D59]">Fast enquiries & booking messages</p>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={180}>
            <div className="rounded-2xl bg-[#F7F3E4] p-5 flex items-start gap-3.5 h-full bmc-card-lift">
              <MapPin className="w-5 h-5 text-[#937721] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#5E4A0F]">Find us</p>
                <p className="text-sm font-semibold text-[#073F35] leading-snug">
                  {settings.address}
                </p>
                <button
                  type="button"
                  onClick={scrollToMap}
                  className="text-xs font-semibold text-[#073F35] underline underline-offset-2 hover:text-[#075B59] cursor-pointer"
                >
                  See the map
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. BENTO SERVICES GRID — "What can we help you with?" */}
      <section id="home-services" className="py-10 lg:py-16 bg-white scroll-mt-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#073F35] leading-tight">
                What can we help you with?
              </h2>
              <p className="text-sm text-[#4B5D59] max-w-xs leading-relaxed">
                {activeDepartments.length} specialist services for women, children, and families.
                Choose one to explore or request a booking.
              </p>
            </div>
          </Reveal>

          {/* Full-Width Featured Card 1 */}
          <Reveal delayMs={60}>
            <button
              type="button"
              onClick={() => onBookWithPrefill({ departmentId: obgynDept?.id || 'dept-obgyn' })}
              className="w-full text-left rounded-2xl bg-[#073F35] hover:bg-[#094e42] p-7 sm:p-9 text-white flex flex-col justify-between min-h-[200px] cursor-pointer group bmc-card-lift"
            >
              <HeartHandshake
                className="w-14 h-14 text-[#C4A84A] transition-transform duration-300 group-hover:scale-105"
                strokeWidth={1.5}
              />
              <div className="mt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                    {obgynDept?.name || 'Obstetrics and Gynaecology'}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base text-white/85">
                    From your first antenatal visit to safe delivery, postnatal, and women’s health
                    care.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C4A84A] whitespace-nowrap shrink-0 group-hover:translate-x-1 transition-transform duration-200">
                  Book consultation
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          </Reveal>

          {/* Full-Width Featured Card 2 */}
          <Reveal delayMs={100}>
            <button
              type="button"
              onClick={() => onBookWithPrefill({ departmentId: paedsDept?.id || 'dept-paediatrics' })}
              className="w-full text-left rounded-2xl bg-[#E8F5EE] hover:bg-[#dcf0e5] p-6 sm:p-7 text-[#073F35] flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group bmc-card-lift"
            >
              <div className="space-y-2.5">
                <Baby
                  className="w-8 h-8 text-[#075B59] transition-transform duration-300 group-hover:scale-110"
                  strokeWidth={1.75}
                />
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#073F35]">
                    {paedsDept?.name || 'Paediatrics and Neonatal Care'}
                  </h3>
                  <p className="text-sm text-[#394A47] mt-0.5">
                    Gentle care for newborns, babies, children, and adolescents.
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075B59] whitespace-nowrap shrink-0 group-hover:translate-x-1 transition-transform duration-200">
                Book visit
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </Reveal>

          {/* 2-Column Paired Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {secondaryBentoCards.map((card, index) => {
              const Icon = card.icon;
              const toneClasses =
                card.tone === 'teal'
                  ? 'bg-[#075B59] hover:bg-[#096b68] text-white'
                  : card.tone === 'forest'
                    ? 'bg-[#073F35] hover:bg-[#0a4f43] text-white'
                    : card.tone === 'mint'
                      ? 'bg-[#E8F5EE] hover:bg-[#dceddf] text-[#073F35]'
                      : card.tone === 'gold'
                        ? 'bg-[#F7F3E4] hover:bg-[#efe9d1] text-[#073F35]'
                        : 'bg-[#F3F6F5] hover:bg-[#e8eeec] text-[#073F35]';

              const isDark = card.tone === 'teal' || card.tone === 'forest';
              return (
                <Reveal key={card.title} delayMs={(index % 2) * 80 + 40}>
                  <button
                    type="button"
                    onClick={() =>
                      card.isPortal
                        ? onNavigate('resources', 'portal')
                        : onBookWithPrefill({ departmentId: card.dept?.id || card.fallbackId })
                    }
                    className={`w-full h-full text-left rounded-2xl p-6 flex flex-col justify-between min-h-[155px] cursor-pointer group bmc-card-lift ${toneClasses}`}
                  >
                    <Icon
                      className={`w-7 h-7 transition-transform duration-300 group-hover:scale-110 ${
                        isDark
                          ? 'text-[#C4A84A]'
                          : card.tone === 'gold'
                            ? 'text-[#937721]'
                            : 'text-[#075B59]'
                      }`}
                      strokeWidth={1.75}
                    />
                    <div className="mt-5">
                      <h3 className="font-display text-xl font-semibold leading-snug">
                        {card.title}
                      </h3>
                      <p
                        className={`mt-1 text-sm leading-relaxed ${
                          isDark ? 'text-white/85' : 'text-[#4B5D59]'
                        }`}
                      >
                        {card.desc}
                      </p>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {/* Emergency Services Outlined Strip */}
          <Reveal delayMs={80}>
            <div className="mt-4 rounded-2xl border border-[#C93B3B]/45 bg-white p-5 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="relative w-10 h-10 rounded-full bg-red-50 text-[#B92D2D] flex items-center justify-center shrink-0 bmc-urgent-ring">
                  <AlertTriangle className="w-5 h-5 relative z-10" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#073F35] font-sans">
                    Emergency Services
                  </h3>
                  <p className="text-sm text-[#4B5D59]">
                    For urgent medical attention, call straight away.
                  </p>
                </div>
              </div>
              <a
                href={`tel:${settings.primaryPhone}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#B92D2D] hover:bg-[#992222] text-white text-sm font-semibold whitespace-nowrap shrink-0 tabular-nums bmc-btn"
              >
                <Phone className="w-4 h-4" />
                Call {settings.primaryPhone}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. CARE JOURNEY TIMELINE with Animated Drawing Wave Connector */}
      <section className="py-16 lg:py-24 bg-[#E6F3EC] mt-6">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#073F35] max-w-md leading-tight">
                Care at every stage of starting a family
              </h2>
              <p className="text-sm sm:text-base text-[#394A47] max-w-md leading-relaxed">
                Women’s health, maternity, and children’s care stand at the heart of our hospital — so
                your family can stay with one trusted team from the first question through childhood.
              </p>
            </div>
          </Reveal>

          <div ref={journeyRef} className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 100"
              preserveAspectRatio="none"
              className="hidden lg:block w-full h-24 absolute top-6 left-0 pointer-events-none"
            >
              <polyline
                fill="none"
                stroke="#075B59"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="100,25 300,78 500,25 700,78 900,25"
                className={`journey-path ${journeyInView ? 'is-visible' : ''}`}
              />
            </svg>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-5 relative z-10">
              {CARE_JOURNEY_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.id} delayMs={idx * 120}>
                    <button
                      type="button"
                      onClick={() => onBookWithPrefill({ departmentId: step.deptId })}
                      className="w-full flex flex-col items-center text-center group cursor-pointer"
                    >
                      <div
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:shadow-md ${
                          step.dark
                            ? 'bg-[#073F35] text-[#C4A84A] lg:mt-12'
                            : 'bg-white text-[#075B59] border border-[#073F35]/10'
                        }`}
                      >
                        <Icon className="w-7 h-7" strokeWidth={1.75} />
                      </div>
                      <h3 className="mt-4 font-display text-base font-semibold text-[#073F35]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#4B5D59] leading-relaxed max-w-[160px]">
                        {step.detail}
                      </p>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. EXPANDING FACILITY STRIP GALLERY */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#073F35]">
                  Inside Bethrafah Medical Centre
                </h2>
                <p className="mt-1.5 text-sm text-[#4B5D59]">
                  Select any panel to inspect our welcoming care environment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075B59] hover:text-[#073F35] cursor-pointer whitespace-nowrap group"
              >
                About the hospital
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <div className="flex flex-col md:flex-row gap-3 md:h-[360px]">
              {FACILITY_GALLERY.map((item, idx) => {
                const isActive = activeGalleryIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveGalleryIdx(idx)}
                    onMouseEnter={() => setActiveGalleryIdx(idx)}
                    className={`relative rounded-2xl overflow-hidden text-left transition-all duration-500 ease-out border border-[#073F35]/10 bg-[#F0F8F5] cursor-pointer flex flex-col ${
                      isActive
                        ? 'md:flex-[4] h-[260px] md:h-full'
                        : 'md:flex-[1] h-[84px] md:h-full'
                    }`}
                  >
                    <div className="relative flex-1 w-full overflow-hidden bmc-img-zoom">
                      <SafeImage
                        src={item.image}
                        alt={item.label}
                        className="w-full h-full object-cover"
                        fallbackTitle={item.label}
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#052e27]/70 to-transparent md:hidden"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="bg-white px-4 py-3 border-t border-[#073F35]/10 shrink-0">
                      <p className="text-xs sm:text-sm font-semibold text-[#073F35] truncate">
                        {item.label}
                      </p>
                      <p
                        className={`text-xs text-[#4B5D59] mt-0.5 truncate transition-opacity duration-300 ${
                          isActive ? 'opacity-100' : 'opacity-0 md:hidden'
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. "BOOK IN ONE WHATSAPP MESSAGE" — 3 Steps + Live Interactive Composer */}
      <section className="py-16 lg:py-24 bg-[#F0F6F3]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <Reveal className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#073F35] leading-tight">
              Book in one WhatsApp message
            </h2>

            <ol className="space-y-5">
              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-md bg-[#075B59] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  1
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#073F35] font-sans">
                    Fill in the short details
                  </h3>
                  <p className="text-sm text-[#4B5D59] mt-0.5">
                    Tell us who the visit is for, the service, and the time you prefer.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-md bg-[#C4A84A] text-[#052E27] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  2
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#073F35] font-sans">
                    Press Send on WhatsApp
                  </h3>
                  <p className="text-sm text-[#4B5D59] mt-0.5">
                    Your booking message is already typed neatly. You only need to press send.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-md bg-[#073F35] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  3
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[#073F35] font-sans">
                    Agree your visit
                  </h3>
                  <p className="text-sm text-[#4B5D59] mt-0.5">
                    Confirm the exact date and consultation time with reception in the same chat.
                  </p>
                </div>
              </li>
            </ol>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="px-6 py-3 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] cursor-pointer bmc-btn"
              >
                Use Full Booking Form
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resources', 'portal')}
                className="px-5 py-3 rounded-lg border border-[#073F35]/20 text-[#073F35] text-sm font-semibold hover:bg-white cursor-pointer bmc-btn"
              >
                Check Booking Status
              </button>
            </div>
          </Reveal>

          <Reveal delayMs={120} className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-[#073F35]/12 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#073F35]/10">
                <img
                  src={HOSPITAL_ASSETS.logo}
                  alt="Bethrafah Medical Centre"
                  className="h-9 w-auto object-contain mix-blend-multiply"
                />
                <div>
                  <p className="text-sm font-semibold text-[#073F35]">{settings.hospitalName}</p>
                  <p className="text-[11px] text-[#4B5D59]">{settings.tagline}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  value={waName}
                  onChange={(e) => setWaName(e.target.value)}
                  placeholder="Your full name"
                  aria-label="Your name for WhatsApp message"
                  className="px-3 py-2 rounded-lg border border-[#073F35]/20 focus:outline-none focus:border-[#075B59]"
                />
                <select
                  value={waFor}
                  onChange={(e) => setWaFor(e.target.value)}
                  aria-label="Who is the visit for"
                  className="px-3 py-2 rounded-lg border border-[#073F35]/20 bg-white focus:outline-none focus:border-[#075B59]"
                >
                  <option value="myself">Visit for: myself</option>
                  <option value="my child">Visit for: my child</option>
                  <option value="my spouse">Visit for: my spouse</option>
                  <option value="a family member">Visit for: a family member</option>
                </select>
                <select
                  value={waService}
                  onChange={(e) => setWaService(e.target.value)}
                  aria-label="Medical service"
                  className="px-3 py-2 rounded-lg border border-[#073F35]/20 bg-white focus:outline-none focus:border-[#075B59]"
                >
                  {activeDepartments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <select
                  value={waTime}
                  onChange={(e) => setWaTime(e.target.value)}
                  aria-label="Preferred time"
                  className="px-3 py-2 rounded-lg border border-[#073F35]/20 bg-white focus:outline-none focus:border-[#075B59]"
                >
                  <option value="morning">Time: morning</option>
                  <option value="afternoon">Time: afternoon</option>
                  <option value="earliest available">Time: earliest available</option>
                </select>
              </div>

              <div className="rounded-xl bg-[#E6F4EC] p-4 text-sm text-[#142522] space-y-1 font-sans">
                <p>
                  <strong className="text-[#073F35]">Name:</strong>{' '}
                  {waName.trim() || <span className="text-[#4B5D59]">your name</span>}
                </p>
                <p>
                  <strong className="text-[#073F35]">Visit for:</strong> {waFor}
                </p>
                <p>
                  <strong className="text-[#073F35]">Service:</strong> {waService}
                </p>
                <p>
                  <strong className="text-[#073F35]">Preferred time:</strong> {waTime}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[11px] text-[#4B5D59]">
                  Preview of the message ready to send to {settings.primaryPhone}
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D7563] hover:bg-[#075B59] text-white text-xs font-semibold whitespace-nowrap shrink-0 bmc-btn"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send on WhatsApp
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. "GET DIRECTIONS TO THE HOSPITAL" */}
      <section id="hospital-map" className="py-16 lg:py-24 bg-white scroll-mt-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <Reveal className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#073F35] leading-tight">
              Get directions to the hospital
            </h2>
            <p className="text-base font-semibold text-[#073F35] leading-relaxed">
              {settings.address}.
            </p>
            <p className="text-sm text-[#4B5D59] leading-relaxed">
              Visit us at Chief House Close, Angwan Doka, New Nyanya. If you need help finding the
              entrance on the way, call{' '}
              <a
                href={`tel:${settings.primaryPhone}`}
                className="font-semibold text-[#073F35] underline tabular-nums"
              >
                {settings.primaryPhone}
              </a>
              .
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={mapsOpenUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#073F35] hover:bg-[#075B59] text-white text-sm font-semibold whitespace-nowrap bmc-btn"
              >
                <MapPin className="w-4 h-4" />
                Open in Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={`tel:${settings.primaryPhone}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#F0F8F5] hover:bg-[#e0f0e8] text-[#073F35] text-sm font-semibold whitespace-nowrap bmc-btn"
              >
                <Phone className="w-4 h-4" />
                Call the hospital
              </a>
            </div>
          </Reveal>

          <Reveal delayMs={100} className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-[#073F35]/15 bg-[#F0F8F5] h-[340px] sm:h-[380px]">
              <iframe
                title="Bethrafah Medical Centre Map Directions"
                src={mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. VISION & VALUES BAND */}
      <section className="py-16 lg:py-20 bg-[#073F35] text-white">
        <Reveal>
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-display text-3xl font-semibold text-white">Our vision</h2>
              <p className="text-base text-white/90 leading-relaxed max-w-2xl">
                {settings.vision}
              </p>
            </div>
            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-3xl font-semibold text-white">Our values</h2>
              <p className="text-base text-white/90">{settings.coreValues.join(', ')}.</p>
              <div className="pt-2 h-[2px] w-20 bg-[#C4A84A]" aria-hidden="true" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* 9. OUR SPECIALISTS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#073F35]">
                  Our specialists
                </h2>
                <p className="text-sm text-[#4B5D59] mt-1">
                  Placeholder specialist profiles ready for updates in the Admin Dashboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('specialists')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075B59] hover:text-[#073F35] cursor-pointer whitespace-nowrap group"
              >
                Meet all specialists
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {activeDoctors.slice(0, 4).map((doc, idx) => (
              <Reveal key={doc.id} delayMs={idx * 80}>
                <article className="rounded-2xl border border-[#073F35]/10 overflow-hidden bg-white flex flex-col h-full bmc-card-lift bmc-img-zoom">
                  <div className="aspect-[3/4] overflow-hidden bg-[#073F35]">
                    <DoctorAvatar doctor={doc} className="w-full h-full" />
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <p className="text-xs font-medium text-[#937721]">{doc.specialty}</p>
                    <h3 className="font-display text-lg font-semibold text-[#073F35] mt-0.5 flex-1">
                      {doc.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        onBookWithPrefill({ departmentId: doc.departmentId, doctorId: doc.id })
                      }
                      className="mt-4 w-full py-2.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold hover:bg-[#075B59] cursor-pointer bmc-btn"
                    >
                      Book Appointment
                    </button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. SMOOTH FAQs ACCORDION */}
      <section className="py-16 bg-[#F0F8F5]">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold text-[#073F35] text-center mb-10">
              Frequently asked questions
            </h2>
          </Reveal>
          <Reveal delayMs={80}>
            <div className="divide-y divide-[#073F35]/15 border-y border-[#073F35]/15">
              {faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-medium text-sm sm:text-base text-[#073F35]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#937721] shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <div className={`faq-panel ${isOpen ? 'is-open' : ''}`}>
                      <div className="faq-panel-inner">
                        <p className="pb-4 pr-6 text-sm text-[#4B5D59] leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
