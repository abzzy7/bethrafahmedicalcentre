import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { ContactMessage, SiteSettings } from '../types';

interface ContactPageProps {
  settings: SiteSettings;
  supabaseEnabled?: boolean;
  onSubmitMessage: (
    msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>
  ) => Promise<void> | void;
}

export function ContactPage({
  settings,
  supabaseEnabled = false,
  onSubmitMessage,
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const mapsQuery = encodeURIComponent(settings.address);
  const mapsOpenUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    'Chief House Close, Angwan Doka, New Nyanya, Nasarawa State, Nigeria'
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3 || message.trim().length < 10) {
      setError('Please enter a subject and a message of at least 10 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onSubmitMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send your message right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#073F35] text-white py-14 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#C4A84A] tracking-wide mb-2">
            Reach Out To Us
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold">Contact us</h1>
          <p className="mt-3 text-base text-white/85 max-w-2xl leading-relaxed">
            Visit us in New Nyanya, call our reception desk, chat on WhatsApp, or send a message
            below.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Contact Details + Map */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4 pb-5 border-b border-[#073F35]/10">
                <div className="w-10 h-10 rounded-lg bg-[#F0F8F5] text-[#073F35] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#073F35] font-sans">Hospital Address</h2>
                  <p className="mt-1 text-sm text-[#4B5D59] leading-relaxed">{settings.address}</p>
                  <a
                    href={mapsOpenUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-[#075B59] hover:text-[#073F35]"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pb-5 border-b border-[#073F35]/10">
                <div className="w-10 h-10 rounded-lg bg-[#F0F8F5] text-[#073F35] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#073F35] font-sans">Phone Numbers</h2>
                  <div className="mt-1 flex flex-col gap-1 text-sm text-[#4B5D59] tabular-nums">
                    <a href={`tel:${settings.primaryPhone}`} className="hover:text-[#073F35]">
                      {settings.primaryPhone}
                    </a>
                    <a href={`tel:${settings.secondaryPhone}`} className="hover:text-[#073F35]">
                      {settings.secondaryPhone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 pb-5 border-b border-[#073F35]/10">
                <div className="w-10 h-10 rounded-lg bg-[#F0F8F5] text-[#073F35] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#073F35] font-sans">Official Email</h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 block text-sm text-[#4B5D59] hover:text-[#073F35] break-all"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#F0F8F5] text-[#073F35] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#073F35] font-sans">Opening Hours</h2>
                  <p className="mt-1 text-sm text-[#4B5D59]">{settings.openingHoursOutpatient}</p>
                  <p className="mt-0.5 text-sm text-[#4B5D59]">{settings.openingHoursEmergency}</p>
                </div>
              </div>
            </div>

            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                'Hello Bethrafah Medical Centre, I would like to enquire about your services.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg bg-[#075B59] text-white text-sm font-semibold hover:bg-[#073F35] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat With Reception on WhatsApp
            </a>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#F0F8F5] rounded-2xl p-6 sm:p-8 border border-[#073F35]/10">
              <h2 className="font-display text-2xl font-semibold text-[#073F35]">
                Send us a message
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5D59]">
                Messages are logged directly into the Administrator Dashboard inbox for staff
                review.
              </p>

              {submitted ? (
                <div className="mt-6 p-6 rounded-xl bg-white border border-[#075B59]/20 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#075B59]">
                    <CheckCircle2 className="w-5 h-5" />
                    <h3 className="font-semibold text-base font-sans">Message received</h3>
                  </div>
                  <p className="text-sm text-[#4B5D59]">
                    Thank you for contacting {settings.hospitalName}. Your message has been saved
                    for hospital reception
                    {supabaseEnabled ? '.' : ' (stored locally in this browser).'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-sm font-semibold text-[#073F35] underline underline-offset-2 cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ct-name" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="ct-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ct-phone" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                        Phone Number
                      </label>
                      <input
                        id="ct-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#073F35]/20 text-sm tabular-nums focus:outline-none focus:border-[#075B59]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ct-email" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="ct-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ct-subject" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                        Subject *
                      </label>
                      <input
                        id="ct-subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="ct-message" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                      Message *
                    </label>
                    <textarea
                      id="ct-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59] resize-y"
                    />
                  </div>
                  {error && <p className="text-xs text-[#9F2D2D]">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Location Map Embed */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-2xl font-semibold text-[#073F35]">
              Find us in New Nyanya
            </h2>
            <a
              href={mapsOpenUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#075B59] hover:text-[#073F35]"
            >
              Get Directions
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
          <div className="rounded-2xl overflow-hidden border border-[#073F35]/15 bg-[#F0F8F5] h-[360px]">
            <iframe
              title="Bethrafah Medical Centre Location Map"
              src={mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
