import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarDays,
  Check,
  Download,
  FileEdit,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import {
  Announcement,
  Appointment,
  AppointmentStatus,
  ContactMessage,
  Department,
  Doctor,
  HospitalStore,
  PageRoute,
  SiteSettings,
} from '../types';
import { DEFAULT_TIME_SLOTS } from '../data/seedData';
import {
  formatDateDisplay,
  formatDateTimeDisplay,
  getStatusColorClasses,
  getStatusDotColor,
  getStatusLabel,
  sanitizeCsvCell,
  todayISO,
} from '../utils/format';
import { DoctorAvatar } from '../components/DoctorAvatar';

interface AdminDashboardPageProps {
  store: HospitalStore;
  supabaseEnabled?: boolean;
  staffSessionEmail?: string | null;
  adminDataError?: string;
  onSignInStaff?: (email: string, password: string) => Promise<void>;
  onSignOutStaff?: () => Promise<void>;
  onUpdateAppointment: (id: string, patch: Partial<Appointment>) => Promise<void> | void;
  onAddDoctor: (doc: Omit<Doctor, 'id'>) => Promise<void> | void;
  onUpdateDoctor: (id: string, patch: Partial<Doctor>) => Promise<void> | void;
  onDeleteDoctor: (id: string) => Promise<void> | void;
  onAddDepartment: (dept: Omit<Department, 'id'>) => Promise<void> | void;
  onUpdateDepartment: (id: string, patch: Partial<Department>) => Promise<void> | void;
  onUpdateMessageStatus: (id: string, status: ContactMessage['status']) => Promise<void> | void;
  onDeleteMessage: (id: string) => Promise<void> | void;
  onUpdateSettings: (patch: Partial<SiteSettings>) => Promise<void> | void;
  onAddAnnouncement: (ann: Omit<Announcement, 'id' | 'createdAt'>) => Promise<void> | void;
  onToggleAnnouncement: (id: string) => Promise<void> | void;
  onDeleteAnnouncement: (id: string) => Promise<void> | void;
  onResetDemoData: () => void;
  onNavigate: (route: PageRoute) => void;
}

type AdminTab = 'overview' | 'appointments' | 'doctors' | 'departments' | 'messages' | 'content';

