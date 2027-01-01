import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  ChevronDown,
  FileText,
  Loader2,
  Lock,
  Search,
  X,
} from 'lucide-react';
import {
  Appointment,
  FaqItem,
  HealthArticle,
  PageRoute,
  ResourcesTab,
  SiteSettings,
} from '../types';
import { DEFAULT_TIME_SLOTS } from '../data/seedData';
import {
  formatDateDisplay,
  getStatusColorClasses,
  getStatusDotColor,
  getStatusLabel,
  todayISO,
} from '../utils/format';
import {
  lookupAppointmentsInSupabase,
  patientRequestCancelInSupabase,
  patientRequestRescheduleInSupabase,
  patientUpdateContactInSupabase,
} from '../services/supabase';
import { SafeImage } from '../components/SafeImage';
import { SlidingTabs } from '../components/SlidingTabs';

interface ResourcesPageProps {
  activeTab: ResourcesTab;
  onChangeTab: (tab: ResourcesTab) => void;
  settings: SiteSettings;
  appointments: Appointment[];
  faqs: FaqItem[];
  articles: HealthArticle[];
  supabaseEnabled?: boolean;
  onRequestReschedule: (
    id: string,
    newDate: string,
    newTime: string,
    reason: string
  ) => void;
  onRequestCancel: (id: string, reason: string) => void;
  onUpdateContact: (id: string, phone: string, email: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export function ResourcesPage({
  activeTab,
  onChangeTab,
  settings,
  appointments,
  faqs,
  articles,
  supabaseEnabled = false,
  onRequestReschedule,
  onRequestCancel,
  onUpdateContact,
  onNavigate,
}: ResourcesPageProps) {
  // Patient Portal Lookup State
  const [refInput, setRefInput] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [verifiedCredentials, setVerifiedCredentials] = useState<{
    ref: string;
    contact: string;
  } | null>(null);
  const [portalResults, setPortalResults] = useState<Appointment[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [portalActionLoading, setPortalActionLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [matchedId, setMatchedId] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  // Portal Sub-forms
  const [showReschedule, setShowReschedule] = useState(false);
  const [resDate, setResDate] = useState(todayISO());
  const [resTime, setResTime] = useState(DEFAULT_TIME_SLOTS[0]);
  const [resReason, setResReason] = useState('');

  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const [showEditContact, setShowEditContact] = useState(false);
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // FAQs & Articles
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);
  const [selectedArticle, setSelectedArticle] = useState<HealthArticle | null>(null);

  const sourceAppointments = supabaseEnabled ? portalResults : appointments;

  const matchedAppointment = matchedId
    ? sourceAppointments.find((a) => a.id === matchedId) || null
    : null;

  const historyAppointments = matchedAppointment
    ? supabaseEnabled
      ? portalResults
      : appointments.filter(
          (a) =>
            a.phone.replace(/\s+/g, '') === matchedAppointment.phone.replace(/\s+/g, '') ||
            a.email.toLowerCase() === matchedAppointment.email.toLowerCase()
        )
    : [];

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setActionSuccess('');
    setActionError('');
    const refClean = refInput.trim().toUpperCase();
    const contactClean = contactInput.trim().toLowerCase().replace(/\s+/g, '');

    if (!refClean || !contactClean) {
      setLookupError('Enter both your reference number and registered phone number or email.');
      return;
    }

    if (supabaseEnabled) {
      setLookupLoading(true);
      try {
        const results = await lookupAppointmentsInSupabase(refClean, contactInput.trim());
        const exactMatch = results.find((a) => a.referenceNumber.toUpperCase() === refClean) || results[0];
        if (!exactMatch) {
          setMatchedId(null);
          setPortalResults([]);
          setVerifiedCredentials(null);
          setLookupError(
            'No matching appointment found. Check your reference number and registered phone or email.'
          );
          return;
        }
        setLookupError('');
        setPortalResults(results);
        setVerifiedCredentials({ ref: refClean, contact: contactInput.trim() });
        setMatchedId(exactMatch.id);
        setEditPhone(exactMatch.phone);
        setEditEmail(exactMatch.email);
        setShowReschedule(false);
        setShowCancel(false);
        setShowEditContact(false);
      } catch (err) {
        setLookupError(
          err instanceof Error ? err.message : 'Unable to look up your appointment right now.'
        );
      } finally {
        setLookupLoading(false);
      }
      return;
    }

    const found = appointments.find(
      (a) =>
        a.referenceNumber.toUpperCase() === refClean &&
        (a.phone.replace(/\s+/g, '').toLowerCase() === contactClean ||
          a.email.toLowerCase() === contactClean)
    );

    if (!found) {
      setMatchedId(null);
      setLookupError(
        'No matching appointment found. Check your reference number and phone/email (sample lookup: BMC-2026-1041 / 08030001122).'
      );
      return;
    }

    setLookupError('');
    setMatchedId(found.id);
    setEditPhone(found.phone);
    setEditEmail(found.email);
    setShowReschedule(false);
    setShowCancel(false);
    setShowEditContact(false);
  };

  const refreshSupabaseLookup = async (ref: string, contact: string) => {
    const refreshed = await lookupAppointmentsInSupabase(ref, contact);
    setPortalResults(refreshed);
    const exactMatch = refreshed.find((a) => a.referenceNumber.toUpperCase() === ref) || refreshed[0];
    if (exactMatch) {
      setMatchedId(exactMatch.id);
      setEditPhone(exactMatch.phone);
      setEditEmail(exactMatch.email);
    }
  };

  const handleRescheduleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!matchedAppointment) return;
    if (resDate < todayISO()) return;
    setActionError('');
    if (supabaseEnabled) {
      if (!verifiedCredentials) return;
      setPortalActionLoading(true);
      try {
        await patientRequestRescheduleInSupabase(
          matchedAppointment.referenceNumber,
          verifiedCredentials.contact,
          resDate,
          resTime,
          resReason.trim()
        );
        await refreshSupabaseLookup(verifiedCredentials.ref, verifiedCredentials.contact);
        setShowReschedule(false);
        setResReason('');
        setActionSuccess('Reschedule request submitted. Reception will review and confirm.');
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not submit reschedule request.');
      } finally {
        setPortalActionLoading(false);
      }
      return;
    }
    onRequestReschedule(matchedAppointment.id, resDate, resTime, resReason.trim());
    setShowReschedule(false);
    setResReason('');
    setActionSuccess('Reschedule request submitted. Reception will review and confirm.');
  };

