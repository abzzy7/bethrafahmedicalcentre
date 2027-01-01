import { createClient, Session, SupabaseClient } from '@supabase/supabase-js';
import {
  Announcement,
  Appointment,
  AppointmentType,
  ContactMessage,
  Department,
  Doctor,
  NewsletterSubscriber,
  SiteSettings,
} from '../types';
import { HOSPITAL_ASSETS } from '../constants/assets';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

function requireClient(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

// ---------- Mappers (DB snake_case <-> App camelCase) ----------

const DEFAULT_DOCTOR_PHOTOS: Record<string, string> = {
  'doc-1': HOSPITAL_ASSETS.doctorCmd,
  'doc-2': HOSPITAL_ASSETS.doctorObgyn,
  'doc-3': HOSPITAL_ASSETS.doctorPaediatrics,
};

const DEFAULT_DEPT_IMAGES: Record<string, string> = {
  'dept-general': HOSPITAL_ASSETS.heroCare,
  'dept-obgyn': HOSPITAL_ASSETS.maternalLab,
  'dept-maternal': HOSPITAL_ASSETS.maternalLab,
};

function mapSettings(row: Record<string, unknown>): SiteSettings {
  return {
    hospitalName: String(row.hospital_name ?? 'Bethrafah Medical Centre'),
    tagline: String(row.tagline ?? 'Caring for your body and soul'),
    email: String(row.email ?? 'bethrafahmedicalcentre@gmail.com'),
    primaryPhone: String(row.primary_phone ?? '09030751073'),
    secondaryPhone: String(row.secondary_phone ?? '07068248465'),
    whatsappNumber: String(row.whatsapp_number ?? '2349030751073'),
    address: String(row.address ?? ''),
    openingHoursOutpatient: String(row.opening_hours_outpatient ?? ''),
    openingHoursEmergency: String(row.opening_hours_emergency ?? ''),
    vision: String(row.vision ?? ''),
    mission: String(row.mission ?? ''),
    coreValues: Array.isArray(row.core_values) ? row.core_values.map(String) : [],
    aboutHistoryNote: String(row.about_history_note ?? ''),
    heroHeadline: String(row.hero_headline ?? ''),
    heroSubtext: String(row.hero_subtext ?? ''),
  };
}

function mapDepartment(row: Record<string, unknown>): Department {
  const id = String(row.id);
  const rawImg = typeof row.image_url === 'string' && row.image_url ? row.image_url : '';
  return {
    id,
    name: String(row.name),
    shortDescription: String(row.short_description ?? ''),
    fullDescription: String(row.full_description ?? ''),
    icon: String(row.icon ?? 'Stethoscope'),
    image: rawImg || DEFAULT_DEPT_IMAGES[id] || undefined,
    benefits: Array.isArray(row.benefits) ? row.benefits.map(String) : [],
    whatToExpect: String(row.what_to_expect ?? ''),
    active: Boolean(row.active),
    defaultDurationMinutes: Number(row.default_duration_minutes ?? 30),
  };
}

function mapDoctor(row: Record<string, unknown>): Doctor {
  const id = String(row.id);
  const rawPhoto = typeof row.photo_url === 'string' ? row.photo_url : '';
  return {
    id,
    name: String(row.name),
    departmentId: String(row.department_id),
    specialty: String(row.specialty ?? ''),
    designation: String(row.designation ?? ''),
    bio: String(row.bio ?? ''),
    qualifications: String(row.qualifications ?? ''),
    photoUrl: rawPhoto || DEFAULT_DOCTOR_PHOTOS[id] || '',
    availableDays: Array.isArray(row.available_days) ? row.available_days.map(String) : [],
    availableSlots: Array.isArray(row.available_slots) ? row.available_slots.map(String) : [],
    active: Boolean(row.active),
    isPlaceholder: Boolean(row.is_placeholder),
  };
}

function mapAppointment(row: Record<string, unknown>): Appointment {
  return {
    id: String(row.id),
    referenceNumber: String(row.reference_number),
    patientName: String(row.patient_name),
    gender: (row.gender as Appointment['gender']) || 'Prefer not to say',
    dateOfBirth: String(row.date_of_birth),
    phone: String(row.phone),
    email: String(row.email),
    departmentId: String(row.department_id),
    departmentName: String(row.department_name),
    doctorId: String(row.doctor_id ?? ''),
    doctorName: String(row.doctor_name ?? 'First Available Specialist'),
    appointmentDate: String(row.appointment_date),
    appointmentTime: String(row.appointment_time),
    appointmentType: row.appointment_type as AppointmentType,
    healthConcern: String(row.health_concern ?? ''),
    additionalInfo: String(row.additional_info ?? ''),
    consentAccepted: Boolean(row.consent_accepted),
    status: row.status as Appointment['status'],
    adminNotes: String(row.admin_notes ?? ''),
    requestedRescheduleDate: row.requested_reschedule_date
      ? String(row.requested_reschedule_date)
      : undefined,
    requestedRescheduleTime: row.requested_reschedule_time
      ? String(row.requested_reschedule_time)
      : undefined,
    patientRequestReason: row.patient_request_reason
      ? String(row.patient_request_reason)
      : undefined,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapMessage(row: Record<string, unknown>): ContactMessage {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone ?? ''),
    subject: String(row.subject),
    message: String(row.message),
    status: row.status as ContactMessage['status'],
    createdAt: String(row.created_at),
  };
}

function mapAnnouncement(row: Record<string, unknown>): Announcement {
  return {
    id: String(row.id),
    title: String(row.title),
    message: String(row.message),
    category: row.category as Announcement['category'],
    active: Boolean(row.active),
    createdAt: String(row.created_at),
  };
}

function mapSubscriber(row: Record<string, unknown>): NewsletterSubscriber {
  return {
    id: String(row.id),
    email: String(row.email),
    subscribedAt: String(row.subscribed_at),
  };
}

// ---------- Auth ----------

export async function getStaffSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onStaffAuthChange(callback: (session: Session | null) => void): () => void {
  if (!supabase) return () => undefined;
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInStaff(email: string, password: string): Promise<Session> {
  const client = requireClient();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    throw new Error(error?.message || 'Unable to sign in. Check your staff email and password.');
  }
  return data.session;
}

export async function signOutStaff(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

// ---------- Public Reads ----------

export async function fetchPublicData(): Promise<{
  settings: SiteSettings | null;
  departments: Department[];
  doctors: Doctor[];
  announcements: Announcement[];
}> {
  const client = requireClient();
  const [settingsRes, deptsRes, docsRes, annsRes] = await Promise.all([
    client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    client.from('departments').select('*').order('created_at', { ascending: true }),
    client.from('doctors').select('*').order('created_at', { ascending: true }),
    client.from('announcements').select('*').order('created_at', { ascending: false }).limit(20),
  ]);

  if (deptsRes.error) throw deptsRes.error;
  if (docsRes.error) throw docsRes.error;
  if (annsRes.error) throw annsRes.error;

  return {
    settings: settingsRes.data ? mapSettings(settingsRes.data) : null,
    departments: (deptsRes.data || []).map(mapDepartment),
    doctors: (docsRes.data || []).map(mapDoctor),
    announcements: (annsRes.data || []).map(mapAnnouncement),
  };
}

export async function fetchBookedSlots(
  date: string,
  departmentId: string,
  doctorId: string
): Promise<string[]> {
  const client = requireClient();
  const { data, error } = await client.rpc('get_booked_slots', {
    p_date: date,
    p_department_id: departmentId,
    p_doctor_id: doctorId || '',
  });
  if (error) {
    console.warn('Could not load booked slots:', error.message);
    return [];
  }
  return (data || []).map((row: { appointment_time: string }) => row.appointment_time);
}

// ---------- Public Writes ----------

export async function createAppointmentInSupabase(
  data: Omit<
    Appointment,
    'id' | 'referenceNumber' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'
  >,
  referenceNumber: string
): Promise<Appointment> {
  const client = requireClient();
  const payload = {
    reference_number: referenceNumber,
    patient_name: data.patientName,
    gender: data.gender,
    date_of_birth: data.dateOfBirth,
    phone: data.phone,
    email: data.email,
    department_id: data.departmentId,
    department_name: data.departmentName,
    doctor_id: data.doctorId || '',
    doctor_name: data.doctorName,
    appointment_date: data.appointmentDate,
    appointment_time: data.appointmentTime,
    appointment_type: data.appointmentType,
    health_concern: data.healthConcern,
    additional_info: data.additionalInfo,
    consent_accepted: true,
    status: 'PENDING',
  };

  // Note: anon users do NOT have SELECT permission on appointments (PII protection),
  // so insert without .select() and return the constructed confirmation record.
  const { error } = await client.from('appointments').insert(payload);
  if (error) {
    if (error.code === '23505') {
      throw new Error(
        'That time slot was just reserved by another patient. Please pick a different time slot.'
      );
    }
    throw new Error('Could not submit your booking request. Please try again or call reception.');
  }

  const now = new Date().toISOString();
  return {
    ...data,
    id: referenceNumber,
    referenceNumber,
    status: 'PENDING',
    adminNotes: '',
    createdAt: now,
    updatedAt: now,
  };
}

export async function submitContactMessageInSupabase(
  msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>
): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('contact_messages').insert({
    name: msg.name,
    email: msg.email,
    phone: msg.phone,
    subject: msg.subject,
    message: msg.message,
    status: 'NEW',
  });
  if (error) {
    throw new Error('Could not send your message right now. Please try again or use WhatsApp.');
  }
}

export async function subscribeNewsletterInSupabase(email: string): Promise<{ ok: boolean; message: string }> {
  const client = requireClient();
  const { error } = await client.from('newsletter_subscribers').insert({ email: email.toLowerCase() });
  if (error) {
    if (error.code === '23505') {
      return { ok: true, message: 'You are already subscribed.' };
    }
    return { ok: false, message: 'Could not subscribe right now. Please try again.' };
  }
  return { ok: true, message: 'Subscribed successfully.' };
}

// ---------- Patient Portal RPCs ----------

export async function lookupAppointmentsInSupabase(
  ref: string,
  contact: string
): Promise<Appointment[]> {
  const client = requireClient();
  const { data, error } = await client.rpc('lookup_patient_appointments', {
    p_ref: ref,
    p_contact: contact,
  });
  if (error) throw new Error('Unable to look up your appointment right now.');
  return (data || []).map(mapAppointment);
}

export async function patientRequestRescheduleInSupabase(
  ref: string,
  contact: string,
  newDate: string,
  newTime: string,
  reason: string
): Promise<boolean> {
  const client = requireClient();
  const { data, error } = await client.rpc('patient_request_reschedule', {
    p_ref: ref,
    p_contact: contact,
    p_new_date: newDate,
    p_new_time: newTime,
    p_reason: reason,
  });
  if (error) throw new Error('Could not submit reschedule request.');
  return Boolean(data);
}

export async function patientRequestCancelInSupabase(
  ref: string,
  contact: string,
  reason: string
): Promise<boolean> {
  const client = requireClient();
  const { data, error } = await client.rpc('patient_request_cancel', {
    p_ref: ref,
    p_contact: contact,
    p_reason: reason,
  });
  if (error) throw new Error('Could not submit cancellation request.');
  return Boolean(data);
}

export async function patientUpdateContactInSupabase(
  ref: string,
  contact: string,
  newPhone: string,
  newEmail: string
): Promise<boolean> {
  const client = requireClient();
  const { data, error } = await client.rpc('patient_update_contact', {
    p_ref: ref,
    p_contact: contact,
    p_new_phone: newPhone,
    p_new_email: newEmail,
  });
  if (error) throw new Error('Could not update contact information.');
  return Boolean(data);
}

// ---------- Authenticated Admin Operations ----------

export async function fetchAdminData(): Promise<{
  appointments: Appointment[];
  messages: ContactMessage[];
  subscribers: NewsletterSubscriber[];
  departments: Department[];
  doctors: Doctor[];
  announcements: Announcement[];
  settings: SiteSettings | null;
}> {
  const client = requireClient();
  const [apts, msgs, subs, depts, docs, anns, settings] = await Promise.all([
    client.from('appointments').select('*').order('created_at', { ascending: false }).limit(250),
    client.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(200),
    client.from('newsletter_subscribers').select('*').order('subscribed_at', { ascending: false }).limit(300),
    client.from('departments').select('*').order('created_at', { ascending: true }),
    client.from('doctors').select('*').order('created_at', { ascending: true }),
    client.from('announcements').select('*').order('created_at', { ascending: false }).limit(50),
    client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
  ]);

  if (apts.error) throw apts.error;
  if (msgs.error) throw msgs.error;
  if (subs.error) throw subs.error;
  if (depts.error) throw depts.error;
  if (docs.error) throw docs.error;
  if (anns.error) throw anns.error;

  return {
    appointments: (apts.data || []).map(mapAppointment),
    messages: (msgs.data || []).map(mapMessage),
    subscribers: (subs.data || []).map(mapSubscriber),
    departments: (depts.data || []).map(mapDepartment),
    doctors: (docs.data || []).map(mapDoctor),
    announcements: (anns.data || []).map(mapAnnouncement),
    settings: settings.data ? mapSettings(settings.data) : null,
  };
}

export async function updateAppointmentInSupabase(
  id: string,
  patch: Partial<Appointment>
): Promise<void> {
  const client = requireClient();
  const dbPatch: Record<string, unknown> = {};
  if (patch.status !== undefined) dbPatch.status = patch.status;
  if (patch.adminNotes !== undefined) dbPatch.admin_notes = patch.adminNotes;
  if (patch.appointmentDate !== undefined) dbPatch.appointment_date = patch.appointmentDate;
  if (patch.appointmentTime !== undefined) dbPatch.appointment_time = patch.appointmentTime;
  const { error } = await client.from('appointments').update(dbPatch).eq('id', id);
  if (error) throw error;
}

export async function upsertDoctorInSupabase(doc: Doctor): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('doctors').upsert({
    id: doc.id,
    name: doc.name,
    department_id: doc.departmentId,
    specialty: doc.specialty,
    designation: doc.designation,
    bio: doc.bio,
    qualifications: doc.qualifications,
    photo_url: doc.photoUrl,
    available_days: doc.availableDays,
    available_slots: doc.availableSlots,
    active: doc.active,
    is_placeholder: Boolean(doc.isPlaceholder),
  });
  if (error) throw error;
}

