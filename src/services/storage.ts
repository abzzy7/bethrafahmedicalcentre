import { HospitalStore } from '../types';
import { INITIAL_STORE } from '../data/seedData';

const STORAGE_KEY = 'bethrafah_medical_centre_store_v1';

export function loadStore(): HospitalStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveStore(INITIAL_STORE);
      return INITIAL_STORE;
    }
    const parsed = JSON.parse(raw) as Partial<HospitalStore>;
    const updatedDoc1 = INITIAL_STORE.doctors.find((d) => d.id === 'doc-1');

    const migratedDoctors = Array.isArray(parsed.doctors)
      ? parsed.doctors.map((doc) =>
          doc.id === 'doc-1' && doc.name === 'Dr. Emmanuel Okafor' && updatedDoc1
            ? updatedDoc1
            : doc
        )
      : INITIAL_STORE.doctors;

    const migratedAppointments = Array.isArray(parsed.appointments)
      ? parsed.appointments.map((apt) =>
          apt.doctorId === 'doc-1' && apt.doctorName === 'Dr. Emmanuel Okafor'
            ? { ...apt, doctorName: 'Dr. Kennedy Ameh Benedict' }
            : apt
        )
      : INITIAL_STORE.appointments;

    const mergedSettings = {
      ...INITIAL_STORE.settings,
      ...(parsed.settings || {}),
    };
    if (mergedSettings.tagline === 'A Home of Healing') {
      mergedSettings.tagline = INITIAL_STORE.settings.tagline;
    }

    return {
      settings: mergedSettings,
      departments: Array.isArray(parsed.departments) ? parsed.departments : INITIAL_STORE.departments,
      doctors: migratedDoctors,
      appointments: migratedAppointments,
      messages: Array.isArray(parsed.messages) ? parsed.messages : INITIAL_STORE.messages,
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : INITIAL_STORE.announcements,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : INITIAL_STORE.faqs,
      articles: Array.isArray(parsed.articles) ? parsed.articles : INITIAL_STORE.articles,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : INITIAL_STORE.testimonials,
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : INITIAL_STORE.subscribers,
    };
  } catch {
    return INITIAL_STORE;
  }
}

export function saveStore(store: HospitalStore): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.warn('Could not persist hospital store to localStorage:', err);
  }
}

export function resetStore(): HospitalStore {
  saveStore(INITIAL_STORE);
  return INITIAL_STORE;
}

export function generateReferenceNumber(existingRefs: string[]): string {
  const year = new Date().getFullYear();
  for (let i = 0; i < 20; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `BMC-${year}-${num}`;
    if (!existingRefs.includes(candidate)) {
      return candidate;
    }
  }
  return `BMC-${year}-${Date.now().toString().slice(-4)}`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
