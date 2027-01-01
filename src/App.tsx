import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  Announcement,
  Appointment,
  BookingPrefill,
  ContactMessage,
  Department,
  Doctor,
  HospitalStore,
  PageRoute,
  ResourcesTab,
  SiteSettings,
} from './types';
import {
  generateId,
  generateReferenceNumber,
  loadStore,
  resetStore,
  saveStore,
} from './services/storage';
import {
  addAnnouncementInSupabase,
  createAppointmentInSupabase,
  deleteAnnouncementInSupabase,
  deleteDoctorInSupabase,
  deleteMessageInSupabase,
  fetchAdminData,
  fetchPublicData,
  getStaffSession,
  isSupabaseConfigured,
  onStaffAuthChange,
  signInStaff,
  signOutStaff,
  submitContactMessageInSupabase,
  subscribeNewsletterInSupabase,
  toggleAnnouncementInSupabase,
  updateAppointmentInSupabase,
  updateMessageStatusInSupabase,
  updateSettingsInSupabase,
  upsertDepartmentInSupabase,
  upsertDoctorInSupabase,
} from './services/supabase';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { SpecialistsPage } from './pages/SpecialistsPage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { ContactPage } from './pages/ContactPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'services',
  'specialists',
  'book',
  'resources',
  'contact',
  'admin',
];

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0] as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

function generateSecureReferenceNumber(): string {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < bytes.length; i += 1) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `BMC-${year}-${code}`;
}

