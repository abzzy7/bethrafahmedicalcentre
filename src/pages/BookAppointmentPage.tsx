import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Copy,
  Loader2,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  Appointment,
  AppointmentType,
  BookingPrefill,
  Department,
  Doctor,
  PageRoute,
  ResourcesTab,
  SiteSettings,
} from '../types';
import { DEFAULT_TIME_SLOTS } from '../data/seedData';
import { formatDateDisplay, todayISO } from '../utils/format';
import { fetchBookedSlots } from '../services/supabase';

interface BookAppointmentPageProps {
  settings: SiteSettings;
  departments: Department[];
  doctors: Doctor[];
  appointments: Appointment[];
  prefill?: BookingPrefill | null;
  supabaseEnabled?: boolean;
  onClearPrefill: () => void;
  onCreateAppointment: (
    data: Omit<
      Appointment,
      'id' | 'referenceNumber' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'
    >
  ) => Promise<Appointment> | Appointment;
  onNavigate: (route: PageRoute, tab?: ResourcesTab) => void;
}

const APPOINTMENT_TYPES: AppointmentType[] = [
  'Physical Consultation',
  'Follow-up Consultation',
  'Specialist Consultation',
];

export function BookAppointmentPage({
  settings,
  departments,
  doctors,
  appointments,
  prefill,
  supabaseEnabled = false,
  onClearPrefill,
  onCreateAppointment,
  onNavigate,
}: BookAppointmentPageProps) {
  const activeDepartments = useMemo(() => departments.filter((d) => d.active), [departments]);
  const activeDoctors = useMemo(() => doctors.filter((d) => d.active), [doctors]);

  const [patientName, setPatientName] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Prefer not to say'>('Female');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [departmentId, setDepartmentId] = useState(activeDepartments[0]?.id ?? '');
  const [doctorId, setDoctorId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [appointmentTime, setAppointmentTime] = useState('');
  const [appointmentType, setAppointmentType] = useState<AppointmentType>('Physical Consultation');
  const [healthConcern, setHealthConcern] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [remoteBookedSlots, setRemoteBookedSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Appointment | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    if (prefill) {
      if (prefill.departmentId) setDepartmentId(prefill.departmentId);
      if (prefill.doctorId) setDoctorId(prefill.doctorId);
      onClearPrefill();
    }
  }, [prefill, onClearPrefill]);

  // Keep department selection valid after Supabase catalog finishes loading
  useEffect(() => {
    if (!departmentId && activeDepartments[0]?.id) {
      setDepartmentId(activeDepartments[0].id);
    }
  }, [activeDepartments, departmentId]);

  // Load real-time booked slots from Supabase when configured
  useEffect(() => {
    if (!supabaseEnabled || !appointmentDate || !departmentId) {
      setRemoteBookedSlots([]);
      return;
    }
    let cancelled = false;
    setSlotsLoading(true);
    fetchBookedSlots(appointmentDate, departmentId, doctorId)
      .then((slots) => {
        if (!cancelled) setRemoteBookedSlots(slots);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [supabaseEnabled, appointmentDate, departmentId, doctorId]);

  const departmentDoctors = useMemo(
    () => activeDoctors.filter((d) => d.departmentId === departmentId),
    [activeDoctors, departmentId]
  );

  const selectedDoctor = activeDoctors.find((d) => d.id === doctorId);
  const selectedDepartment = activeDepartments.find((d) => d.id === departmentId);

  const candidateSlots = useMemo(() => {
    if (selectedDoctor && selectedDoctor.availableSlots.length > 0) {
      return selectedDoctor.availableSlots;
    }
    return DEFAULT_TIME_SLOTS;
  }, [selectedDoctor]);

  // Identify unavailable slots from Supabase RPC (live) or local bookings (preview mode)
  const unavailableSlots = useMemo(() => {
    if (!appointmentDate || !departmentId) return new Set<string>();
    const blocked = new Set<string>();
    if (supabaseEnabled) {
      remoteBookedSlots.forEach((slot) => blocked.add(slot));
      return blocked;
    }
    appointments.forEach((apt) => {
      if (apt.status === 'CANCELLED' || apt.status === 'REJECTED') return;
      if (apt.appointmentDate !== appointmentDate) return;
      if (doctorId) {
        if (apt.doctorId === doctorId) blocked.add(apt.appointmentTime);
      } else if (apt.departmentId === departmentId && !apt.doctorId) {
        blocked.add(apt.appointmentTime);
      }
    });
    return blocked;
  }, [supabaseEnabled, remoteBookedSlots, appointments, appointmentDate, departmentId, doctorId]);

  const minDate = todayISO();

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (patientName.trim().length < 3) nextErrors.patientName = 'Enter the patient’s full name.';
    if (!dateOfBirth) {
      nextErrors.dateOfBirth = 'Select date of birth.';
    } else if (dateOfBirth > minDate) {
      nextErrors.dateOfBirth = 'Date of birth cannot be in the future.';
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
      nextErrors.phone = 'Enter a valid phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!departmentId) nextErrors.departmentId = 'Select a medical department.';
    if (!appointmentDate) {
      nextErrors.appointmentDate = 'Choose a preferred date.';
    } else if (appointmentDate < minDate) {
      nextErrors.appointmentDate = 'Appointment date cannot be in the past.';
    }
    if (!appointmentTime) {
      nextErrors.appointmentTime = 'Select an available time slot.';
    } else if (unavailableSlots.has(appointmentTime)) {
      nextErrors.appointmentTime = 'This time slot has already been requested. Pick another time.';
    }
    if (healthConcern.trim().length < 8) {
      nextErrors.healthConcern = 'Provide a brief description of your health concern (min 8 characters).';
    }
    if (!consentAccepted) {
      nextErrors.consentAccepted = 'Please accept the hospital privacy policy to proceed.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const created = await onCreateAppointment({
        patientName: patientName.trim(),
        gender,
        dateOfBirth,
        phone: phone.trim(),
        email: email.trim(),
        departmentId,
        departmentName: selectedDepartment?.name || 'General Consultation',
        doctorId: selectedDoctor?.id || '',
        doctorName: selectedDoctor?.name || 'First Available Specialist',
        appointmentDate,
        appointmentTime,
        appointmentType,
        healthConcern: healthConcern.trim(),
        additionalInfo: additionalInfo.trim(),
        consentAccepted,
      });

      setConfirmedBooking(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not submit your booking request. Please try again.';
      setSubmitError(message);
      if (supabaseEnabled && appointmentDate && departmentId) {
        fetchBookedSlots(appointmentDate, departmentId, doctorId).then(setRemoteBookedSlots);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRef = async () => {
    if (!confirmedBooking) return;
    try {
      await navigator.clipboard.writeText(confirmedBooking.referenceNumber);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // ignore clipboard errors inside restricted iframes
    }
  };

  const handleBookAnother = () => {
    setConfirmedBooking(null);
    setPatientName('');
    setDateOfBirth('');
    setPhone('');
    setEmail('');
    setHealthConcern('');
    setAdditionalInfo('');
    setAppointmentTime('');
    setConsentAccepted(false);
    setErrors({});
  };

  if (confirmedBooking) {
    return (
      <div className="bg-[#F0F8F5] min-h-[75vh] py-12 lg:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-2xl border border-[#073F35]/12 p-6 sm:p-10 space-y-6 animate-modal-enter">
            <div className="flex items-start gap-4">
              <div className="relative w-14 h-14 rounded-full bg-[#F0F8F5] flex items-center justify-center shrink-0">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[#075B59]/15 bmc-confirm-halo"
                />
                <svg
                  viewBox="0 0 52 52"
                  className="w-11 h-11 relative z-10"
                  aria-hidden="true"
                >
                  <circle
                    cx="26"
                    cy="26"
                    r="24"
                    fill="none"
                    stroke="#075B59"
                    strokeWidth="2.5"
                    className="bmc-check-circle"
                  />
                  <path
                    fill="none"
                    stroke="#073F35"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14.5 27.5l7.5 7.5 15.5-16"
                    className="bmc-check-mark"
                  />
                </svg>
              </div>
              <div className="hero-enter delay-2">
                <p className="text-xs font-semibold text-[#937721]">Status: Pending Approval</p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#073F35] mt-1">
                  Appointment request submitted
                </h1>
                <p className="text-sm text-[#4B5D59] mt-2 leading-relaxed">
                  Thank you, <strong className="text-[#073F35]">{confirmedBooking.patientName}</strong>.
                  Your request has been saved as <strong>PENDING</strong>. Our reception team will
                  review availability and contact you to confirm your slot.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#073F35] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hero-enter delay-4">
              <div>
                <p className="text-xs text-[#C4A84A]">Appointment Reference Number</p>
                <p className="font-mono text-2xl font-medium tracking-wider tabular-nums mt-0.5">
                  {confirmedBooking.referenceNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyRef}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors cursor-pointer self-start sm:self-auto"
              >
                {copiedRef ? <Check className="w-4 h-4 text-[#C4A84A]" /> : <Copy className="w-4 h-4" />}
                {copiedRef ? 'Copied' : 'Copy Reference'}
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm border-y border-[#073F35]/10 py-6">
              <div>
                <dt className="text-xs text-[#4B5D59]">Department</dt>
                <dd className="font-semibold text-[#073F35] mt-0.5">{confirmedBooking.departmentName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5D59]">Preferred Doctor</dt>
                <dd className="font-semibold text-[#073F35] mt-0.5">{confirmedBooking.doctorName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5D59]">Preferred Date</dt>
                <dd className="font-semibold text-[#073F35] mt-0.5 tabular-nums">
                  {formatDateDisplay(confirmedBooking.appointmentDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5D59]">Preferred Time</dt>
                <dd className="font-semibold text-[#073F35] mt-0.5 tabular-nums">
                  {confirmedBooking.appointmentTime}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5D59]">Appointment Type</dt>
                <dd className="font-semibold text-[#073F35] mt-0.5">{confirmedBooking.appointmentType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5D59]">Contact Phone</dt>
                <dd className="font-semibold text-[#073F35] mt-0.5 tabular-nums">
                  {confirmedBooking.phone}
                </dd>
              </div>
            </dl>

            <div className="bg-[#F7F3E4] rounded-xl p-4 text-xs text-[#5E4A0F] leading-relaxed">
              <strong>Important notice:</strong> This appointment is not yet confirmed until approved
              by hospital staff. For urgent concerns, call{' '}
              <strong className="tabular-nums">{settings.primaryPhone}</strong> or{' '}
              <strong className="tabular-nums">{settings.secondaryPhone}</strong>.{' '}
              {supabaseEnabled
                ? 'Your booking request is securely saved in our appointment database.'
                : '(Note: records are currently saved locally in this browser until Supabase environment variables are configured.)'}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#073F35]/25 text-[#073F35] text-sm font-semibold hover:bg-[#F0F8F5] transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Summary
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resources', 'portal')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] transition-colors cursor-pointer"
              >
                Track in Patient Portal
              </button>
              <button
                type="button"
                onClick={handleBookAnother}
                className="text-sm font-medium text-[#075B59] hover:text-[#073F35] px-2 py-2 cursor-pointer"
              >
                Book Another
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F0F8F5]/60 min-h-[80vh]">
      <section className="bg-[#073F35] text-white py-12 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#C4A84A] tracking-wide mb-2">
            Online Scheduling
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold max-w-3xl">
            Book an appointment
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
            Request your consultation below without visiting the hospital first. All new bookings
            start as <strong>PENDING</strong> until confirmed by our staff.
          </p>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Booking Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 bg-white rounded-2xl border border-[#073F35]/12 p-6 sm:p-8 space-y-8"
          >
            {/* Step 1: Patient Details */}
            <div className="space-y-5">
              <div className="pb-3 border-b border-[#C4A84A]/60">
                <h2 className="font-display text-xl font-semibold text-[#073F35]">
                  1. Patient information
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label htmlFor="bk-name" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Patient’s Full Name *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Enter full name as on ID"
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
                  />
                  {errors.patientName && (
                    <p className="mt-1 text-xs text-[#9F2D2D] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.patientName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="bk-gender" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Gender *
                  </label>
                  <select
                    id="bk-gender"
                    value={gender}
                    onChange={(e) =>
                      setGender(e.target.value as 'Female' | 'Male' | 'Prefer not to say')
                    }
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm bg-white focus:outline-none focus:border-[#075B59]"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="bk-dob" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Date of Birth *
                  </label>
                  <input
                    id="bk-dob"
                    type="date"
                    max={minDate}
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm tabular-nums focus:outline-none focus:border-[#075B59]"
                  />
                  {errors.dateOfBirth && (
                    <p className="mt-1 text-xs text-[#9F2D2D]">{errors.dateOfBirth}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="bk-phone" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0803 000 0000"
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm tabular-nums focus:outline-none focus:border-[#075B59]"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-[#9F2D2D]">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="bk-email" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#9F2D2D]">{errors.email}</p>}
                </div>
              </div>
            </div>

            {/* Step 2: Department & Schedule */}
            <div className="space-y-5">
              <div className="pb-3 border-b border-[#C4A84A]/60">
                <h2 className="font-display text-xl font-semibold text-[#073F35]">
                  2. Consultation & schedule
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="bk-dept" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Preferred Medical Department *
                  </label>
                  <select
                    id="bk-dept"
                    value={departmentId}
                    onChange={(e) => {
                      setDepartmentId(e.target.value);
                      setDoctorId('');
                      setAppointmentTime('');
                    }}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm bg-white focus:outline-none focus:border-[#075B59]"
                  >
                    {activeDepartments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  {errors.departmentId && (
                    <p className="mt-1 text-xs text-[#9F2D2D]">{errors.departmentId}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="bk-doc" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Preferred Doctor (optional)
                  </label>
                  <select
                    id="bk-doc"
                    value={doctorId}
                    onChange={(e) => {
                      setDoctorId(e.target.value);
                      setAppointmentTime('');
                    }}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm bg-white focus:outline-none focus:border-[#075B59]"
                  >
                    <option value="">First available specialist</option>
                    {departmentDoctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="bk-date" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Preferred Appointment Date *
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    min={minDate}
                    value={appointmentDate}
                    onChange={(e) => {
                      setAppointmentDate(e.target.value);
                      setAppointmentTime('');
                    }}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm tabular-nums focus:outline-none focus:border-[#075B59]"
                  />
                  {errors.appointmentDate && (
                    <p className="mt-1 text-xs text-[#9F2D2D]">{errors.appointmentDate}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="bk-type" className="block text-sm font-medium text-[#073F35] mb-1.5">
                    Appointment Type *
                  </label>
                  <select
                    id="bk-type"
                    value={appointmentType}
                    onChange={(e) => setAppointmentType(e.target.value as AppointmentType)}
                    className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm bg-white focus:outline-none focus:border-[#075B59]"
                  >
                    {APPOINTMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Interactive Time Slot Picker */}
              <div>
                <p className="block text-sm font-medium text-[#073F35] mb-2">
                  Preferred Appointment Time *
                </p>
                {slotsLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" aria-busy="true" aria-label="Loading available time slots">
                    {candidateSlots.map((slot) => (
                      <div
                        key={slot}
                        className="h-10 rounded-lg bmc-shimmer border border-[#073F35]/8"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {candidateSlots.map((slot) => {
                      const isBooked = unavailableSlots.has(slot);
                      const isSelected = appointmentTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setAppointmentTime(slot)}
                          className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium tabular-nums border transition-colors ${
                            isBooked
                              ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                              : isSelected
                                ? 'bg-[#073F35] border-[#073F35] text-white cursor-pointer'
                                : 'bg-white border-[#073F35]/20 text-[#073F35] hover:bg-[#F0F8F5] cursor-pointer'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                )}
                {slotsLoading && (
                  <p className="mt-2 text-xs text-[#4B5D59] flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#075B59]" />
                    Checking live slot availability...
                  </p>
                )}
                {!slotsLoading && unavailableSlots.size > 0 && (
                  <p className="mt-2 text-xs text-[#4B5D59]">
                    Crossed-out slots already have a pending or confirmed request on this date.
                  </p>
                )}
                {errors.appointmentTime && (
                  <p className="mt-1.5 text-xs text-[#9F2D2D] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.appointmentTime}
                  </p>
                )}
              </div>
            </div>

            {/* Step 3: Health Concern */}
            <div className="space-y-5">
              <div className="pb-3 border-b border-[#C4A84A]/60">
                <h2 className="font-display text-xl font-semibold text-[#073F35]">
                  3. Reason for visit
                </h2>
              </div>

              <div>
                <label htmlFor="bk-concern" className="block text-sm font-medium text-[#073F35] mb-1.5">
                  Brief Description of Health Concern *
                </label>
                <textarea
                  id="bk-concern"
                  rows={4}
                  value={healthConcern}
                  onChange={(e) => setHealthConcern(e.target.value)}
                  placeholder="Share symptoms, reason for check-up, or referral details briefly..."
                  className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59] resize-y"
                />
                {errors.healthConcern && (
                  <p className="mt-1 text-xs text-[#9F2D2D]">{errors.healthConcern}</p>
                )}
              </div>

              <div>
                <label htmlFor="bk-extra" className="block text-sm font-medium text-[#073F35] mb-1.5">
                  Additional Information (optional)
                </label>
                <textarea
                  id="bk-extra"
                  rows={2}
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Allergies, accessibility preferences, or best time for reception to call..."
                  className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59] resize-y"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#073F35] shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-[#4B5D59] leading-relaxed">
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={() => setShowPrivacyModal(true)}
                      className="font-semibold text-[#073F35] underline underline-offset-2 hover:text-[#075B59] cursor-pointer"
                    >
                      Hospital Privacy Policy
                    </button>{' '}
                    and understand that this online request remains <strong>PENDING</strong> until
                    confirmed by Bethrafah Medical Centre staff.
                  </span>
                </label>
                {errors.consentAccepted && (
                  <p className="mt-1.5 text-xs text-[#9F2D2D]">{errors.consentAccepted}</p>
                )}
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl bg-[#FDF2F2] border border-[#9F2D2D]/25 px-4 py-3 text-xs sm:text-sm text-[#9F2D2D] flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#4B5D59]">
                {supabaseEnabled
                  ? 'Requests are saved securely to our live appointment database.'
                  : 'Note: Stored locally in your browser until Supabase is configured.'}
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Submitting Request...' : 'Submit Appointment Request'}
              </button>
            </div>
          </form>

          {/* Helpful Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl border border-[#073F35]/12 p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#073F35]">
                How booking works
              </h3>
              <ol className="space-y-3 text-sm text-[#4B5D59]">
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs text-[#937721] font-medium mt-0.5 tabular-nums">
                    01
                  </span>
                  <span>Choose your preferred department, specialist, date, and open time slot.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs text-[#937721] font-medium mt-0.5 tabular-nums">
                    02
                  </span>
                  <span>Receive a unique appointment reference number with status PENDING.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs text-[#937721] font-medium mt-0.5 tabular-nums">
                    03
                  </span>
                  <span>Our reception team reviews and confirms your appointment directly.</span>
                </li>
              </ol>
            </div>

            <div className="bg-[#073F35] text-white rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#C4A84A]">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="font-display text-lg font-semibold text-white">Need urgent care?</h3>
              </div>
              <p className="text-sm text-white/85 leading-relaxed">
                For medical emergencies, do not wait for an online confirmation. Call our hospital
                lines directly:
              </p>
              <div className="space-y-2 text-sm font-semibold tabular-nums">
                <a
                  href={`tel:${settings.primaryPhone}`}
                  className="block py-2.5 px-4 rounded-lg bg-white/10 hover:bg-white/20 text-center transition-colors"
                >
                  Call {settings.primaryPhone}
                </a>
                <a
                  href={`tel:${settings.secondaryPhone}`}
                  className="block py-2.5 px-4 rounded-lg bg-white/10 hover:bg-white/20 text-center transition-colors"
                >
                  Call {settings.secondaryPhone}
                </a>
              </div>
              <div className="pt-2 border-t border-white/15 text-xs text-white/75 space-y-1">
                <p className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C4A84A]" />
                  <span>{settings.openingHoursOutpatient}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C4A84A]" />
                  <span>{settings.openingHoursEmergency}</span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 animate-backdrop-enter"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          onClick={() => setShowPrivacyModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto animate-modal-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="privacy-modal-title" className="font-display text-2xl font-semibold text-[#073F35]">
                Privacy policy notice
              </h2>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#F0F8F5] text-[#4B5D59] cursor-pointer"
                aria-label="Close privacy policy"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#4B5D59] leading-relaxed">
              Bethrafah Medical Centre collects appointment details solely to coordinate your
              consultation request, verify availability, and contact you regarding scheduling
              updates.
            </p>
            <p className="text-sm text-[#4B5D59] leading-relaxed">
              Please avoid entering sensitive confidential diagnostic history into unauthenticated
              online forms — detailed clinical history is taken privately during your in-person
              consultation.
            </p>
            <p className="text-xs text-[#4B5D59] bg-[#F0F8F5] p-3 rounded-lg">
              {supabaseEnabled
                ? 'Current deployment mode: Secure Supabase PostgreSQL database with row-level security is active.'
                : 'Current deployment mode: Local browser storage preview is active until Supabase environment variables are added.'}
            </p>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(false)}
              className="w-full py-2.5 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
