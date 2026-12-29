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
    return {
      settings: { ...INITIAL_STORE.settings, ...(parsed.settings || {}) },
      departments: Array.isArray(parsed.departments) ? parsed.departments : INITIAL_STORE.departments,
      doctors: Array.isArray(parsed.doctors) ? parsed.doctors : INITIAL_STORE.doctors,
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : INITIAL_STORE.appointments,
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