  const handleCancelSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!matchedAppointment) return;
    setActionError('');
    if (supabaseEnabled) {
      if (!verifiedCredentials) return;
      setPortalActionLoading(true);
      try {
        await patientRequestCancelInSupabase(
          matchedAppointment.referenceNumber,
          verifiedCredentials.contact,
          cancelReason.trim()
        );
        await refreshSupabaseLookup(verifiedCredentials.ref, verifiedCredentials.contact);
        setShowCancel(false);
        setCancelReason('');
        setActionSuccess('Cancellation request submitted to hospital reception.');
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not submit cancellation request.');
      } finally {
        setPortalActionLoading(false);
      }
      return;
    }
    onRequestCancel(matchedAppointment.id, cancelReason.trim());
    setShowCancel(false);
    setCancelReason('');
    setActionSuccess('Cancellation request submitted to hospital reception.');
  };

  const handleContactUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!matchedAppointment || !editPhone.trim() || !editEmail.trim()) return;
    setActionError('');
    if (supabaseEnabled) {
      if (!verifiedCredentials) return;
      setPortalActionLoading(true);
      try {
        const nextContact = verifiedCredentials.contact.includes('@')
          ? editEmail.trim()
          : editPhone.trim();
        await patientUpdateContactInSupabase(
          matchedAppointment.referenceNumber,
          verifiedCredentials.contact,
          editPhone.trim(),
          editEmail.trim()
        );
        setVerifiedCredentials({ ref: verifiedCredentials.ref, contact: nextContact });
        setContactInput(nextContact);
        await refreshSupabaseLookup(verifiedCredentials.ref, nextContact);
        setShowEditContact(false);
        setActionSuccess('Your contact details for this booking have been updated.');
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not update contact information.');
      } finally {
        setPortalActionLoading(false);
      }
      return;
    }
    onUpdateContact(matchedAppointment.id, editPhone.trim(), editEmail.trim());
    setShowEditContact(false);
    setActionSuccess('Your contact details for this booking have been updated.');
  };

  const filteredFaqs = faqs.filter((f) => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return true;
    return f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
  });

  const tabs: { id: ResourcesTab; label: string }[] = [
    { id: 'portal', label: 'Patient Portal' },
    { id: 'faqs', label: 'FAQs' },
    { id: 'articles', label: 'Health Education' },
    { id: 'policies', label: 'Policies' },
  ];

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#073F35] text-white py-14 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#C4A84A] tracking-wide mb-2">
            Patient Support
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold">Patient resources</h1>
          <p className="mt-3 text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
            Check your appointment status, request rescheduling, browse health education guides, or
            review hospital policies.
          </p>
        </div>
      </section>

      {/* Tabs Bar with Sliding Indicator */}
      <div className="border-b border-[#073F35]/10 bg-[#F0F8F5]/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto py-3">
          <SlidingTabs
            options={tabs}
            value={activeTab}
            onChange={onChangeTab}
            ariaLabel="Patient resources sections"
            containerClassName="inline-flex items-center gap-1.5 min-w-max"
            buttonClassName="px-4 py-2 rounded-lg text-sm font-medium"
            inactiveClassName="text-[#073F35] hover:bg-[#e2f1eb]/70"
            indicatorClassName="bg-[#073F35] shadow-sm"
          />
        </div>
      </div>

      <section className="py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* PATIENT PORTAL TAB */}
          {activeTab === 'portal' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#073F35]">
                    Check appointment status
                  </h2>
                  <p className="mt-2 text-sm text-[#4B5D59] leading-relaxed">
                    Enter your unique appointment reference number alongside the phone number or
                    email address used when booking.
                  </p>
                </div>

                <form
                  onSubmit={handleLookup}
                  className="bg-[#F0F8F5] rounded-2xl p-6 space-y-4 border border-[#073F35]/10"
                >
                  <div>
                    <label htmlFor="portal-ref" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                      Reference Number
                    </label>
                    <input
                      id="portal-ref"
                      type="text"
                      value={refInput}
                      onChange={(e) => setRefInput(e.target.value)}
                      placeholder="e.g. BMC-2026-1041"
                      className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#073F35]/20 text-sm font-mono uppercase focus:outline-none focus:border-[#075B59]"
                    />
                  </div>
                  <div>
                    <label htmlFor="portal-contact" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                      Registered Phone Number or Email
                    </label>
                    <input
                      id="portal-contact"
                      type="text"
                      value={contactInput}
                      onChange={(e) => setContactInput(e.target.value)}
                      placeholder="e.g. 08030001122"
                      className="w-full px-4 py-2.5 rounded-lg bg-white border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
                    />
                  </div>
                  {lookupError && <p className="text-xs text-[#9F2D2D]">{lookupError}</p>}
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {lookupLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {lookupLoading ? 'Checking...' : 'Find My Appointment'}
                  </button>
                  {!supabaseEnabled && (
                    <p className="text-[11px] text-[#4B5D59] leading-relaxed">
                      Demo lookup: <span className="font-mono">BMC-2026-1041</span> with{' '}
                      <span className="font-mono">08030001122</span>.
                    </p>
                  )}
                </form>

                <div className="flex items-start gap-2.5 text-xs text-[#4B5D59] leading-relaxed">
                  <Lock className="w-4 h-4 text-[#937721] shrink-0 mt-0.5" />
                  <p>
                    {supabaseEnabled
                      ? 'For patient privacy, lookups verify your reference number alongside your registered phone or email through protected server functions.'
                      : 'For patient privacy, confidential medical records are never displayed online. This portal runs locally in your browser until Supabase is configured.'}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                {lookupLoading ? (
                  <div
                    className="bg-white rounded-2xl border border-[#073F35]/12 p-6 sm:p-8 space-y-6"
                    aria-busy="true"
                    aria-label="Looking up appointment details"
                  >
                    <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#073F35]/10">
                      <div className="space-y-2.5 flex-1">
                        <div className="h-3.5 w-32 rounded bmc-shimmer" />
                        <div className="h-7 w-56 rounded bmc-shimmer" />
                        <div className="h-4 w-44 rounded bmc-shimmer" />
                      </div>
                      <div className="h-6 w-28 rounded-full bmc-shimmer" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[1, 2, 3, 4].map((item) => (
                        <div key={item} className="space-y-2">
                          <div className="h-3 w-20 rounded bmc-shimmer" />
                          <div className="h-4 w-40 rounded bmc-shimmer" />
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2.5 pt-2">
                      <div className="h-9 w-36 rounded-lg bmc-shimmer" />
                      <div className="h-9 w-32 rounded-lg bmc-shimmer" />
                    </div>
                  </div>
                ) : !matchedAppointment ? (
                  <div className="rounded-2xl border border-dashed border-[#073F35]/25 p-10 sm:p-14 text-center space-y-4">
                    <CalendarClock className="w-10 h-10 text-[#C4A84A] mx-auto" strokeWidth={1.5} />
                    <h3 className="font-display text-2xl font-semibold text-[#073F35]">
                      Your booking details appear here
                    </h3>
                    <p className="text-sm text-[#4B5D59] max-w-md mx-auto leading-relaxed">
                      Once verified with your reference number and contact details, you can check
                      approval status, request a reschedule, request cancellation, or update your
                      phone and email.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('book')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#075B59] text-white text-sm font-semibold hover:bg-[#073F35] cursor-pointer"
                    >
                      Book New Appointment
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {actionSuccess && (
                      <div className="p-4 rounded-xl bg-[#F0F8F5] border border-[#075B59]/25 text-sm text-[#073F35]">
                        {actionSuccess}
                      </div>
                    )}
                    {actionError && (
                      <div className="p-4 rounded-xl bg-[#FDF2F2] border border-[#9F2D2D]/25 text-sm text-[#9F2D2D]">
                        {actionError}
                      </div>
                    )}

                    <div className="bg-white rounded-2xl border border-[#073F35]/15 p-6 sm:p-8 space-y-6">
                      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#073F35]/10">
                        <div>
                          <p className="font-mono text-xs text-[#937721] tabular-nums">
                            {matchedAppointment.referenceNumber}
                          </p>
                          <h3 className="font-display text-2xl font-semibold text-[#073F35] mt-1">
                            {matchedAppointment.patientName}
                          </h3>
                          <p className="text-sm text-[#4B5D59] mt-0.5">
                            {matchedAppointment.departmentName}
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-2 text-xs font-semibold">
                          <span
                            className={`w-2 h-2 rounded-full ${getStatusDotColor(matchedAppointment.status)}`}
                            aria-hidden="true"
                          />
                          <span className={getStatusColorClasses(matchedAppointment.status)}>
                            {getStatusLabel(matchedAppointment.status)}
                          </span>
                        </div>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <dt className="text-xs text-[#4B5D59]">Date & Time</dt>
                          <dd className="font-semibold text-[#073F35] tabular-nums mt-0.5">
                            {formatDateDisplay(matchedAppointment.appointmentDate)} ·{' '}
                            {matchedAppointment.appointmentTime}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#4B5D59]">Specialist</dt>
                          <dd className="font-semibold text-[#073F35] mt-0.5">
                            {matchedAppointment.doctorName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#4B5D59]">Appointment Type</dt>
                          <dd className="font-semibold text-[#073F35] mt-0.5">
                            {matchedAppointment.appointmentType}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#4B5D59]">Contact</dt>
                          <dd className="font-semibold text-[#073F35] mt-0.5 tabular-nums">
                            {matchedAppointment.phone} · {matchedAppointment.email}
                          </dd>
                        </div>
                      </dl>

                      {matchedAppointment.adminNotes && (
                        <div className="bg-[#F0F8F5] rounded-xl p-4 text-sm text-[#073F35]">
                          <p className="text-xs font-semibold text-[#937721] mb-1">
                            Note from Hospital Reception
                          </p>
                          <p>{matchedAppointment.adminNotes}</p>
                        </div>
                      )}

                      {matchedAppointment.status !== 'CANCELLED' &&
                        matchedAppointment.status !== 'COMPLETED' &&
                        matchedAppointment.status !== 'REJECTED' && (
                          <div className="flex flex-wrap gap-2.5 pt-2">
                            <button
                              type="button"
                              onClick={() => {
                                setShowReschedule((v) => !v);
                                setShowCancel(false);
                                setShowEditContact(false);
                              }}
                              className="px-4 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold hover:bg-[#075B59] cursor-pointer"
                            >
                              Request Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowEditContact((v) => !v);
                                setShowReschedule(false);
                                setShowCancel(false);
                              }}
                              className="px-4 py-2 rounded-lg border border-[#073F35]/25 text-[#073F35] text-xs font-semibold hover:bg-[#F0F8F5] cursor-pointer"
                            >
                              Update Contact Info
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowCancel((v) => !v);
                                setShowReschedule(false);
                                setShowEditContact(false);
                              }}
                              className="px-4 py-2 rounded-lg border border-[#9F2D2D]/30 text-[#9F2D2D] text-xs font-semibold hover:bg-red-50 cursor-pointer"
                            >
                              Request Cancellation
                            </button>
                          </div>
                        )}

                      {/* Reschedule Form */}
                      {showReschedule && (
                        <form
                          onSubmit={handleRescheduleSubmit}
                          className="pt-5 border-t border-[#073F35]/10 space-y-3"
                        >
                          <h4 className="text-sm font-semibold text-[#073F35] font-sans">
                            Request new date & time
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="date"
                              min={todayISO()}
                              value={resDate}
                              onChange={(e) => setResDate(e.target.value)}
                              required
                              className="px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm tabular-nums"
                            />
                            <select
                              value={resTime}
                              onChange={(e) => setResTime(e.target.value)}
                              className="px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm bg-white tabular-nums"
                            >
                              {DEFAULT_TIME_SLOTS.map((slot) => (
                                <option key={slot} value={slot}>
                                  {slot}
                                </option>
                              ))}
                            </select>
                          </div>
                          <input
                            type="text"
                            value={resReason}
                            onChange={(e) => setResReason(e.target.value)}
                            placeholder="Brief reason (optional)"
                            className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                          />
                          <button
                            type="submit"
                            disabled={portalActionLoading}
                            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#075B59] text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                          >
                            {portalActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            Submit Reschedule Request
                          </button>
                        </form>
                      )}

                      {/* Cancel Form */}
                      {showCancel && (
                        <form
                          onSubmit={handleCancelSubmit}
                          className="pt-5 border-t border-[#073F35]/10 space-y-3"
                        >
                          <h4 className="text-sm font-semibold text-[#9F2D2D] font-sans">
                            Request appointment cancellation
                          </h4>
                          <input
                            type="text"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            placeholder="Reason for cancellation (optional)"
                            className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                          />
                          <button
                            type="submit"
                            disabled={portalActionLoading}
                            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#9F2D2D] text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                          >
                            {portalActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            Submit Cancellation Request
                          </button>
                        </form>
                      )}

                      {/* Edit Contact Info */}
                      {showEditContact && (
                        <form
                          onSubmit={handleContactUpdate}
                          className="pt-5 border-t border-[#073F35]/10 space-y-3"
                        >
                          <h4 className="text-sm font-semibold text-[#073F35] font-sans">
                            Update booking contact details
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="tel"
                              required
                              value={editPhone}
                              onChange={(e) => setEditPhone(e.target.value)}
                              className="px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm tabular-nums"
                            />
                            <input
                              type="email"
                              required
                              value={editEmail}
                              onChange={(e) => setEditEmail(e.target.value)}
                              className="px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={portalActionLoading}
                            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                          >
                            {portalActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            Save Contact Details
                          </button>
                        </form>
                      )}
                    </div>

                    {historyAppointments.length > 1 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-[#073F35] font-sans">
                          Appointment history for this contact
                        </h4>
                        <div className="divide-y divide-[#073F35]/10 border border-[#073F35]/12 rounded-xl overflow-hidden">
                          {historyAppointments.map((apt) => (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => setMatchedId(apt.id)}
                              className="w-full p-4 bg-white hover:bg-[#F0F8F5] flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
                            >
                              <div>
                                <p className="font-mono text-xs text-[#937721] tabular-nums">
                                  {apt.referenceNumber}
                                </p>
                                <p className="text-sm font-semibold text-[#073F35]">
                                  {apt.departmentName}
                                </p>
                                <p className="text-xs text-[#4B5D59] tabular-nums">
                                  {formatDateDisplay(apt.appointmentDate)} · {apt.appointmentTime}
                                </p>
                              </div>
                              <span className={`text-xs font-semibold ${getStatusColorClasses(apt.status)}`}>
                                {getStatusLabel(apt.status)}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FAQs TAB */}
          {activeTab === 'faqs' && (
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="font-display text-3xl font-semibold text-[#073F35]">
                  Frequently asked questions
                </h2>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-[#4B5D59] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={faqQuery}
                    onChange={(e) => setFaqQuery(e.target.value)}
                    placeholder="Search questions..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
                  />
                </div>
              </div>
              <div className="divide-y divide-[#073F35]/12 border-y border-[#073F35]/12">
                {filteredFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <div>
                          <p className="text-[11px] font-medium text-[#937721] mb-1">
                            {faq.category}
                          </p>
                          <p className="font-medium text-base text-[#073F35]">{faq.question}</p>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-[#937721] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-5 pr-8 text-sm text-[#4B5D59] leading-relaxed">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* HEALTH EDUCATION TAB */}
          {activeTab === 'articles' && (
            <div className="space-y-8">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-semibold text-[#073F35]">
                  Health education & patient guides
                </h2>
                <p className="mt-2 text-sm text-[#4B5D59]">
                  Educational guides prepared to support healthier visits. Content here is general
                  information and does not replace personalised medical consultation.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {articles.map((article) => (
                  <article
                    key={article.id}
                    className="bg-white rounded-xl border border-[#073F35]/12 overflow-hidden flex flex-col"
                  >
                    {article.image ? (
                      <div className="aspect-[16/10] bg-[#F0F8F5] overflow-hidden">
                        <SafeImage
                          src={article.image}
                          alt={article.title}
                          className="w-full h-full object-cover"
                          fallbackTitle={article.category}
                        />
                      </div>
                    ) : (
                      <div className="aspect-[16/10] bg-[#073F35] p-6 flex items-end">
                        <FileText className="w-6 h-6 text-[#C4A84A]" />
                      </div>
                    )}
                    <div className="p-6 flex flex-col flex-1">
                      <div className="text-xs text-[#4B5D59] flex items-center gap-2">
                        <span className="font-medium text-[#937721]">{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-semibold text-[#073F35]">
                        {article.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#4B5D59] leading-relaxed flex-1">
                        {article.summary}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(article)}
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#075B59] hover:text-[#073F35] cursor-pointer"
                      >
                        Read Full Guide
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* POLICIES TAB */}
          {activeTab === 'policies' && (
            <div className="max-w-3xl space-y-10">
              <div className="pt-4 border-t-2 border-[#C4A84A] space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#073F35]">
                  Privacy Policy
                </h2>
                <p className="text-sm text-[#4B5D59] leading-relaxed">
                  {settings.hospitalName} respects patient privacy and handles appointment requests
                  and contact messages strictly for scheduling, care coordination, and patient
                  communication.
                </p>
                <p className="text-sm text-[#4B5D59] leading-relaxed">
                  Online booking forms should never be used to transmit emergency distress calls or
                  sensitive clinical diagnostics. All medical records remain confidential inside the
                  hospital’s clinical governance framework.
                </p>
              </div>

              <div className="pt-4 border-t-2 border-[#C4A84A] space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#073F35]">
                  Terms & Conditions of Online Booking
                </h2>
                <ul className="space-y-2 text-sm text-[#4B5D59] list-disc pl-5 leading-relaxed">
                  <li>
                    Online appointment requests are marked <strong>PENDING</strong> until confirmed
                    by hospital reception staff.
                  </li>
                  <li>
                    Emergency cases take immediate clinical priority; please call{' '}
                    <strong className="tabular-nums">{settings.primaryPhone}</strong> or{' '}
                    <strong className="tabular-nums">{settings.secondaryPhone}</strong> for urgent
                    assistance.
                  </li>
                  <li>
                    Patients are encouraged to notify reception early if they need to reschedule or
                    cancel a confirmed visit.
                  </li>
                  <li>
                    {supabaseEnabled
                      ? 'Online booking records are stored in a protected Supabase PostgreSQL database with row-level security.'
                      : 'Current preview uses local browser storage until Supabase environment variables are configured.'}
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 animate-backdrop-enter"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-xl max-h-[85vh] overflow-y-auto space-y-5 animate-modal-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#937721]">
                  {selectedArticle.category} · {selectedArticle.readTime}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#073F35] mt-1">
                  {selectedArticle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="p-1.5 rounded-lg hover:bg-[#F0F8F5] text-[#4B5D59] cursor-pointer"
                aria-label="Close article"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4 text-sm sm:text-base text-[#394A47] leading-relaxed">
              {selectedArticle.content.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="pt-4 border-t border-[#073F35]/10 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#4B5D59]">
                General education only — consult a qualified clinician for medical advice.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedArticle(null);
                  onNavigate('book');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
              >
                Book Consultation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
