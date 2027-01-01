import { FormEvent, useState } from 'react';
import { Mail, MapPin, Phone, Shield } from 'lucide-react';
import { HOSPITAL_ASSETS } from '../constants/assets';
import { Department, PageRoute, ResourcesTab, SiteSettings } from '../types';

interface FooterProps {
  settings: SiteSettings;
  departments: Department[];
  onNavigate: (route: PageRoute, tab?: ResourcesTab) => void;
  onSubscribe: (email: string) => Promise<{ ok: boolean; message: string }> | { ok: boolean; message: string };
}

export function Footer({ settings, departments, onNavigate, onSubscribe }: FooterProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await onSubscribe(email.trim());
      setFeedback(res);
      if (res.ok) setEmail('');
    } catch {
      setFeedback({ ok: false, message: 'Could not subscribe right now. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#073F35] text-white no-print">
      <div className="h-[3px] bg-[#C4A84A]" aria-hidden="true" />
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="inline-block bg-white rounded-xl p-3 shadow-sm">
              <img
                src={HOSPITAL_ASSETS.logo}
                alt="Bethrafah Medical Centre"
                className="h-20 w-auto object-contain"
              />
            </div>
            <div>
              <p className="font-display text-xl font-semibold tracking-tight text-white">
                {settings.hospitalName}
              </p>
              <p className="text-sm text-[#C4A84A] italic mt-0.5">{settings.tagline}.</p>
            </div>
            <p className="text-sm leading-relaxed text-white/80 max-w-sm">
              Committed to delivering quality, accessible, and patient-centred healthcare that restores
              body and soul.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-white/70">
              <span>Facebook</span>
              <span aria-hidden="true">·</span>
              <span>Instagram</span>
              <span aria-hidden="true">·</span>
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#C4A84A] transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-[#C4A84A] mb-4 font-sans tracking-wide">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {[
                { label: 'Home', route: 'home' as PageRoute },
                { label: 'About Us', route: 'about' as PageRoute },
                { label: 'Our Specialists', route: 'specialists' as PageRoute },
                { label: 'Book Appointment', route: 'book' as PageRoute },
                { label: 'Patient Portal', route: 'resources' as PageRoute, tab: 'portal' as ResourcesTab },
                { label: 'Contact Us', route: 'contact' as PageRoute },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route, link.tab)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Medical Services */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-[#C4A84A] mb-4 font-sans tracking-wide">
              Medical Services
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {departments
                .filter((d) => d.active)
                .slice(0, 6)
                .map((dept) => (
                  <li key={dept.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate('services')}
                      className="hover:text-white transition-colors cursor-pointer text-left"
                    >
                      {dept.name}
                    </button>
                  </li>
                ))}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-3 space-y-5">
            <h3 className="text-sm font-semibold text-[#C4A84A] mb-4 font-sans tracking-wide">
              Visit & Contact
            </h3>
            <div className="space-y-3 text-sm text-white/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C4A84A] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#C4A84A] shrink-0 mt-0.5" />
                <div className="flex flex-col tabular-nums">
                  <a href={`tel:${settings.primaryPhone}`} className="hover:text-[#C4A84A] transition-colors">
                    {settings.primaryPhone}
                  </a>
                  <a href={`tel:${settings.secondaryPhone}`} className="hover:text-[#C4A84A] transition-colors">
                    {settings.secondaryPhone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#C4A84A] shrink-0 mt-0.5" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#C4A84A] transition-colors break-all"
                >
                  {settings.email}
                </a>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="pt-2 space-y-2">
              <label htmlFor="footer-newsletter" className="block text-xs font-medium text-white/80">
                Health tips & hospital updates
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-[#C4A84A]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-[#C4A84A] text-[#052E27] text-sm font-semibold hover:bg-[#d4b95e] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? '...' : 'Join'}
                </button>
              </div>
              {feedback && (
                <p className={`text-xs ${feedback.ok ? 'text-[#C4A84A]' : 'text-red-300'}`}>
                  {feedback.message}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/70">
          <p>
            © {new Date().getFullYear()} {settings.hospitalName}. {settings.tagline}.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('resources', 'policies')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('resources', 'policies')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms & Conditions
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 text-[#C4A84A] hover:text-white transition-colors cursor-pointer font-medium"
            >
              <Shield className="w-3.5 h-3.5" />
              Staff Admin Dashboard
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
