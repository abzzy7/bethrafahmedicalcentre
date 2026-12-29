import { useCallback, useEffect, useState } from 'react';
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

export default function App() {
  const [store, setStore] = useState<HospitalStore>(() => loadStore());
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() => getInitialRoute());
  const [resourcesTab, setResourcesTab] = useState<ResourcesTab>('portal');
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);

  useEffect(() => {
    saveStore(store);
  }, [store]);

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

  const handleCreateAppointment = (
    data: Omit<
      Appointment,
      'id' | 'referenceNumber' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'
    >
  ): Appointment => {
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

  const handleUpdateAppointment = (id: string, patch: Partial<Appointment>) => {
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
    handleUpdateAppointment(id, {
      status: 'RESCHEDULE_REQUESTED',
      requestedRescheduleDate: newDate,
      requestedRescheduleTime: newTime,
      patientRequestReason: reason,
    });
  };

  const handleRequestCancel = (id: string, reason: string) => {
    handleUpdateAppointment(id, {
      status: 'CANCEL_REQUESTED',
      patientRequestReason: reason,
    });
  };

  const handleUpdatePatientContact = (id: string, phone: string, email: string) => {
    handleUpdateAppointment(id, { phone, email });
  };

  const handleAddDoctor = (doc: Omit<Doctor, 'id'>) => {
    setStore((prev) => ({
      ...prev,
      doctors: [...prev.doctors, { ...doc, id: generateId('doc') }],
    }));
  };

  const handleUpdateDoctor = (id: string, patch: Partial<Doctor>) => {
    setStore((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const handleDeleteDoctor = (id: string) => {
    setStore((prev) => ({
      ...prev,
      doctors: prev.doctors.filter((d) => d.id !== id),
    }));
  };

  const handleAddDepartment = (dept: Omit<Department, 'id'>) => {
    setStore((prev) => ({
      ...prev,
      departments: [...prev.departments, { ...dept, id: generateId('dept') }],
    }));
  };

  const handleUpdateDepartment = (id: string, patch: Partial<Department>) => {
    setStore((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const handleSubmitMessage = (msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => {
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

  const handleUpdateMessageStatus = (id: string, status: ContactMessage['status']) => {
    setStore((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
  };

  const handleDeleteMessage = (id: string) => {
    setStore((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }));
  };

  const handleUpdateSettings = (patch: Partial<SiteSettings>) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleAddAnnouncement = (ann: Omit<Announcement, 'id' | 'createdAt'>) => {
    setStore((prev) => ({
      ...prev,
      announcements: [
        { ...ann, id: generateId('ann'), createdAt: new Date().toISOString() },
        ...prev.announcements,
      ],
    }));
  };

  const handleToggleAnnouncement = (id: string) => {
    setStore((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === id ? { ...a, active: !a.active } : a
      ),
    }));
  };

  const handleDeleteAnnouncement = (id: string) => {
    setStore((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
    }));
  };

  const handleSubscribeNewsletter = (email: string): { ok: boolean; message: string } => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, message: 'Enter a valid email address.' };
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
    setStore(resetStore());
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#142522]">
      <Navbar
        currentRoute={currentRoute}
        hospitalName={store.settings.hospitalName}
        onNavigate={navigate}
      />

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
            onRequestReschedule={handleRequestReschedule}
            onRequestCancel={handleRequestCancel}
            onUpdateContact={handleUpdatePatientContact}
            onNavigate={navigate}
          />
        )}

        {currentRoute === 'contact' && (
          <ContactPage settings={store.settings} onSubmitMessage={handleSubmitMessage} />
        )}

        {currentRoute === 'admin' && (
          <AdminDashboardPage
            store={store}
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
