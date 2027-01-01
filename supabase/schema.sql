-- ============================================================================
-- Bethrafah Medical Centre — Supabase PostgreSQL Schema & Security Policies
-- Run this script once in: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Site Settings (single row id = 1)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  hospital_name text not null default 'Bethrafah Medical Centre',
  tagline text not null default 'Caring for your body and soul',
  email text not null default 'bethrafahmedicalcentre@gmail.com',
  primary_phone text not null default '09030751072',
  secondary_phone text not null default '07068248465',
  whatsapp_number text not null default '2347068248465',
  address text not null default 'No. 10, Chief House Close, Angwan Doka, New Nyanya, Nasarawa State',
  opening_hours_outpatient text not null default 'Mon – Sat: 8:00 AM – 6:00 PM (Editable placeholder — confirm with management)',
  opening_hours_emergency text not null default 'Emergency & Urgent Care: Contact hospital lines before arrival',
  vision text not null default 'To be a trusted home of healing, recognised for excellent, compassionate and accessible healthcare that restores body and soul.',
  mission text not null default 'To provide quality, evidence-based healthcare through professional excellence, compassion, prevention, accessibility, and continuous improvement.',
  core_values text[] not null default array['Compassion', 'Integrity', 'Excellence', 'Respect', 'Teamwork'],
  about_history_note text not null default 'Hospital founding story and historical milestones can be updated directly from the Administrator Dashboard under Site Content once confirmed by hospital management.',
  hero_headline text not null default 'Exceptional Healthcare. Compassionate Healing.',
  hero_subtext text not null default 'At Bethrafah Medical Centre, we combine medical expertise, modern healthcare solutions, and compassionate patient care to promote healthier lives and restore hope.',
  updated_at timestamptz not null default now()
);

-- 2. Medical Departments
create table if not exists public.departments (
  id text primary key,
  name text not null,
  short_description text not null,
  full_description text not null,
  icon text not null default 'Stethoscope',
  image_url text,
  benefits text[] not null default array[]::text[],
  what_to_expect text not null default '',
  active boolean not null default true,
  default_duration_minutes integer not null default 30 check (default_duration_minutes between 5 and 240),
  created_at timestamptz not null default now()
);

-- 3. Specialist Doctors
create table if not exists public.doctors (
  id text primary key,
  name text not null,
  department_id text not null references public.departments(id) on update cascade,
  specialty text not null,
  designation text not null,
  bio text not null default '',
  qualifications text not null default '',
  photo_url text not null default '',
  available_days text[] not null default array['Mon','Tue','Wed','Thu','Fri'],
  available_slots text[] not null default array['08:30 AM','09:30 AM','10:30 AM','01:00 PM','02:00 PM','03:30 PM'],
  active boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Online Appointments
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference_number text unique not null,
  patient_name text not null check (char_length(patient_name) >= 3 and char_length(patient_name) <= 150),
  gender text not null check (gender in ('Female', 'Male', 'Prefer not to say')),
  date_of_birth date not null,
  phone text not null check (char_length(phone) >= 7 and char_length(phone) <= 25),
  email text not null check (char_length(email) >= 5 and char_length(email) <= 160),
  department_id text not null,
  department_name text not null,
  doctor_id text not null default '',
  doctor_name text not null default 'First Available Specialist',
  appointment_date date not null,
  appointment_time text not null,
  appointment_type text not null check (appointment_type in ('Physical Consultation', 'Follow-up Consultation', 'Specialist Consultation')),
  health_concern text not null check (char_length(health_concern) >= 8 and char_length(health_concern) <= 1000),
  additional_info text not null default '' check (char_length(additional_info) <= 1000),
  consent_accepted boolean not null check (consent_accepted = true),
  status text not null default 'PENDING' check (status in (
    'PENDING',
    'CONFIRMED',
    'RESCHEDULE_REQUESTED',
    'CANCEL_REQUESTED',
    'COMPLETED',
    'REJECTED',
    'CANCELLED'
  )),
  admin_notes text not null default '',
  requested_reschedule_date date,
  requested_reschedule_time text,
  patient_request_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Prevent duplicate active bookings for the same doctor/date/time slot
create unique index if not exists idx_unique_active_doctor_slot
  on public.appointments (doctor_id, appointment_date, appointment_time)
  where doctor_id <> '' and status not in ('CANCELLED', 'REJECTED');

-- Prevent duplicate active bookings for unassigned department slot at same date/time
create unique index if not exists idx_unique_active_dept_slot
  on public.appointments (department_id, appointment_date, appointment_time)
  where doctor_id = '' and status not in ('CANCELLED', 'REJECTED');

-- 5. Contact Form Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) >= 2 and char_length(name) <= 120),
  email text not null check (char_length(email) >= 5 and char_length(email) <= 160),
  phone text not null default '',
  subject text not null check (char_length(subject) >= 3 and char_length(subject) <= 160),
  message text not null check (char_length(message) >= 10 and char_length(message) <= 3000),
  status text not null default 'NEW' check (status in ('NEW', 'READ', 'REPLIED')),
  created_at timestamptz not null default now()
);

