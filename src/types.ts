export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'specialists'
  | 'book'
  | 'resources'
  | 'contact'
  | 'admin';

export type ResourcesTab = 'portal' | 'faqs' | 'articles' | 'policies';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'RESCHEDULE_REQUESTED'
  | 'CANCEL_REQUESTED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type AppointmentType =
  | 'Physical Consultation'
  | 'Follow-up Consultation'
  | 'Specialist Consultation';

export interface Department {
  id: string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  image?: string;
  benefits: string[];
  whatToExpect: string;
  active: boolean;
  defaultDurationMinutes: number;
}

export interface Doctor {
  id: string;
  name: string;
  departmentId: string;
  specialty: string;
  designation: string;
  bio: string;
  qualifications: string;
  photoUrl: string;
  availableDays: string[];
  availableSlots: string[];
  active: boolean;
  isPlaceholder?: boolean;
}

export interface Appointment {
  id: string;
  referenceNumber: string;
  patientName: string;
  gender: 'Female' | 'Male' | 'Prefer not to say';
  dateOfBirth: string;
  phone: string;
  email: string;
  departmentId: string;
  departmentName: string;
  doctorId: string;
  doctorName: string;
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string; // e.g., 09:30 AM
  appointmentType: AppointmentType;
  healthConcern: string;
  additionalInfo: string;
  consentAccepted: boolean;
  status: AppointmentStatus;
  adminNotes: string;
  requestedRescheduleDate?: string;
  requestedRescheduleTime?: string;
  patientRequestReason?: string;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'REPLIED';
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  category: 'Clinic Notice' | 'Health Drive' | 'Schedule Update';
  active: boolean;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'Appointments' | 'Services' | 'Hospital Visit' | 'Emergency';
}

export interface HealthArticle {
  id: string;
  title: string;
  summary: string;
  content: string[];
  category: string;
  readTime: string;
  publishedDate: string;
  image?: string;
}

export interface Testimonial {
  id: string;
  patientName: string;
  serviceUsed: string;
  quote: string;
  isPlaceholder: boolean;
}

export interface SiteSettings {
  hospitalName: string;
  tagline: string;
  email: string;
  primaryPhone: string;
  secondaryPhone: string;
  whatsappNumber: string; // international digits only e.g. 2349030751073
  address: string;
  openingHoursOutpatient: string;
  openingHoursEmergency: string;
  vision: string;
  mission: string;
  coreValues: string[];
  aboutHistoryNote: string;
  heroHeadline: string;
  heroSubtext: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface HospitalStore {
  settings: SiteSettings;
  departments: Department[];
  doctors: Doctor[];
  appointments: Appointment[];
  messages: ContactMessage[];
  announcements: Announcement[];
  faqs: FaqItem[];
  articles: HealthArticle[];
  testimonials: Testimonial[];
  subscribers: NewsletterSubscriber[];
}

export interface BookingPrefill {
  departmentId?: string;
  doctorId?: string;
}