export async function deleteDoctorInSupabase(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('doctors').delete().eq('id', id);
  if (error) throw error;
}

export async function upsertDepartmentInSupabase(dept: Department): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('departments').upsert({
    id: dept.id,
    name: dept.name,
    short_description: dept.shortDescription,
    full_description: dept.fullDescription,
    icon: dept.icon,
    benefits: dept.benefits,
    what_to_expect: dept.whatToExpect,
    active: dept.active,
    default_duration_minutes: dept.defaultDurationMinutes,
  });
  if (error) throw error;
}

export async function updateMessageStatusInSupabase(
  id: string,
  status: ContactMessage['status']
): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('contact_messages').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteMessageInSupabase(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('contact_messages').delete().eq('id', id);
  if (error) throw error;
}

export async function updateSettingsInSupabase(patch: SiteSettings): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('site_settings').upsert({
    id: 1,
    hospital_name: patch.hospitalName,
    tagline: patch.tagline,
    email: patch.email,
    primary_phone: patch.primaryPhone,
    secondary_phone: patch.secondaryPhone,
    whatsapp_number: patch.whatsappNumber,
    address: patch.address,
    opening_hours_outpatient: patch.openingHoursOutpatient,
    opening_hours_emergency: patch.openingHoursEmergency,
    vision: patch.vision,
    mission: patch.mission,
    core_values: patch.coreValues,
    about_history_note: patch.aboutHistoryNote,
    hero_headline: patch.heroHeadline,
    hero_subtext: patch.heroSubtext,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function addAnnouncementInSupabase(
  ann: Omit<Announcement, 'id' | 'createdAt'>
): Promise<Announcement> {
  const client = requireClient();
  const { data, error } = await client
    .from('announcements')
    .insert({
      title: ann.title,
      message: ann.message,
      category: ann.category,
      active: ann.active,
    })
    .select('*')
    .single();
  if (error || !data) throw error || new Error('Could not create announcement.');
  return mapAnnouncement(data);
}

export async function toggleAnnouncementInSupabase(id: string, active: boolean): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('announcements').update({ active }).eq('id', id);
  if (error) throw error;
}

export async function deleteAnnouncementInSupabase(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('announcements').delete().eq('id', id);
  if (error) throw error;
}