-- 6. Hospital Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  category text not null default 'Clinic Notice' check (category in ('Clinic Notice', 'Health Drive', 'Schedule Update')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null check (char_length(email) >= 5 and char_length(email) <= 160),
  subscribed_at timestamptz not null default now()
);

-- Auto-update updated_at trigger for appointments
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_appointments_updated_at on public.appointments;
create trigger trg_appointments_updated_at
  before update on public.appointments
  for each row execute function public.touch_updated_at();

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table public.site_settings enable row level security;
alter table public.departments enable row level security;
alter table public.doctors enable row level security;
alter table public.appointments enable row level security;
alter table public.contact_messages enable row level security;
alter table public.announcements enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public Read Policies (non-PII catalog data only)
drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings" on public.site_settings
  for select using (true);

drop policy if exists "Public read active departments" on public.departments;
create policy "Public read active departments" on public.departments
  for select using (active = true or auth.role() = 'authenticated');

drop policy if exists "Public read active doctors" on public.doctors;
create policy "Public read active doctors" on public.doctors
  for select using (active = true or auth.role() = 'authenticated');

drop policy if exists "Public read active announcements" on public.announcements;
create policy "Public read active announcements" on public.announcements
  for select using (active = true or auth.role() = 'authenticated');

-- Public Insert Policies (strictly constrained — no PII SELECT allowed for anon!)
drop policy if exists "Public create pending appointments" on public.appointments;
create policy "Public create pending appointments" on public.appointments
  for insert with check (
    status = 'PENDING'
    and consent_accepted = true
    and appointment_date >= current_date
  );

drop policy if exists "Public submit contact messages" on public.contact_messages;
create policy "Public submit contact messages" on public.contact_messages
  for insert with check (status = 'NEW');

drop policy if exists "Public subscribe newsletter" on public.newsletter_subscribers;
create policy "Public subscribe newsletter" on public.newsletter_subscribers
  for insert with check (char_length(email) >= 5);

-- Authenticated Staff Admin Policies (manage via Supabase Auth -> Users)
drop policy if exists "Staff manage site settings" on public.site_settings;
create policy "Staff manage site settings" on public.site_settings
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Staff manage departments" on public.departments;
create policy "Staff manage departments" on public.departments
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Staff manage doctors" on public.doctors;
create policy "Staff manage doctors" on public.doctors
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Staff manage appointments" on public.appointments;
create policy "Staff manage appointments" on public.appointments
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Staff manage contact messages" on public.contact_messages;
create policy "Staff manage contact messages" on public.contact_messages
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Staff manage announcements" on public.announcements;
create policy "Staff manage announcements" on public.announcements
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "Staff read subscribers" on public.newsletter_subscribers;
create policy "Staff read subscribers" on public.newsletter_subscribers
  for select using (auth.role() = 'authenticated');

-- ============================================================================
-- Safe Privacy-Preserving RPC Functions for Booking Form & Patient Portal
-- ============================================================================

-- 1. Return ONLY blocked time slot strings for a date (zero patient PII exposed)
create or replace function public.get_booked_slots(
  p_date date,
  p_department_id text,
  p_doctor_id text default ''
)
returns table (appointment_time text)
language sql
security definer
set search_path = public
as $$
  select a.appointment_time
  from public.appointments a
  where a.appointment_date = p_date
    and a.status not in ('CANCELLED', 'REJECTED')
    and (
      (coalesce(p_doctor_id, '') <> '' and a.doctor_id = p_doctor_id)
      or (coalesce(p_doctor_id, '') = '' and a.department_id = p_department_id and a.doctor_id = '')
    );
$$;

grant execute on function public.get_booked_slots(date, text, text) to anon, authenticated;

-- 2. Lookup appointment(s) ONLY when reference number AND phone/email match
create or replace function public.lookup_patient_appointments(
  p_ref text,
  p_contact text
)
returns setof public.appointments
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text := upper(trim(coalesce(p_ref, '')));
  v_contact text := lower(regexp_replace(trim(coalesce(p_contact, '')), '\s+', '', 'g'));
  v_match public.appointments%rowtype;