const ADMIN_PASSCODE_DEMO = 'bethrafah2026';
const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function AdminDashboardPage({
  store,
  supabaseEnabled = false,
  staffSessionEmail = null,
  adminDataError = '',
  onSignInStaff,
  onSignOutStaff,
  onUpdateAppointment,
  onAddDoctor,
  onUpdateDoctor,
  onDeleteDoctor,
  onAddDepartment,
  onUpdateDepartment,
  onUpdateMessageStatus,
  onDeleteMessage,
  onUpdateSettings,
  onAddAnnouncement,
  onToggleAnnouncement,
  onDeleteAnnouncement,
  onResetDemoData,
  onNavigate,
}: AdminDashboardPageProps) {
  const [localAuthenticated, setLocalAuthenticated] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [actionError, setActionError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const authenticated = supabaseEnabled ? Boolean(staffSessionEmail) : localAuthenticated;

  const runAction = async (fn: () => Promise<void> | void, fallbackMsg: string) => {
    setActionError('');
    try {
      await fn();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : fallbackMsg);
    }
  };

  // Appointments filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [docFilter, setDocFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [rescheduleDateDraft, setRescheduleDateDraft] = useState('');
  const [rescheduleTimeDraft, setRescheduleTimeDraft] = useState('');

  // Doctor modal state
  const [showDocModal, setShowDocModal] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docName, setDocName] = useState('');
  const [docDeptId, setDocDeptId] = useState(store.departments[0]?.id ?? '');
  const [docDesignation, setDocDesignation] = useState('');
  const [docBio, setDocBio] = useState('');
  const [docPhoto, setDocPhoto] = useState('');
  const [docDays, setDocDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const [docSlots, setDocSlots] = useState<string[]>(['09:30 AM', '11:30 AM', '02:00 PM']);
  const [docPhotoError, setDocPhotoError] = useState('');

  // Department modal state
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [deptName, setDeptName] = useState('');
  const [deptShort, setDeptShort] = useState('');
  const [deptFull, setDeptFull] = useState('');
  const [deptExpect, setDeptExpect] = useState('');
  const [deptDuration, setDeptDuration] = useState(30);

  // Settings & Announcements
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(store.settings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setSettingsDraft(store.settings);
  }, [store.settings]);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annCategory, setAnnCategory] = useState<Announcement['category']>('Clinic Notice');

  const today = todayISO();

  const stats = useMemo(() => {
    const all = store.appointments;
    return {
      total: all.length,
      pending: all.filter(
        (a) =>
          a.status === 'PENDING' ||
          a.status === 'RESCHEDULE_REQUESTED' ||
          a.status === 'CANCEL_REQUESTED'
      ).length,
      confirmed: all.filter((a) => a.status === 'CONFIRMED').length,
      cancelled: all.filter((a) => a.status === 'CANCELLED' || a.status === 'REJECTED').length,
      todayCount: all.filter(
        (a) =>
          a.appointmentDate === today &&
          a.status !== 'CANCELLED' &&
          a.status !== 'REJECTED'
      ).length,
      upcoming: all.filter(
        (a) =>
          a.appointmentDate >= today &&
          (a.status === 'CONFIRMED' || a.status === 'PENDING')
      ).length,
      unreadMessages: store.messages.filter((m) => m.status === 'NEW').length,
    };
  }, [store.appointments, store.messages, today]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return store.appointments.filter((a) => {
      if (q) {
        const hit =
          a.patientName.toLowerCase().includes(q) ||
          a.referenceNumber.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (deptFilter !== 'ALL' && a.departmentId !== deptFilter) return false;
      if (docFilter !== 'ALL' && a.doctorId !== docFilter) return false;
      if (dateFilter && a.appointmentDate !== dateFilter) return false;
      return true;
    });
  }, [store.appointments, searchQuery, statusFilter, deptFilter, docFilter, dateFilter]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (supabaseEnabled) {
      if (!emailInput.trim() || !passcodeInput) {
        setAuthError('Enter your staff email address and password.');
        return;
      }
      if (!onSignInStaff) return;
      setAuthLoading(true);
      try {
        await onSignInStaff(emailInput.trim(), passcodeInput);
        setPasscodeInput('');
      } catch (err) {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Unable to sign in. Confirm your staff account exists in Supabase Auth.'
        );
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (passcodeInput.trim() === ADMIN_PASSCODE_DEMO) {
      setLocalAuthenticated(true);
      setAuthError('');
      setPasscodeInput('');
    } else {
      setAuthError('Invalid demo staff passcode. Use bethrafah2026 to inspect the local dashboard.');
    }
  };

  const handleSignOut = async () => {
    setActionError('');
    if (supabaseEnabled && onSignOutStaff) {
      await onSignOutStaff();
    } else {
      setLocalAuthenticated(false);
    }
  };

  const openAppointmentEditor = (apt: Appointment) => {
    setEditingApt(apt);
    setNoteDraft(apt.adminNotes || '');
    setRescheduleDateDraft(apt.requestedRescheduleDate || apt.appointmentDate);
    setRescheduleTimeDraft(apt.requestedRescheduleTime || apt.appointmentTime);
  };

  const handleSaveAptDetails = async (statusOverride?: AppointmentStatus) => {
    if (!editingApt) return;
    await runAction(
      () =>
        onUpdateAppointment(editingApt.id, {
          adminNotes: noteDraft.trim(),
          appointmentDate: rescheduleDateDraft,
          appointmentTime: rescheduleTimeDraft,
          ...(statusOverride ? { status: statusOverride } : {}),
        }),
      'Could not update appointment.'
    );
    setEditingApt(null);
  };

  const exportAppointmentsCsv = () => {
    const headers = [
      'Reference',
      'Patient Name',
      'Phone',
      'Email',
      'Department',
      'Doctor',
      'Date',
      'Time',
      'Type',
      'Status',
      'Notes',
    ];
    const rows = filteredAppointments.map((a) =>
      [
        a.referenceNumber,
        a.patientName,
        a.phone,
        a.email,
        a.departmentName,
        a.doctorName,
        a.appointmentDate,
        a.appointmentTime,
        a.appointmentType,
        a.status,
        a.adminNotes,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bethrafah-appointments-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Doctor modal helpers
  const openNewDoctor = () => {
    setEditingDocId(null);
    setDocName('');
    setDocDeptId(store.departments[0]?.id ?? '');
    setDocDesignation('');
    setDocBio('');
    setDocPhoto('');
    setDocDays(['Mon', 'Wed', 'Fri']);
    setDocSlots(['09:30 AM', '11:30 AM', '02:00 PM']);
    setDocPhotoError('');
    setShowDocModal(true);
  };

  const openEditDoctor = (doc: Doctor) => {
    setEditingDocId(doc.id);
    setDocName(doc.name);
    setDocDeptId(doc.departmentId);
    setDocDesignation(doc.designation);
    setDocBio(doc.bio);
    setDocPhoto(doc.photoUrl);
    setDocDays(doc.availableDays);
    setDocSlots(doc.availableSlots);
    setDocPhotoError('');
    setShowDocModal(true);
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_200_000) {
      setDocPhotoError('Image must be under 1.2 MB.');
      return;
    }
    setDocPhotoError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setDocPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDoctor = async (e: FormEvent) => {
    e.preventDefault();
    const dept = store.departments.find((d) => d.id === docDeptId);
    const payload: Omit<Doctor, 'id'> = {
      name: docName.trim(),
      departmentId: docDeptId,
      specialty: dept?.name || 'General Medicine',
      designation: docDesignation.trim() || 'Specialist Physician',
      bio: docBio.trim(),
      qualifications: 'Updated by Administrator',
      photoUrl: docPhoto,
      availableDays: docDays,
      availableSlots: docSlots.length > 0 ? docSlots : DEFAULT_TIME_SLOTS.slice(0, 4),
      active: true,
      isPlaceholder: false,
    };
    await runAction(
      () => (editingDocId ? onUpdateDoctor(editingDocId, payload) : onAddDoctor(payload)),
      'Could not save doctor profile.'
    );
    setShowDocModal(false);
  };

  // Department modal helpers
  const openNewDept = () => {
    setEditingDeptId(null);
    setDeptName('');
    setDeptShort('');
    setDeptFull('');
    setDeptExpect('Please arrive 15 minutes early with any previous medical reports.');
    setDeptDuration(30);
    setShowDeptModal(true);
  };

  const openEditDept = (dept: Department) => {
    setEditingDeptId(dept.id);
    setDeptName(dept.name);
    setDeptShort(dept.shortDescription);
    setDeptFull(dept.fullDescription);
    setDeptExpect(dept.whatToExpect);
    setDeptDuration(dept.defaultDurationMinutes);
    setShowDeptModal(true);
  };

  const handleSaveDept = async (e: FormEvent) => {
    e.preventDefault();
    await runAction(
      () =>
        editingDeptId
          ? onUpdateDepartment(editingDeptId, {
              name: deptName.trim(),
              shortDescription: deptShort.trim(),
              fullDescription: deptFull.trim() || deptShort.trim(),
              whatToExpect: deptExpect.trim(),
              defaultDurationMinutes: Number(deptDuration) || 30,
            })
          : onAddDepartment({
              name: deptName.trim(),
              shortDescription: deptShort.trim(),
              fullDescription: deptFull.trim() || deptShort.trim(),
              whatToExpect: deptExpect.trim(),
              benefits: ['Professional specialist consultation', 'Patient-centred follow-up guidance'],
              icon: 'Stethoscope',
              active: true,
              defaultDurationMinutes: Number(deptDuration) || 30,
            }),
      'Could not save department.'
    );
    setShowDeptModal(false);
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setActionError('');
    try {
      await onUpdateSettings(settingsDraft);
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2500);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not save site details.');
    }
  };

  const handleCreateAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    await runAction(
      async () => {
        await onAddAnnouncement({
          title: annTitle.trim(),
          message: annMessage.trim(),
          category: annCategory,
          active: true,
        });
        setAnnTitle('');
        setAnnMessage('');
      },
      'Could not publish announcement.'
    );
  };

  if (!authenticated) {
    return (
      <div className="bg-[#F0F8F5] min-h-[75vh] py-16 px-4 flex items-center justify-center">
        <div className="bg-white rounded-2xl border border-[#073F35]/12 max-w-md w-full p-8 space-y-6">
          <div className="w-12 h-12 rounded-xl bg-[#073F35] text-[#C4A84A] flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#073F35]">
              Administrator dashboard
            </h1>
            <p className="mt-2 text-sm text-[#4B5D59] leading-relaxed">
              Manage appointment requests, doctors, departments, messages, and website content.
            </p>
          </div>
          {supabaseEnabled ? (
            <div className="rounded-xl bg-[#F0F8F5] border border-[#075B59]/20 p-4 text-xs text-[#073F35] leading-relaxed">
              <strong>Supabase Auth connected:</strong> Sign in with a staff email and password
              created in your Supabase Dashboard under <strong>Authentication → Users</strong>.
            </div>
          ) : (
            <div className="rounded-xl bg-[#F7F3E4] p-4 text-xs text-[#5E4A0F] leading-relaxed space-y-2">
              <p>
                <strong>Local preview mode:</strong> Add <span className="font-mono">VITE_SUPABASE_URL</span>{' '}
                and <span className="font-mono">VITE_SUPABASE_ANON_KEY</span> in Vercel (after
                running <span className="font-mono">supabase/schema.sql</span>) to enable live
                PostgreSQL sync and staff accounts.
              </p>
              <p>
                Demo passcode: <span className="font-mono font-semibold">{ADMIN_PASSCODE_DEMO}</span>
              </p>
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            {supabaseEnabled && (
              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                  Staff Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="staff@bethrafahmedical.com"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
                />
              </div>
            )}
            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#073F35] mb-1.5">
                {supabaseEnabled ? 'Password' : 'Staff Passcode'}
              </label>
              <input
                id="admin-pass"
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder={supabaseEnabled ? 'Enter password' : 'Enter passcode'}
                className="w-full px-4 py-2.5 rounded-lg border border-[#073F35]/20 text-sm focus:outline-none focus:border-[#075B59]"
              />
              {authError && <p className="mt-1.5 text-xs text-[#9F2D2D]">{authError}</p>}
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {authLoading ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full text-center text-xs font-medium text-[#4B5D59] hover:text-[#073F35] cursor-pointer"
          >
            Return to Public Website
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: CalendarDays, count: stats.pending },
    { id: 'doctors', label: 'Doctors', icon: UserCheck },
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'messages', label: 'Messages', icon: Mail, count: stats.unreadMessages },
    { id: 'content', label: 'Site Content', icon: FileEdit },
  ];

  return (
    <div className="bg-[#F0F8F5]/60 min-h-[85vh]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Connection Mode Notice */}
        <div
          className={`mb-6 rounded-xl px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            supabaseEnabled
              ? 'bg-[#F0F8F5] border border-[#075B59]/25 text-[#073F35]'
              : 'bg-[#F7F3E4] border border-[#C4A84A]/50 text-[#5E4A0F]'
          }`}
        >
          <span>
            {supabaseEnabled ? (
              <>
                <strong>Supabase Live Sync Active:</strong> Signed in as{' '}
                <span className="font-mono">{staffSessionEmail}</span>.
              </>
            ) : (
              <>
                <strong>Local Browser Storage Active:</strong> Changes save in this browser only.
                Configure <span className="font-mono">VITE_SUPABASE_URL</span> and{' '}
                <span className="font-mono">VITE_SUPABASE_ANON_KEY</span> in Vercel for live
                multi-device staff sync.
              </>
            )}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 font-semibold text-[#073F35] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {supabaseEnabled ? 'Sign Out' : 'Lock Dashboard'}
          </button>
        </div>

        {(adminDataError || actionError) && (
          <div className="mb-6 rounded-xl bg-[#FDF2F2] border border-[#9F2D2D]/25 px-4 py-3 text-xs text-[#9F2D2D] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{actionError || adminDataError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 xl:col-span-2 bg-white rounded-xl border border-[#073F35]/10 p-3 lg:sticky lg:top-[88px]">
            <div className="px-3 py-2 border-b border-[#073F35]/10 mb-2">
              <p className="font-display text-base font-semibold text-[#073F35]">Hospital Admin</p>
              <p className="text-[11px] text-[#4B5D59]">
                {supabaseEnabled ? 'Supabase Live' : 'Local Preview'}
              </p>
            </div>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {navItems.map(({ id, label, icon: Icon, count }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#073F35] text-white'
                        : 'text-[#394A47] hover:bg-[#F0F8F5]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      {label}
                    </span>
                    {count !== undefined && count > 0 && (
                      <span
                        className={`text-xs font-mono tabular-nums ${
                          active ? 'text-[#C4A84A]' : 'text-[#937721]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Workspace */}
          <main className="lg:col-span-9 xl:col-span-10 space-y-6 min-w-0">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#073F35]">
                    Dashboard overview
                  </h1>
                  <button
                    type="button"
                    onClick={() => setActiveTab('appointments')}
                    className="px-4 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold hover:bg-[#075B59] cursor-pointer"
                  >
                    Manage Appointments
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                  {[
                    { label: 'Total Requests', value: stats.total, color: 'text-[#073F35]' },
                    { label: 'Pending Action', value: stats.pending, color: 'text-[#937721]' },
                    { label: 'Confirmed', value: stats.confirmed, color: 'text-[#075B59]' },
                    { label: 'Cancelled / Declined', value: stats.cancelled, color: 'text-[#9F2D2D]' },
                    { label: 'Today', value: stats.todayCount, color: 'text-[#073F35]' },
                    { label: 'Upcoming', value: stats.upcoming, color: 'text-[#075B59]' },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-white rounded-xl border border-[#073F35]/10 p-4"
                    >
                      <p className="text-xs text-[#4B5D59]">{kpi.label}</p>
                      <p className={`mt-2 font-mono text-2xl font-medium tabular-nums ${kpi.color}`}>
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  {/* Pending Queue */}
                  <div className="xl:col-span-8 bg-white rounded-xl border border-[#073F35]/10 p-5 space-y-4">
                    <h2 className="font-display text-lg font-semibold text-[#073F35]">
                      Pending requests queue
                    </h2>
                    {store.appointments.filter(
                      (a) =>
                        a.status === 'PENDING' ||
                        a.status === 'RESCHEDULE_REQUESTED' ||
                        a.status === 'CANCEL_REQUESTED'
                    ).length === 0 ? (
                      <p className="text-sm text-[#4B5D59] py-6">
                        All appointment requests have been reviewed.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#073F35]/10">
                        {store.appointments
                          .filter(
                            (a) =>
                              a.status === 'PENDING' ||
                              a.status === 'RESCHEDULE_REQUESTED' ||
                              a.status === 'CANCEL_REQUESTED'
                          )
                          .slice(0, 6)
                          .map((apt) => (
                            <div
                              key={apt.id}
                              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#073F35]">
                                  {apt.patientName}{' '}
                                  <span className="font-mono text-xs font-normal text-[#937721]">
                                    · {apt.referenceNumber}
                                  </span>
                                </p>
                                <p className="text-xs text-[#4B5D59] mt-0.5 tabular-nums">
                                  {apt.departmentName} · {formatDateDisplay(apt.appointmentDate)}{' '}
                                  {apt.appointmentTime}
                                </p>
                                <p className={`text-xs font-medium mt-0.5 ${getStatusColorClasses(apt.status)}`}>
                                  {getStatusLabel(apt.status)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runAction(
                                      () =>
                                        onUpdateAppointment(apt.id, {
                                          status:
                                            apt.status === 'CANCEL_REQUESTED'
                                              ? 'CANCELLED'
                                              : 'CONFIRMED',
                                          ...(apt.status === 'RESCHEDULE_REQUESTED' &&
                                          apt.requestedRescheduleDate
                                            ? {
                                                appointmentDate: apt.requestedRescheduleDate,
                                                appointmentTime:
                                                  apt.requestedRescheduleTime ||
                                                  apt.appointmentTime,
                                              }
                                            : {}),
                                        }),
                                      'Could not approve appointment.'
                                    )
                                  }
                                  className="px-3 py-1.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold hover:bg-[#075B59] cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openAppointmentEditor(apt)}
                                  className="px-3 py-1.5 rounded-lg border border-[#073F35]/20 text-[#073F35] text-xs font-semibold hover:bg-[#F0F8F5] cursor-pointer"
                                >
                                  Review
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Recent Messages */}
                  <div className="xl:col-span-4 bg-white rounded-xl border border-[#073F35]/10 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-semibold text-[#073F35]">
                        Recent messages
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('messages')}
                        className="text-xs font-semibold text-[#075B59] cursor-pointer"
                      >
                        View all
                      </button>
                    </div>
                    {store.messages.length === 0 ? (
                      <p className="text-sm text-[#4B5D59]">No contact messages yet.</p>
                    ) : (
                      <div className="divide-y divide-[#073F35]/10">
                        {store.messages.slice(0, 4).map((m) => (
                          <div key={m.id} className="py-3 space-y-1">
                            <p className="text-sm font-semibold text-[#073F35] truncate">
                              {m.subject}
                            </p>
                            <p className="text-xs text-[#4B5D59]">
                              {m.name} · {m.status}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* APPOINTMENTS TAB */}
            {activeTab === 'appointments' && (
              <div className="bg-white rounded-xl border border-[#073F35]/10 p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-display text-2xl font-semibold text-[#073F35]">
                    Appointment management
                  </h1>
                  <button
                    type="button"
                    onClick={exportAppointmentsCsv}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#073F35]/20 text-xs font-semibold text-[#073F35] hover:bg-[#F0F8F5] cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export CSV
                  </button>
                </div>

                {/* Search & Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
                  <div className="relative xl:col-span-2">
                    <Search className="w-4 h-4 text-[#4B5D59] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search patient, reference, or phone..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#073F35]/20 text-xs"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#073F35]/20 text-xs bg-white"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PENDING">Pending Approval</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="RESCHEDULE_REQUESTED">Reschedule Requested</option>
                    <option value="CANCEL_REQUESTED">Cancel Requested</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="REJECTED">Declined</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#073F35]/20 text-xs bg-white"
                  >
                    <option value="ALL">All Departments</option>
                    {store.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    aria-label="Filter by date"
                    className="px-3 py-2 rounded-lg border border-[#073F35]/20 text-xs tabular-nums"
                  />
                </div>

                {/* Extra doctor filter inline */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5D59]">
                  <span className="tabular-nums">
                    Showing {filteredAppointments.length} of {store.appointments.length} records
                  </span>
                  <div className="flex items-center gap-2">
                    <label htmlFor="adm-doc-filter">Doctor:</label>
                    <select
                      id="adm-doc-filter"
                      value={docFilter}
                      onChange={(e) => setDocFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-md border border-[#073F35]/20 bg-white text-xs"
                    >
                      <option value="ALL">All Doctors</option>
                      {store.doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                    {(searchQuery || statusFilter !== 'ALL' || deptFilter !== 'ALL' || docFilter !== 'ALL' || dateFilter) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('ALL');
                          setDeptFilter('ALL');
                          setDocFilter('ALL');
                          setDateFilter('');
                        }}
                        className="text-[#075B59] font-semibold underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Data Table */}
                <div className="overflow-x-auto -mx-5 px-5">
                  <table className="w-full text-left border-collapse min-w-[820px]">
                    <thead>
                      <tr className="border-y border-[#073F35]/12 text-xs text-[#4B5D59]">
                        <th className="py-3 pr-4 font-semibold">Reference</th>
                        <th className="py-3 pr-4 font-semibold">Patient</th>
                        <th className="py-3 pr-4 font-semibold">Department / Doctor</th>
                        <th className="py-3 pr-4 font-semibold">Date & Time</th>
                        <th className="py-3 pr-4 font-semibold">Status</th>
                        <th className="py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#073F35]/8 text-xs">
                      {filteredAppointments.map((apt) => (
                        <tr key={apt.id} className="hover:bg-[#F0F8F5]/60 transition-colors">
                          <td className="py-3.5 pr-4 font-mono tabular-nums text-[#073F35] whitespace-nowrap">
                            {apt.referenceNumber}
                          </td>
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-[#073F35]">{apt.patientName}</p>
                            <p className="text-[#4B5D59] tabular-nums">{apt.phone}</p>
                          </td>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-[#142522]">{apt.departmentName}</p>
                            <p className="text-[#4B5D59]">{apt.doctorName}</p>
                          </td>
                          <td className="py-3.5 pr-4 tabular-nums whitespace-nowrap">
                            <p className="font-medium text-[#073F35]">
                              {formatDateDisplay(apt.appointmentDate)}
                            </p>
                            <p className="text-[#4B5D59]">{apt.appointmentTime}</p>
                          </td>
                          <td className="py-3.5 pr-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 font-semibold">
                              <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(apt.status)}`} />
                              <span className={getStatusColorClasses(apt.status)}>
                                {getStatusLabel(apt.status)}
                              </span>
                            </span>
                          </td>
                          <td className="py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {apt.status === 'PENDING' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runAction(
                                      () => onUpdateAppointment(apt.id, { status: 'CONFIRMED' }),
                                      'Could not confirm appointment.'
                                    )
                                  }
                                  className="px-2.5 py-1.5 rounded bg-[#073F35] text-white font-semibold hover:bg-[#075B59] cursor-pointer"
                                >
                                  Confirm
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => openAppointmentEditor(apt)}
                                className="px-2.5 py-1.5 rounded border border-[#073F35]/20 text-[#073F35] font-semibold hover:bg-[#F0F8F5] cursor-pointer"
                              >
                                Manage
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* DOCTORS TAB */}
            {activeTab === 'doctors' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-display text-2xl font-semibold text-[#073F35]">
                    Doctor management
                  </h1>
                  <button
                    type="button"
                    onClick={openNewDoctor}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold hover:bg-[#075B59] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Doctor
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {store.doctors.map((doc) => (
                    <div
                      key={doc.id}
                      className="bg-white rounded-xl border border-[#073F35]/10 overflow-hidden flex flex-col"
                    >
                      <div className="flex items-start gap-4 p-4">
                        <div className="w-20 h-24 rounded-lg overflow-hidden shrink-0 bg-[#073F35]">
                          <DoctorAvatar doctor={doc} className="w-full h-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-medium text-[#937721] truncate">
                            {doc.specialty}
                          </p>
                          <h3 className="font-display text-lg font-semibold text-[#073F35] truncate">
                            {doc.name}
                          </h3>
                          <p className="text-xs text-[#4B5D59] line-clamp-2 mt-0.5">
                            {doc.designation}
                          </p>
                          <p className="text-[11px] text-[#4B5D59] mt-2">
                            {doc.availableDays.join(', ')} · {doc.availableSlots.length} slots
                          </p>
                        </div>
                      </div>
                      <div className="px-4 py-3 border-t border-[#073F35]/10 flex items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            void runAction(
                              () => onUpdateDoctor(doc.id, { active: !doc.active }),
                              'Could not update doctor status.'
                            )
                          }
                          className={`font-semibold cursor-pointer ${
                            doc.active ? 'text-[#075B59]' : 'text-[#9F2D2D]'
                          }`}
                        >
                          {doc.active ? 'Active' : 'Hidden'}
                        </button>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openEditDoctor(doc)}
                            className="font-semibold text-[#073F35] hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(
                                () => onDeleteDoctor(doc.id),
                                'Could not remove doctor profile.'
                              )
                            }
                            className="text-[#9F2D2D] hover:underline cursor-pointer"
                            aria-label={`Remove ${doc.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DEPARTMENTS TAB */}
            {activeTab === 'departments' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-display text-2xl font-semibold text-[#073F35]">
                    Department management
                  </h1>
                  <button
                    type="button"
                    onClick={openNewDept}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold hover:bg-[#075B59] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Department
                  </button>
                </div>

                <div className="bg-white rounded-xl border border-[#073F35]/10 divide-y divide-[#073F35]/10">
                  {store.departments.map((dept) => (
                    <div
                      key={dept.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="max-w-2xl">
                        <div className="flex items-center gap-2 text-xs">
                          <span className={dept.active ? 'text-[#075B59] font-semibold' : 'text-[#9F2D2D] font-semibold'}>
                            {dept.active ? 'Active' : 'Inactive'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#4B5D59] tabular-nums">
                            {dept.defaultDurationMinutes} min consultation
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[#073F35] mt-1">
                          {dept.name}
                        </h3>
                        <p className="text-sm text-[#4B5D59] mt-1">{dept.shortDescription}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            void runAction(
                              () => onUpdateDepartment(dept.id, { active: !dept.active }),
                              'Could not update department status.'
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#073F35]/20 text-xs font-semibold text-[#073F35] hover:bg-[#F0F8F5] cursor-pointer"
                        >
                          {dept.active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditDept(dept)}
                          className="px-3 py-1.5 rounded-lg bg-[#073F35] text-white text-xs font-semibold hover:bg-[#075B59] cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MESSAGES TAB */}
            {activeTab === 'messages' && (
              <div className="space-y-5">
                <h1 className="font-display text-2xl font-semibold text-[#073F35]">
                  Contact messages inbox
                </h1>
                {store.messages.length === 0 ? (
                  <div className="bg-white rounded-xl border border-[#073F35]/10 p-10 text-center text-sm text-[#4B5D59]">
                    No visitor messages received yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {store.messages.map((msg) => (
                      <article
                        key={msg.id}
                        className="bg-white rounded-xl border border-[#073F35]/10 p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-[#937721] font-medium">
                              {msg.status} · {formatDateTimeDisplay(msg.createdAt)}
                            </p>
                            <h3 className="font-display text-lg font-semibold text-[#073F35] mt-0.5">
                              {msg.subject}
                            </h3>
                            <p className="text-xs text-[#4B5D59] mt-0.5 tabular-nums">
                              From <strong>{msg.name}</strong> · {msg.email}
                              {msg.phone ? ` · ${msg.phone}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <a
                              href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                              onClick={() =>
                                void runAction(
                                  () => onUpdateMessageStatus(msg.id, 'REPLIED'),
                                  'Could not update message status.'
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#073F35] text-white font-semibold hover:bg-[#075B59]"
                            >
                              Reply Email
                            </a>
                            {msg.status === 'NEW' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAction(
                                    () => onUpdateMessageStatus(msg.id, 'READ'),
                                    'Could not update message status.'
                                  )
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#073F35]/20 text-[#073F35] font-semibold cursor-pointer"
                              >
                                Mark Read
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => onDeleteMessage(msg.id),
                                  'Could not delete message.'
                                )
                              }
                              className="p-1.5 rounded-lg text-[#9F2D2D] hover:bg-red-50 cursor-pointer"
                              aria-label="Delete message"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-[#394A47] leading-relaxed">{msg.message}</p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SITE CONTENT TAB */}
            {activeTab === 'content' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveSettings}
                  className="xl:col-span-7 bg-white rounded-xl border border-[#073F35]/10 p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-display text-xl font-semibold text-[#073F35]">
                      Hospital information & contact details
                    </h2>
                    {settingsSaved && (
                      <span className="text-xs font-semibold text-[#075B59] inline-flex items-center gap-1">
                        <Check className="w-4 h-4" /> Saved
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#073F35] mb-1">
                        Hospital Name
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.hospitalName}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, hospitalName: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#073F35] mb-1">
                        Tagline
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.tagline}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#073F35] mb-1">
                        Primary Phone
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.primaryPhone}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, primaryPhone: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#073F35] mb-1">
                        Secondary Phone
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.secondaryPhone}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, secondaryPhone: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#073F35] mb-1">
                        Official Email
                      </label>
                      <input
                        type="email"
                        value={settingsDraft.email}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, email: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#073F35] mb-1">
                        WhatsApp Number (international digits)
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.whatsappNumber}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#073F35] mb-1">
                      Hospital Address
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.address}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, address: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#073F35] mb-1">
                      Outpatient Opening Hours
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.openingHoursOutpatient}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          openingHoursOutpatient: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#073F35] mb-1">
                      Hospital History / About Placeholder
                    </label>
                    <textarea
                      rows={3}
                      value={settingsDraft.aboutHistoryNote}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, aboutHistoryNote: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-lg bg-[#073F35] text-white text-sm font-semibold hover:bg-[#075B59] cursor-pointer"
                    >
                      Save Site Details
                    </button>
                    {!supabaseEnabled && (
                      <button
                        type="button"
                        onClick={() => {
                          onResetDemoData();
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9F2D2D] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Local Demo Data
                      </button>
                    )}
                  </div>
                </form>

                {/* Announcements & Subscribers */}
                <div className="xl:col-span-5 space-y-6">
                  <div className="bg-white rounded-xl border border-[#073F35]/10 p-6 space-y-4">
                    <h2 className="font-display text-xl font-semibold text-[#073F35]">
                      Website announcements
                    </h2>
                    <form onSubmit={handleCreateAnnouncement} className="space-y-3">
                      <input
                        type="text"
                        required
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        placeholder="Announcement headline"
                        className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                      />
                      <textarea
                        rows={2}
                        required
                        value={annMessage}
                        onChange={(e) => setAnnMessage(e.target.value)}
                        placeholder="Short banner message..."
                        className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={annCategory}
                          onChange={(e) =>
                            setAnnCategory(e.target.value as Announcement['category'])
                          }
                          className="px-3 py-2 rounded-lg border border-[#073F35]/20 text-xs bg-white flex-1"
                        >
                          <option value="Clinic Notice">Clinic Notice</option>
                          <option value="Health Drive">Health Drive</option>
                          <option value="Schedule Update">Schedule Update</option>
                        </select>
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
                        >
                          Publish
                        </button>
                      </div>
                    </form>

                    <div className="divide-y divide-[#073F35]/10 pt-2">
                      {store.announcements.map((ann) => (
                        <div key={ann.id} className="py-3 flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-[#073F35]">{ann.title}</p>
                            <p className="text-xs text-[#4B5D59] mt-0.5">{ann.message}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 text-xs">
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => onToggleAnnouncement(ann.id),
                                  'Could not update announcement.'
                                )
                              }
                              className="font-semibold text-[#075B59] cursor-pointer"
                            >
                              {ann.active ? 'Hide' : 'Show'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(
                                  () => onDeleteAnnouncement(ann.id),
                                  'Could not delete announcement.'
                                )
                              }
                              className="text-[#9F2D2D] cursor-pointer"
                              aria-label="Delete announcement"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-[#073F35]/10 p-6 space-y-3">
                    <h2 className="font-display text-lg font-semibold text-[#073F35]">
                      Newsletter subscribers ({store.subscribers.length})
                    </h2>
                    {store.subscribers.length === 0 ? (
                      <p className="text-xs text-[#4B5D59]">
                        Emails submitted in the footer newsletter form will appear here.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[#073F35]/10 text-xs text-[#394A47]">
                        {store.subscribers.map((s) => (
                          <li key={s.id} className="py-2 flex items-center justify-between">
                            <span>{s.email}</span>
                            <span className="text-[#4B5D59] tabular-nums">
                              {formatDateDisplay(s.subscribedAt.split('T')[0])}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Appointment Action Modal */}
      {editingApt && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#937721] tabular-nums">
                  {editingApt.referenceNumber}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#073F35]">
                  {editingApt.patientName}
                </h2>
                <p className="text-xs text-[#4B5D59] mt-0.5">
                  {editingApt.departmentName} · {editingApt.doctorName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingApt(null)}
                className="p-1.5 rounded-lg hover:bg-[#F0F8F5] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#F0F8F5] rounded-xl p-4 text-xs space-y-1.5 text-[#394A47]">
              <p>
                <strong>Phone:</strong> <span className="tabular-nums">{editingApt.phone}</span> ·{' '}
                <strong>Email:</strong> {editingApt.email}
              </p>
              <p>
                <strong>Concern:</strong> {editingApt.healthConcern}
              </p>
              {editingApt.requestedRescheduleDate && (
                <p className="text-[#937721]">
                  <strong>Patient requested reschedule:</strong>{' '}
                  {formatDateDisplay(editingApt.requestedRescheduleDate)} at{' '}
                  {editingApt.requestedRescheduleTime}
                </p>
              )}
              {editingApt.patientRequestReason && (
                <p className="text-[#937721]">
                  <strong>Patient note:</strong> {editingApt.patientRequestReason}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#073F35] mb-1">Date</label>
                <input
                  type="date"
                  value={rescheduleDateDraft}
                  onChange={(e) => setRescheduleDateDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#073F35] mb-1">Time</label>
                <select
                  value={rescheduleTimeDraft}
                  onChange={(e) => setRescheduleTimeDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-xs bg-white tabular-nums"
                >
                  {DEFAULT_TIME_SLOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#073F35] mb-1">
                Administrative Notes (visible to patient in portal)
              </label>
              <textarea
                rows={3}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="e.g. Confirmed via phone. Please arrive 15 mins early."
                className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleSaveAptDetails('CONFIRMED')}
                className="px-4 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold hover:bg-[#075B59] cursor-pointer"
              >
                Approve & Confirm
              </button>
              <button
                type="button"
                onClick={() => handleSaveAptDetails('COMPLETED')}
                className="px-4 py-2 rounded-lg bg-[#075B59] text-white text-xs font-semibold cursor-pointer"
              >
                Mark Completed
              </button>
              <button
                type="button"
                onClick={() => handleSaveAptDetails()}
                className="px-4 py-2 rounded-lg border border-[#073F35]/25 text-[#073F35] text-xs font-semibold cursor-pointer"
              >
                Save Note / Time
              </button>
              <button
                type="button"
                onClick={() => handleSaveAptDetails('REJECTED')}
                className="px-4 py-2 rounded-lg border border-[#9F2D2D]/30 text-[#9F2D2D] text-xs font-semibold cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => handleSaveAptDetails('CANCELLED')}
                className="px-4 py-2 rounded-lg bg-[#9F2D2D] text-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Create/Edit Modal */}
      {showDocModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSaveDoctor}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#073F35]">
                {editingDocId ? 'Edit doctor profile' : 'Add new doctor'}
              </h2>
              <button
                type="button"
                onClick={() => setShowDocModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#F0F8F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#073F35] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#073F35] mb-1">Department *</label>
                <select
                  value={docDeptId}
                  onChange={(e) => setDocDeptId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm bg-white"
                >
                  {store.departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#073F35] mb-1">Designation</label>
              <input
                type="text"
                value={docDesignation}
                onChange={(e) => setDocDesignation(e.target.value)}
                placeholder="e.g. Consultant Physician"
                className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#073F35] mb-1">Short Biography</label>
              <textarea
                rows={3}
                value={docBio}
                onChange={(e) => setDocBio(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#073F35] mb-1">
                Doctor Photograph (optional upload)
              </label>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-[#073F35]/30 text-xs font-medium text-[#073F35] hover:bg-[#F0F8F5] cursor-pointer">
                <Upload className="w-4 h-4" />
                Choose Image File
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              {docPhotoError && <p className="text-xs text-[#9F2D2D] mt-1">{docPhotoError}</p>}
            </div>

            <div>
              <p className="text-xs font-semibold text-[#073F35] mb-1.5">Available Days</p>
              <div className="flex flex-wrap gap-1.5">
                {ALL_DAYS.map((day) => {
                  const selected = docDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setDocDays((prev) =>
                          selected ? prev.filter((d) => d !== day) : [...prev, day]
                        )
                      }
                      className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                        selected ? 'bg-[#073F35] text-white' : 'bg-[#F0F8F5] text-[#073F35]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#073F35] mb-1.5">Available Time Slots</p>
              <div className="flex flex-wrap gap-1.5">
                {DEFAULT_TIME_SLOTS.map((slot) => {
                  const selected = docSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() =>
                        setDocSlots((prev) =>
                          selected ? prev.filter((s) => s !== slot) : [...prev, slot]
                        )
                      }
                      className={`px-2.5 py-1 rounded text-xs font-medium tabular-nums cursor-pointer ${
                        selected ? 'bg-[#075B59] text-white' : 'bg-[#F0F8F5] text-[#073F35]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDocModal(false)}
                className="px-4 py-2 rounded-lg border border-[#073F35]/20 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
              >
                Save Doctor
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Department Create/Edit Modal */}
      {showDeptModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveDept} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#073F35]">
                {editingDeptId ? 'Edit department' : 'Add department'}
              </h2>
              <button
                type="button"
                onClick={() => setShowDeptModal(false)}
                className="p-1.5 rounded-lg hover:bg-[#F0F8F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#073F35] mb-1">
                Department Name *
              </label>
              <input
                type="text"
                required
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#073F35] mb-1">
                Short Description *
              </label>
              <textarea
                rows={2}
                required
                value={deptShort}
                onChange={(e) => setDeptShort(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#073F35] mb-1">
                Full Description
              </label>
              <textarea
                rows={3}
                value={deptFull}
                onChange={(e) => setDeptFull(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#073F35] mb-1">
                  Consultation Duration (mins)
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={deptDuration}
                  onChange={(e) => setDeptDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#073F35] mb-1">
                  What to expect
                </label>
                <input
                  type="text"
                  value={deptExpect}
                  onChange={(e) => setDeptExpect(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#073F35]/20 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeptModal(false)}
                className="px-4 py-2 rounded-lg border border-[#073F35]/20 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#073F35] text-white text-xs font-semibold cursor-pointer"
              >
                Save Department
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
