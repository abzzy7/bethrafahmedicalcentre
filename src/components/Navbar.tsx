import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { HOSPITAL_ASSETS } from '../constants/assets';
import { PageRoute, ResourcesTab } from '../types';

interface NavbarProps {
  currentRoute: PageRoute;
  hospitalName: string;
  onNavigate: (route: PageRoute, tab?: ResourcesTab) => void;
}

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'About Us', route: 'about' },
  { label: 'Our Specialists', route: 'specialists' },
  { label: 'Medical Services', route: 'services' },
  { label: 'Patient Resources', route: 'resources' },
  { label: 'Contact Us', route: 'contact' },
];

export function Navbar({ currentRoute, hospitalName, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 12);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [currentRoute]);

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route, route === 'resources' ? 'portal' : undefined);
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#C4A84A]/45 transition-shadow duration-300 no-print ${
        scrolled ? 'shadow-[0_6px_24px_-12px_rgba(7,63,53,0.18)]' : ''
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded"
          aria-label={`${hospitalName} home`}
        >
          <img
            src={HOSPITAL_ASSETS.logo}
            alt="Bethrafah Medical Centre Logo"
            className="h-11 w-auto object-contain mix-blend-multiply"
          />
          <span className="font-display font-semibold text-base sm:text-lg text-[#073F35] tracking-tight whitespace-nowrap shrink-0">
            {hospitalName}
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#073F35] font-semibold'
                    : 'text-[#394A47] hover:text-[#073F35]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#C4A84A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Single Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('book')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#073F35] text-white hover:bg-[#075B59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Appointment
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#073F35] hover:bg-[#F0F8F5] transition-colors cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#073F35]/10 bg-white">
          <nav className="px-4 py-4 space-y-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F0F8F5] text-[#073F35] font-semibold'
                      : 'text-[#394A47] hover:bg-[#F0F8F5]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="w-full text-left px-3 py-3 rounded-lg text-sm font-medium text-[#4B5D59] hover:bg-[#F0F8F5] transition-colors cursor-pointer"
            >
              Staff Admin Dashboard
            </button>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleNav('book')}
                className="w-full inline-flex items-center justify-center px-5 py-3 rounded-lg text-sm font-semibold bg-[#073F35] text-white hover:bg-[#075B59] transition-colors cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Subtle gold scroll-progress hairline */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-transparent overflow-hidden pointer-events-none"
      >
        <div
          className="h-full w-full bg-[#C4A84A] bmc-scroll-progress"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </header>
  );
}