begin
  if v_ref = '' or v_contact = '' then
    return;
  end if;

  select * into v_match
  from public.appointments a
  where upper(a.reference_number) = v_ref
    and (
      lower(regexp_replace(a.phone, '\s+', '', 'g')) = v_contact
      or lower(a.email) = v_contact
    )
  limit 1;

  if not found then
    return;
  end if;

  return query
    select *
    from public.appointments a
    where lower(regexp_replace(a.phone, '\s+', '', 'g')) = lower(regexp_replace(v_match.phone, '\s+', '', 'g'))
       or lower(a.email) = lower(v_match.email)
    order by a.created_at desc
    limit 20;
end;
$$;

grant execute on function public.lookup_patient_appointments(text, text) to anon, authenticated;

-- 3. Patient reschedule request (verifies ref + contact ownership)
create or replace function public.patient_request_reschedule(
  p_ref text,
  p_contact text,
  p_new_date date,
  p_new_time text,
  p_reason text default ''
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  if p_new_date < current_date then
    return false;
  end if;

  update public.appointments
  set
    status = 'RESCHEDULE_REQUESTED',
    requested_reschedule_date = p_new_date,
    requested_reschedule_time = trim(p_new_time),
    patient_request_reason = left(trim(coalesce(p_reason, '')), 500)
  where upper(reference_number) = upper(trim(p_ref))
    and (
      lower(regexp_replace(phone, '\s+', '', 'g')) = lower(regexp_replace(trim(p_contact), '\s+', '', 'g'))
      or lower(email) = lower(trim(p_contact))
    )
    and status not in ('CANCELLED', 'COMPLETED', 'REJECTED');

  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

grant execute on function public.patient_request_reschedule(text, text, date, text, text) to anon, authenticated;

-- 4. Patient cancellation request
create or replace function public.patient_request_cancel(
  p_ref text,
  p_contact text,
  p_reason text default ''
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  update public.appointments
  set
    status = 'CANCEL_REQUESTED',
    patient_request_reason = left(trim(coalesce(p_reason, '')), 500)
  where upper(reference_number) = upper(trim(p_ref))
    and (
      lower(regexp_replace(phone, '\s+', '', 'g')) = lower(regexp_replace(trim(p_contact), '\s+', '', 'g'))
      or lower(email) = lower(trim(p_contact))
    )
    and status not in ('CANCELLED', 'COMPLETED', 'REJECTED');

  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

grant execute on function public.patient_request_cancel(text, text, text) to anon, authenticated;

-- 5. Patient update own phone/email
create or replace function public.patient_update_contact(
  p_ref text,
  p_contact text,
  p_new_phone text,
  p_new_email text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  update public.appointments
  set
    phone = trim(p_new_phone),
    email = trim(p_new_email)
  where upper(reference_number) = upper(trim(p_ref))
    and (
      lower(regexp_replace(phone, '\s+', '', 'g')) = lower(regexp_replace(trim(p_contact), '\s+', '', 'g'))
      or lower(email) = lower(trim(p_contact))
    );

  get diagnostics v_updated = row_count;
  return v_updated > 0;
end;
$$;

grant execute on function public.patient_update_contact(text, text, text, text) to anon, authenticated;

-- ============================================================================
-- Seed Initial Hospital Data
-- ============================================================================

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

insert into public.departments (id, name, short_description, full_description, icon, benefits, what_to_expect, active, default_duration_minutes)
values
  ('dept-general', 'General Consultation and Family Medicine', 'Comprehensive primary care for adults, seniors, and families across acute and chronic conditions.', 'Our Family Medicine team provides continuity of care for every stage of life. From routine health screenings and preventive counselling to the diagnosis and ongoing management of chronic conditions such as hypertension and diabetes, every visit begins with careful listening and evidence-based guidance.', 'Stethoscope', array['Thorough medical history review and physical examination','Coordinated referrals to specialist departments when required','Chronic disease monitoring and lifestyle counselling','Preventive health checks and routine wellness screening'], 'Please arrive 15 minutes before your scheduled consultation with any previous medical notes, lab results, or current medication list.', true, 30),
  ('dept-paediatrics', 'Paediatrics', 'Gentle, family-centred medical care for newborns, infants, children, and adolescents.', 'Children deserve calm, reassuring medical care tailored to their growth and developmental needs. Our paediatrics service supports parents from newborn checks and childhood immunisations through acute illness management, nutrition guidance, and adolescent wellness.', 'Baby', array['Newborn, infant, and adolescent developmental assessments','Childhood immunisation guidance and schedule tracking','Prompt management of common childhood fevers and infections','Parental counselling on nutrition, growth, and preventive care'], 'Bring your child''s immunisation card and any recent temperature or symptom notes so our clinician can make an accurate, calm assessment.', true, 30),
  ('dept-obgyn', 'Obstetrics and Gynaecology', 'Trusted antenatal, delivery, postnatal, and comprehensive women''s health care.', 'We walk beside women through every season of life with dignity, confidentiality, and clinical precision. Services span routine gynaecological consultations, antenatal clinics, safe delivery planning, postnatal recovery, menstrual health, and preventive screenings.', 'HeartHandshake', array['Structured antenatal monitoring and birth preparedness','Compassionate postnatal follow-up for mother and baby','Confidential assessment of reproductive and menstrual health','Preventive women''s wellness and screening consultations'], 'Appointments are conducted in a private, respectful consultation room. Expect clear explanations of any recommended scans or laboratory tests.', true, 40),
  ('dept-fertility', 'Fertility and IVF', 'Private fertility assessment, couples'' counselling, and assisted reproduction support.', 'Navigating fertility questions can feel overwhelming. Our Fertility and IVF consultation service offers respectful, confidential diagnostic assessment, hormonal evaluation, ovulation guidance, counselling, and structured referral or assisted reproduction pathways.', 'Flower2', array['Confidential initial fertility evaluation for individuals and couples','Diagnostic workup coordination including ultrasound and hormone panels','Individualised counselling and transparent next-step guidance','Supportive follow-up throughout every phase of care'], 'Where possible, couples are encouraged to attend the initial assessment together with any prior investigation reports.', true, 45),
  ('dept-maternal', 'Maternal and Child Health', 'Integrated health support for mothers and young children, including immunisation.', 'Focused on safeguarding the health of mothers and children in our community, this service brings together antenatal education, routine immunisation clinics, growth monitoring, breastfeeding support, and early childhood preventive advice.', 'Users', array['Routine maternal check-ups and nutrition education','Scheduled child immunisation and growth chart monitoring','Lactation guidance and early newborn care coaching','Family-centred health education for lasting wellness'], 'Our nursing and clinical team will review your maternal or child health booklet and outline upcoming recommended visits.', true, 30),
  ('dept-lab', 'Laboratory and Diagnostics', 'Reliable diagnostic testing and clinical investigations that guide accurate treatment.', 'Accurate diagnosis is the foundation of safe, effective treatment. Our laboratory and diagnostics unit performs essential clinical investigations with strict quality control, confidentiality, and timely turnaround to support physician decision-making.', 'Microscope', array['Haematology, biochemistry, and routine screening investigations','Strict sample handling, safety, and confidentiality standards','Diagnostic support coordinated directly with your consulting doctor','Clear result interpretation during follow-up consultation'], 'Some blood tests require fasting beforehand. Our reception staff will confirm any preparation instructions when approving your booking.', true, 20),
  ('dept-pharmacy', 'Pharmacy', 'Dispensing of prescribed medicines, medication counselling, and essential health products.', 'Our pharmacy provides quality-assured prescribed medications and everyday health essentials under professional pharmacist supervision. Patients receive clear guidance on dosage, potential side effects, and safe storage before heading home.', 'Pill', array['Accurate dispensing of hospital and valid outside prescriptions','One-on-one medication dosage and safety counselling','Guidance on drug interactions and adherence','Convenient access directly following your consultation'], 'Please present your valid prescription and inform the pharmacist of any known drug allergies or supplements you currently take.', true, 15),
  ('dept-emergency', 'Emergency and Referral Services', 'Prompt urgent medical assessment, stabilisation, and coordinated specialist referral.', 'When urgent health concerns arise, timely triage matters. Our team delivers prompt assessment and stabilisation for acute presentations and facilitates structured, safe referrals to tertiary or super-specialist centres whenever advanced intervention is required.', 'Ambulance', array['Rapid clinical triage and initial stabilisation','Clear communication with family members throughout care','Documented, coordinated referral letters and handover summaries','Direct emergency phone access via official hospital numbers'], 'For life-threatening emergencies, do not wait for an online booking — call 09030751072 or 07068248465 immediately or proceed straight to the hospital.', true, 30)
on conflict (id) do nothing;

insert into public.doctors (id, name, department_id, specialty, designation, bio, qualifications, photo_url, available_days, available_slots, active, is_placeholder)
values
  ('doc-1', 'Dr. Kennedy Ameh Benedict', 'dept-general', 'General Consultation and Family Medicine', 'Medical Director | Head of Clinical Services | Healthcare Administrator', E'Dr. Kennedy Ameh Benedict is a medical practitioner, healthcare administrator, and public health professional with over seven years of experience in clinical medicine, healthcare management, and institutional leadership. He serves as the Medical Director of Bethrafah Medical Centre Ltd, where he provides strategic direction, clinical oversight, and administrative leadership towards establishing a sustainable, patient-centred healthcare institution committed to excellence in service delivery.\n\nHe is also the Medical Director and Head of Clinical Services at LifePoint Medical Centre, Mararaba, Nasarawa State, Nigeria, where he provides strategic and clinical leadership, oversees healthcare operations, and drives the institution''s growth and development. There, he has been instrumental in coordinating clinical services, strengthening healthcare delivery systems, supervising medical personnel, improving patient care processes, and promoting efficient hospital administration across general medical practice, paediatric care, emergency medicine, surgical services, and laboratory investigations.\n\nWith a strong background in clinical practice and healthcare administration, Dr. Kennedy brings together medical expertise, organisational leadership, and a deep commitment to improving healthcare outcomes. His leadership philosophy centres on strengthening healthcare systems, promoting professional standards, enhancing operational efficiency, and ensuring that patients receive compassionate, timely, and quality medical attention.\n\nHe is particularly passionate about making quality healthcare accessible, affordable, and responsive to community needs. His contributions extend beyond hospital-based practice to include community health education, preventive healthcare initiatives, medical outreach, and the promotion of patient-centred care. He also advocates for improved healthcare documentation, electronic medical records, operational efficiency, and the integration of technology into healthcare delivery.\n\nDr. Kennedy graduated in 2019 and holds a Master of Public Health (MPH), further strengthening his interests in health systems management, disease prevention, health policy, and population health development. His professional competencies include clinical medicine, emergency care, paediatric services, cardiovascular assessment, ECG interpretation, clinical administration, healthcare management, and multidisciplinary team coordination.\n\nDriven by a vision to contribute meaningfully to healthcare development in Nigeria and beyond, Dr. Kennedy is committed to building sustainable healthcare institutions that combine clinical excellence, compassionate service, innovation, and effective management. His guiding philosophy is that quality healthcare should be accessible to everyone, delivered with dignity, professionalism, and better value for patients'' time and resources.', 'Medical Practitioner (Graduated 2019) · Master of Public Health (MPH)', '/assets/aistudio/WhatsApp_Image_2027-01-01_at_14.26.47_b95222eb.jpeg', array['Mon','Tue','Wed','Thu','Fri'], array['08:30 AM','09:30 AM','10:30 AM','01:00 PM','02:00 PM','03:30 PM'], true, false),
  ('doc-2', 'Dr. Amina Balogun', 'dept-obgyn', 'Obstetrics and Gynaecology', 'Consultant Obstetrician & Gynaecologist (Placeholder Profile)', 'Committed to dignified women''s healthcare across antenatal care, safe delivery planning, gynaecological wellness, and fertility counselling.', 'Profile details editable in Admin Dashboard', '', array['Mon','Tue','Thu','Fri','Sat'], array['09:30 AM','10:30 AM','11:30 AM','02:00 PM','03:30 PM','04:30 PM'], true, true),
  ('doc-3', 'Dr. Chinedu Nwosu', 'dept-paediatrics', 'Paediatrics', 'Consultant Paediatrician (Placeholder Profile)', 'Focused on newborn care, childhood immunisations, growth monitoring, and helping parents navigate acute childhood illnesses with confidence.', 'Profile details editable in Admin Dashboard', '', array['Mon','Wed','Thu','Fri','Sat'], array['08:30 AM','09:30 AM','11:30 AM','01:00 PM','03:30 PM'], true, true),
  ('doc-4', 'Dr. Zainab Musa', 'dept-fertility', 'Fertility and IVF', 'Fertility & Reproductive Health Specialist (Placeholder Profile)', 'Provides confidential fertility evaluations, couples'' counselling, and compassionate coordination through every stage of reproductive care.', 'Profile details editable in Admin Dashboard', '', array['Tue','Wed','Fri'], array['09:30 AM','11:30 AM','02:00 PM','04:30 PM'], true, true)
on conflict (id) do nothing;

insert into public.announcements (title, message, category, active)
values
  ('Online Appointment Requests Now Open', 'Submit your preferred department, date, and consultation time online. All requests remain PENDING until confirmed by our reception team via phone or email.', 'Clinic Notice', true)
on conflict do nothing;