export default function App() {
  const [store, setStore] = useState<HospitalStore>(() => {
    const initial = loadStore();
    if (isSupabaseConfigured) {
      return {
        ...initial,
        appointments: [],
        messages: [],
        subscribers: [],
      };
    }
    return initial;
  });
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() => getInitialRoute());
  const [resourcesTab, setResourcesTab] = useState<ResourcesTab>('portal');
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);
  const [staffSession, setStaffSession] = useState<Session | null>(null);
  const [adminDataError, setAdminDataError] = useState<string>('');
  const [supabaseLoadError, setSupabaseLoadError] = useState<string>('');

  // Persist to localStorage only in local preview mode (never cache Supabase PII client-side)
  useEffect(() => {
    if (!isSupabaseConfigured) {
      saveStore(store);
    }
  }, [store]);

  // Initial public catalog sync from Supabase
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    fetchPublicData()
      .then((pub) => {
        if (!active) return;
        setSupabaseLoadError('');
        setStore((prev) => ({
          ...prev,
          settings: pub.settings ?? prev.settings,
          departments: pub.departments.length > 0 ? pub.departments : prev.departments,
          doctors: pub.doctors.length > 0 ? pub.doctors : prev.doctors,
          announcements: pub.announcements,
        }));
      })
      .catch((err) => {
        if (!active) return;
        setSupabaseLoadError(
          err instanceof Error
            ? `Live data sync unavailable: ${err.message}`
            : 'Unable to load live hospital data right now.'
        );
      });
    return () => {
      active = false;
    };
  }, []);

  // Track Supabase staff session
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    getStaffSession().then((session) => {
      if (active) setStaffSession(session);
    });
    const unsubscribe = onStaffAuthChange((session) => {
      setStaffSession(session);
      if (!session) {
        setAdminDataError('');
        setStore((prev) => ({
          ...prev,
          appointments: [],
          messages: [],
          subscribers: [],
        }));
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Hydrate privileged admin tables when authenticated with Supabase Auth
  useEffect(() => {
    if (!isSupabaseConfigured || !staffSession) return;
    let active = true;
    fetchAdminData()
      .then((admin) => {
        if (!active) return;
        setAdminDataError('');
        setStore((prev) => ({
          ...prev,
          appointments: admin.appointments,
          messages: admin.messages,
          subscribers: admin.subscribers,
          departments: admin.departments.length > 0 ? admin.departments : prev.departments,
          doctors: admin.doctors.length > 0 ? admin.doctors : prev.doctors,
          announcements: admin.announcements,
          settings: admin.settings ?? prev.settings,
        }));
      })
      .catch((err) => {
        if (!active) return;
        setAdminDataError(
          err instanceof Error ? err.message : 'Unable to load administrator records.'
        );
      });
    return () => {
      active = false;
    };
  }, [staffSession]);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentRoute(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: `${store.settings.hospitalName} — ${store.settings.tagline}`,
      about: `About Us | ${store.settings.hospitalName}`,
      services: `Medical Services | ${store.settings.hospitalName}`,
      specialists: `Our Specialists | ${store.settings.hospitalName}`,
      book: `Book Appointment | ${store.settings.hospitalName}`,
      resources: `Patient Resources | ${store.settings.hospitalName}`,
      contact: `Contact Us | ${store.settings.hospitalName}`,
      admin: `Admin Dashboard | ${store.settings.hospitalName}`,
    };
    document.title = titles[currentRoute];
  }, [currentRoute, store.settings.hospitalName, store.settings.tagline]);

  const navigate = useCallback((route: PageRoute, tab?: ResourcesTab) => {
    setCurrentRoute(route);
    if (tab) setResourcesTab(tab);
    window.location.hash = route === 'home' ? '' : `#/${route}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBookWithPrefill = useCallback(
    (prefill: BookingPrefill) => {
      setBookingPrefill(prefill);
      navigate('book');
    },
    [navigate]
  );

  const clearPrefill = useCallback(() => {
    setBookingPrefill(null);
  }, []);

  const handleCreateAppointment = async (
    data: Omit<
      Appointment,
      'id' | 'referenceNumber' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'
    >
  ): Promise<Appointment> => {
    if (isSupabaseConfigured) {
      const referenceNumber = generateSecureReferenceNumber();
      const created = await createAppointmentInSupabase(data, referenceNumber);
      if (staffSession) {
        setStore((prev) => ({
          ...prev,
          appointments: [created, ...prev.appointments],
        }));
      }
      return created;
    }

    const now = new Date().toISOString();
    const referenceNumber = generateReferenceNumber(
      store.appointments.map((a) => a.referenceNumber)
    );
    const created: Appointment = {
      ...data,
      id: generateId('apt'),
      referenceNumber,
      status: 'PENDING',
      adminNotes: '',
      createdAt: now,
      updatedAt: now,
    };
    setStore((prev) => ({
      ...prev,
      appointments: [created, ...prev.appointments],
    }));
    return created;
  };

  const handleUpdateAppointment = async (id: string, patch: Partial<Appointment>) => {
    if (isSupabaseConfigured) {
      await updateAppointmentInSupabase(id, patch);
    }
    setStore((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a
      ),
    }));
  };

  const handleRequestReschedule = (
    id: string,
    newDate: string,
    newTime: string,
    reason: string
  ) => {
    void handleUpdateAppointment(id, {
      status: 'RESCHEDULE_REQUESTED',
      requestedRescheduleDate: newDate,
      requestedRescheduleTime: newTime,
      patientRequestReason: reason,
    });
  };

  const handleRequestCancel = (id: string, reason: string) => {
    void handleUpdateAppointment(id, {
      status: 'CANCEL_REQUESTED',
      patientRequestReason: reason,
    });
  };

  const handleUpdatePatientContact = (id: string, phone: string, email: string) => {
    void handleUpdateAppointment(id, { phone, email });
  };

  const handleAddDoctor = async (doc: Omit<Doctor, 'id'>) => {
    const newDoc: Doctor = { ...doc, id: generateId('doc') };
    if (isSupabaseConfigured) {
      await upsertDoctorInSupabase(newDoc);
    }
    setStore((prev) => ({
      ...prev,
      doctors: [...prev.doctors, newDoc],
    }));
  };

  const handleUpdateDoctor = async (id: string, patch: Partial<Doctor>) => {
    const existing = store.doctors.find((d) => d.id === id);
    if (!existing) return;
    const updated: Doctor = { ...existing, ...patch };
    if (isSupabaseConfigured) {
      await upsertDoctorInSupabase(updated);
    }
    setStore((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) => (d.id === id ? updated : d)),
    }));
  };

  const handleDeleteDoctor = async (id: string) => {
    if (isSupabaseConfigured) {
      await deleteDoctorInSupabase(id);
    }
    setStore((prev) => ({
      ...prev,
      doctors: prev.doctors.filter((d) => d.id !== id),
    }));
  };

  const handleAddDepartment = async (dept: Omit<Department, 'id'>) => {
    const newDept: Department = { ...dept, id: generateId('dept') };
    if (isSupabaseConfigured) {
      await upsertDepartmentInSupabase(newDept);
    }
    setStore((prev) => ({
      ...prev,
      departments: [...prev.departments, newDept],
    }));
  };

  const handleUpdateDepartment = async (id: string, patch: Partial<Department>) => {
    const existing = store.departments.find((d) => d.id === id);
    if (!existing) return;
    const updated: Department = { ...existing, ...patch };
    if (isSupabaseConfigured) {
      await upsertDepartmentInSupabase(updated);
    }
    setStore((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => (d.id === id ? updated : d)),
    }));
  };

  const handleSubmitMessage = async (
    msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>
  ): Promise<void> => {
    if (isSupabaseConfigured) {
      await submitContactMessageInSupabase(msg);
      return;
    }
    const entry: ContactMessage = {
      ...msg,
      id: generateId('msg'),
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };
    setStore((prev) => ({
      ...prev,
      messages: [entry, ...prev.messages],
    }));
  };

  const handleUpdateMessageStatus = async (id: string, status: ContactMessage['status']) => {
    if (isSupabaseConfigured) {
      await updateMessageStatusInSupabase(id, status);
    }
    setStore((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
  };

  const handleDeleteMessage = async (id: string) => {
    if (isSupabaseConfigured) {
      await deleteMessageInSupabase(id);
    }
    setStore((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
  };

  const handleUpdateSettings = async (patch: Partial<SiteSettings>) => {
    const updated: SiteSettings = { ...store.settings, ...patch };
    if (isSupabaseConfigured) {
      await updateSettingsInSupabase(updated);
    }
    setStore((prev) => ({
      ...prev,
      settings: updated,
    }));
  };

  const handleAddAnnouncement = async (ann: Omit<Announcement, 'id' | 'createdAt'>) => {
    if (isSupabaseConfigured) {
      const created = await addAnnouncementInSupabase(ann);
      setStore((prev) => ({
        ...prev,
        announcements: [created, ...prev.announcements],
      }));
      return;
    }
    setStore((prev) => ({
      ...prev,
      announcements: [
        { ...ann, id: generateId('ann'), createdAt: new Date().toISOString() },
        ...prev.announcements,
      ],
    }));
  };

  const handleToggleAnnouncement = async (id: string) => {
    const existing = store.announcements.find((a) => a.id === id);
    if (!existing) return;
    const nextActive = !existing.active;
    if (isSupabaseConfigured) {
      await toggleAnnouncementInSupabase(id, nextActive);
    }
    setStore((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === id ? { ...a, active: nextActive } : a
      ),
    }));
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (isSupabaseConfigured) {
      await deleteAnnouncementInSupabase(id);
    }
    setStore((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
    }));
  };

  const handleSubscribeNewsletter = async (
    email: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, message: 'Enter a valid email address.' };
    }
    if (isSupabaseConfigured) {
      return subscribeNewsletterInSupabase(email);
    }
    if (store.subscribers.some((s) => s.email.toLowerCase() === email.toLowerCase())) {
      return { ok: true, message: 'You are already subscribed.' };
    }
    setStore((prev) => ({
      ...prev,
      subscribers: [
        { id: generateId('sub'), email, subscribedAt: new Date().toISOString() },
        ...prev.subscribers,
      ],
    }));
    return { ok: true, message: 'Subscribed successfully.' };
  };

  const handleResetDemoData = () => {
    if (isSupabaseConfigured) return;
    setStore(resetStore());
  };

  const handleSignInStaff = async (email: string, password: string) => {
    const session = await signInStaff(email, password);
    setStaffSession(session);
  };

  const handleSignOutStaff = async () => {
    await signOutStaff();
    setStaffSession(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#142522]">
      <Navbar
        currentRoute={currentRoute}
        hospitalName={store.settings.hospitalName}
        onNavigate={navigate}
      />

      {supabaseLoadError && currentRoute !== 'admin' && (
        <div className="bg-[#FDF2F2] border-b border-[#9F2D2D]/20 px-4 py-2 text-center text-xs text-[#9F2D2D]">
          {supabaseLoadError}
        </div>
      )}

      <main key={currentRoute} className="flex-1 animate-page-enter">
        {currentRoute === 'home' && (
          <HomePage
            settings={store.settings}
            departments={store.departments}
            doctors={store.doctors}
            announcements={store.announcements}
            faqs={store.faqs}
            articles={store.articles}
            testimonials={store.testimonials}
            onNavigate={navigate}
            onBookWithPrefill={handleBookWithPrefill}
          />
        )}

        {currentRoute === 'about' && (
          <AboutPage settings={store.settings} onNavigate={navigate} />
        )}

        {currentRoute === 'services' && (
          <ServicesPage
            departments={store.departments}
            onBookWithPrefill={handleBookWithPrefill}
          />
        )}

        {currentRoute === 'specialists' && (
          <SpecialistsPage
            doctors={store.doctors}
            departments={store.departments}
            onBookWithPrefill={handleBookWithPrefill}
          />
        )}

        {currentRoute === 'book' && (
          <BookAppointmentPage
            settings={store.settings}
            departments={store.departments}
            doctors={store.doctors}
            appointments={store.appointments}
            prefill={bookingPrefill}
            supabaseEnabled={isSupabaseConfigured}
            onClearPrefill={clearPrefill}
            onCreateAppointment={handleCreateAppointment}
            onNavigate={navigate}
          />
        )}

        {currentRoute === 'resources' && (
          <ResourcesPage
            activeTab={resourcesTab}
            onChangeTab={setResourcesTab}
            settings={store.settings}
            appointments={store.appointments}
            faqs={store.faqs}
            articles={store.articles}
            supabaseEnabled={isSupabaseConfigured}
            onRequestReschedule={handleRequestReschedule}
            onRequestCancel={handleRequestCancel}
            onUpdateContact={handleUpdatePatientContact}
            onNavigate={navigate}
          />
        )}

        {currentRoute === 'contact' && (
          <ContactPage
            settings={store.settings}
            supabaseEnabled={isSupabaseConfigured}
            onSubmitMessage={handleSubmitMessage}
          />
        )}

        {currentRoute === 'admin' && (
          <AdminDashboardPage
            store={store}
            supabaseEnabled={isSupabaseConfigured}
            staffSessionEmail={staffSession?.user?.email ?? null}
            adminDataError={adminDataError}
            onSignInStaff={handleSignInStaff}
            onSignOutStaff={handleSignOutStaff}
            onUpdateAppointment={handleUpdateAppointment}
            onAddDoctor={handleAddDoctor}
            onUpdateDoctor={handleUpdateDoctor}
            onDeleteDoctor={handleDeleteDoctor}
            onAddDepartment={handleAddDepartment}
            onUpdateDepartment={handleUpdateDepartment}
            onUpdateMessageStatus={handleUpdateMessageStatus}
            onDeleteMessage={handleDeleteMessage}
            onUpdateSettings={handleUpdateSettings}
            onAddAnnouncement={handleAddAnnouncement}
            onToggleAnnouncement={handleToggleAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            onResetDemoData={handleResetDemoData}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer
        settings={store.settings}
        departments={store.departments}
        onNavigate={navigate}
        onSubscribe={handleSubscribeNewsletter}
      />

      {currentRoute !== 'admin' && <FloatingActions settings={store.settings} />}
    </div>
  );
}
