import { HOSPITAL_ASSETS } from '../constants/assets';
import { HospitalStore } from '../types';

const todayISO = () => new Date().toISOString().split('T')[0];

const offsetDateISO = (daysFromToday: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().split('T')[0];
};

export const DEFAULT_TIME_SLOTS = [
  '08:30 AM',
  '09:30 AM',
  '10:30 AM',
  '11:30 AM',
  '01:00 PM',
  '02:00 PM',
  '03:30 PM',
  '04:30 PM',
];

export const INITIAL_STORE: HospitalStore = {
  settings: {
    hospitalName: 'Bethrafah Medical Centre',
    tagline: 'Caring for your body and soul',
    email: 'bethrafahmedicalcentre@gmail.com',
    primaryPhone: '09030751073',
    secondaryPhone: '07068248465',
    whatsappNumber: '2349030751073',
    address: 'No. 10, Chief House Close, Angwan Doka, New Nyanya, Nasarawa State',
    openingHoursOutpatient: 'Mon – Sat: 8:00 AM – 6:00 PM (Editable placeholder — confirm with management)',
    openingHoursEmergency: 'Emergency & Urgent Care: Contact hospital lines before arrival',
    vision:
      'To be a trusted home of healing, recognised for excellent, compassionate and accessible healthcare that restores body and soul.',
    mission:
      'To provide quality, evidence-based healthcare through professional excellence, compassion, prevention, accessibility, and continuous improvement.',
    coreValues: ['Compassion', 'Integrity', 'Excellence', 'Respect', 'Teamwork'],
    aboutHistoryNote:
      'Hospital founding story and historical milestones can be updated directly from the Administrator Dashboard under Site Content once confirmed by hospital management.',
    heroHeadline: 'Exceptional Healthcare. Compassionate Healing.',
    heroSubtext:
      'At Bethrafah Medical Centre, we combine medical expertise, modern healthcare solutions, and compassionate patient care to promote healthier lives and restore hope.',
  },
  departments: [
    {
      id: 'dept-general',
      name: 'General Consultation and Family Medicine',
      shortDescription: 'Comprehensive primary care for adults, seniors, and families across acute and chronic conditions.',
      fullDescription:
        'Our Family Medicine team provides continuity of care for every stage of life. From routine health screenings and preventive counselling to the diagnosis and ongoing management of chronic conditions such as hypertension and diabetes, every visit begins with careful listening and evidence-based guidance.',
      icon: 'Stethoscope',
      image: HOSPITAL_ASSETS.heroCare,
      benefits: [
        'Thorough medical history review and physical examination',
        'Coordinated referrals to specialist departments when required',
        'Chronic disease monitoring and lifestyle counselling',
        'Preventive health checks and routine wellness screening',
      ],
      whatToExpect:
        'Please arrive 15 minutes before your scheduled consultation with any previous medical notes, lab results, or current medication list.',
      active: true,
      defaultDurationMinutes: 30,
    },
    {
      id: 'dept-paediatrics',
      name: 'Paediatrics',
      shortDescription: 'Gentle, family-centred medical care for newborns, infants, children, and adolescents.',
      fullDescription:
        'Children deserve calm, reassuring medical care tailored to their growth and developmental needs. Our paediatrics service supports parents from newborn checks and childhood immunisations through acute illness management, nutrition guidance, and adolescent wellness.',
      icon: 'Baby',
      benefits: [
        'Newborn, infant, and adolescent developmental assessments',
        'Childhood immunisation guidance and schedule tracking',
        'Prompt management of common childhood fevers and infections',
        'Parental counselling on nutrition, growth, and preventive care',
      ],
      whatToExpect:
        'Bring your child’s immunisation card and any recent temperature or symptom notes so our clinician can make an accurate, calm assessment.',
      active: true,
      defaultDurationMinutes: 30,
    },
    {
      id: 'dept-obgyn',
      name: 'Obstetrics and Gynaecology',
      shortDescription: 'Trusted antenatal, delivery, postnatal, and comprehensive women’s health care.',
      fullDescription:
        'We walk beside women through every season of life with dignity, confidentiality, and clinical precision. Services span routine gynaecological consultations, antenatal clinics, safe delivery planning, postnatal recovery, menstrual health, and preventive screenings.',
      icon: 'HeartHandshake',
      image: HOSPITAL_ASSETS.maternalLab,
      benefits: [
        'Structured antenatal monitoring and birth preparedness',
        'Compassionate postnatal follow-up for mother and baby',
        'Confidential assessment of reproductive and menstrual health',
        'Preventive women’s wellness and screening consultations',
      ],
      whatToExpect:
        'Appointments are conducted in a private, respectful consultation room. Expect clear explanations of any recommended scans or laboratory tests.',
      active: true,
      defaultDurationMinutes: 40,
    },
    {
      id: 'dept-fertility',
      name: 'Fertility and IVF',
      shortDescription: 'Private fertility assessment, couples’ counselling, and assisted reproduction support.',
      fullDescription:
        'Navigating fertility questions can feel overwhelming. Our Fertility and IVF consultation service offers respectful, confidential diagnostic assessment, hormonal evaluation, ovulation guidance, counselling, and structured referral or assisted reproduction pathways.',
      icon: 'Sparkles',
      benefits: [
        'Confidential initial fertility evaluation for individuals and couples',
        'Diagnostic workup coordination including ultrasound and hormone panels',
        'Individualised counselling and transparent next-step guidance',
        'Supportive follow-up throughout every phase of care',
      ],
      whatToExpect:
        'Where possible, couples are encouraged to attend the initial assessment together with any prior investigation reports.',
      active: true,
      defaultDurationMinutes: 45,
    },
    {
      id: 'dept-maternal',
      name: 'Maternal and Child Health',
      shortDescription: 'Integrated health support for mothers and young children, including immunisation.',
      fullDescription:
        'Focused on safeguarding the health of mothers and children in our community, this service brings together antenatal education, routine immunisation clinics, growth monitoring, breastfeeding support, and early childhood preventive advice.',
      icon: 'Users',
      image: HOSPITAL_ASSETS.maternalLab,
      benefits: [
        'Routine maternal check-ups and nutrition education',
        'Scheduled child immunisation and growth chart monitoring',
        'Lactation guidance and early newborn care coaching',
        'Family-centred health education for lasting wellness',
      ],
      whatToExpect:
        'Our nursing and clinical team will review your maternal or child health booklet and outline upcoming recommended visits.',
      active: true,
      defaultDurationMinutes: 30,
    },
    {
      id: 'dept-lab',
      name: 'Laboratory and Diagnostics',
      shortDescription: 'Reliable diagnostic testing and clinical investigations that guide accurate treatment.',
      fullDescription:
        'Accurate diagnosis is the foundation of safe, effective treatment. Our laboratory and diagnostics unit performs essential clinical investigations with strict quality control, confidentiality, and timely turnaround to support physician decision-making.',
      icon: 'Microscope',
      benefits: [
        'Haematology, biochemistry, and routine screening investigations',
        'Strict sample handling, safety, and confidentiality standards',
        'Diagnostic support coordinated directly with your consulting doctor',
        'Clear result interpretation during follow-up consultation',
      ],
      whatToExpect:
        'Some blood tests require fasting beforehand. Our reception staff will confirm any preparation instructions when approving your booking.',
      active: true,
      defaultDurationMinutes: 20,
    },
    {
      id: 'dept-pharmacy',
      name: 'Pharmacy',
      shortDescription: 'Dispensing of prescribed medicines, medication counselling, and essential health products.',
      fullDescription:
        'Our pharmacy provides quality-assured prescribed medications and everyday health essentials under professional pharmacist supervision. Patients receive clear guidance on dosage, potential side effects, and safe storage before heading home.',
      icon: 'Pill',
      benefits: [
        'Accurate dispensing of hospital and valid outside prescriptions',
        'One-on-one medication dosage and safety counselling',
        'Guidance on drug interactions and adherence',
        'Convenient access directly following your consultation',
      ],
      whatToExpect:
        'Please present your valid prescription and inform the pharmacist of any known drug allergies or supplements you currently take.',
      active: true,
      defaultDurationMinutes: 15,
    },
    {
      id: 'dept-emergency',
      name: 'Emergency and Referral Services',
      shortDescription: 'Prompt urgent medical assessment, stabilisation, and coordinated specialist referral.',
      fullDescription:
        'When urgent health concerns arise, timely triage matters. Our team delivers prompt assessment and stabilisation for acute presentations and facilitates structured, safe referrals to tertiary or super-specialist centres whenever advanced intervention is required.',
      icon: 'Ambulance',
      benefits: [
        'Rapid clinical triage and initial stabilisation',
        'Clear communication with family members throughout care',
        'Documented, coordinated referral letters and handover summaries',
        'Direct emergency phone access via official hospital numbers',
      ],
      whatToExpect:
        'For life-threatening emergencies, do not wait for an online booking — call 09030751073 or 07068248465 immediately or proceed straight to the hospital.',
      active: true,
      defaultDurationMinutes: 30,
    },
  ],
  doctors: [
    {
      id: 'doc-1',
      name: 'Dr. Kennedy Ameh Benedict',
      departmentId: 'dept-general',
      specialty: 'General Consultation and Family Medicine',
      designation: 'Medical Director | Head of Clinical Services | Healthcare Administrator',
      bio: [
        'Dr. Kennedy Ameh Benedict is a medical practitioner, healthcare administrator, and public health professional with over seven years of experience in clinical medicine, healthcare management, and institutional leadership. He serves as the Medical Director of Bethrafah Medical Centre Ltd, where he provides strategic direction, clinical oversight, and administrative leadership towards establishing a sustainable, patient-centred healthcare institution committed to excellence in service delivery.',
        'He is also the Medical Director and Head of Clinical Services at LifePoint Medical Centre, Mararaba, Nasarawa State, Nigeria, where he provides strategic and clinical leadership, oversees healthcare operations, and drives the institution’s growth and development. There, he has been instrumental in coordinating clinical services, strengthening healthcare delivery systems, supervising medical personnel, improving patient care processes, and promoting efficient hospital administration across general medical practice, paediatric care, emergency medicine, surgical services, and laboratory investigations.',
        'With a strong background in clinical practice and healthcare administration, Dr. Kennedy brings together medical expertise, organisational leadership, and a deep commitment to improving healthcare outcomes. His leadership philosophy centres on strengthening healthcare systems, promoting professional standards, enhancing operational efficiency, and ensuring that patients receive compassionate, timely, and quality medical attention.',
        'He is particularly passionate about making quality healthcare accessible, affordable, and responsive to community needs. His contributions extend beyond hospital-based practice to include community health education, preventive healthcare initiatives, medical outreach, and the promotion of patient-centred care. He also advocates for improved healthcare documentation, electronic medical records, operational efficiency, and the integration of technology into healthcare delivery.',
        'Dr. Kennedy graduated in 2019 and holds a Master of Public Health (MPH), further strengthening his interests in health systems management, disease prevention, health policy, and population health development. His professional competencies include clinical medicine, emergency care, paediatric services, cardiovascular assessment, ECG interpretation, clinical administration, healthcare management, and multidisciplinary team coordination.',
        'Driven by a vision to contribute meaningfully to healthcare development in Nigeria and beyond, Dr. Kennedy is committed to building sustainable healthcare institutions that combine clinical excellence, compassionate service, innovation, and effective management. His guiding philosophy is that quality healthcare should be accessible to everyone, delivered with dignity, professionalism, and better value for patients’ time and resources.',
      ].join('\n\n'),
      qualifications: 'Medical Practitioner (Graduated 2019) · Master of Public Health (MPH)',
      photoUrl: HOSPITAL_ASSETS.doctorCmd,
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      availableSlots: ['08:30 AM', '09:30 AM', '10:30 AM', '01:00 PM', '02:00 PM', '03:30 PM'],
      active: true,
      isPlaceholder: false,
    },
    {
      id: 'doc-2',
      name: 'Dr. Amina Balogun',
      departmentId: 'dept-obgyn',
      specialty: 'Obstetrics and Gynaecology',
      designation: 'Consultant Obstetrician & Gynaecologist (Placeholder Profile)',
      bio: 'Committed to dignified women’s healthcare across antenatal care, safe delivery planning, gynaecological wellness, and fertility counselling.',
      qualifications: 'Profile details editable in Admin Dashboard',
      photoUrl: HOSPITAL_ASSETS.doctorObgyn,
      availableDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
      availableSlots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '04:30 PM'],
      active: true,
      isPlaceholder: true,
    },
    {
      id: 'doc-3',
      name: 'Dr. Chinedu Nwosu',
      departmentId: 'dept-paediatrics',
      specialty: 'Paediatrics',
      designation: 'Consultant Paediatrician (Placeholder Profile)',
      bio: 'Focused on newborn care, childhood immunisations, growth monitoring, and helping parents navigate acute childhood illnesses with confidence.',
      qualifications: 'Profile details editable in Admin Dashboard',
      photoUrl: HOSPITAL_ASSETS.doctorPaediatrics,
      availableDays: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
      availableSlots: ['08:30 AM', '09:30 AM', '11:30 AM', '01:00 PM', '03:30 PM'],
      active: true,
      isPlaceholder: true,
    },
    {
      id: 'doc-4',
      name: 'Dr. Zainab Musa',
      departmentId: 'dept-fertility',
      specialty: 'Fertility and IVF',
      designation: 'Fertility & Reproductive Health Specialist (Placeholder Profile)',
      bio: 'Provides confidential fertility evaluations, couples’ counselling, and compassionate coordination through every stage of reproductive care.',
      qualifications: 'Profile details editable in Admin Dashboard',
      photoUrl: '',
      availableDays: ['Tue', 'Wed', 'Fri'],
      availableSlots: ['09:30 AM', '11:30 AM', '02:00 PM', '04:30 PM'],
      active: true,
      isPlaceholder: true,
    },
  ],
  appointments: [
    {
      id: 'apt-sample-1',
      referenceNumber: 'BMC-2026-1041',
      patientName: 'Grace Danjuma',
      gender: 'Female',
      dateOfBirth: '1992-05-14',
      phone: '08030001122',
      email: 'grace.sample@example.com',
      departmentId: 'dept-obgyn',
      departmentName: 'Obstetrics and Gynaecology',
      doctorId: 'doc-2',
      doctorName: 'Dr. Amina Balogun',
      appointmentDate: offsetDateISO(1),
      appointmentTime: '10:30 AM',
      appointmentType: 'Specialist Consultation',
      healthConcern: 'Routine antenatal check-up and ultrasound review.',
      additionalInfo: 'Sample booking record for workflow demonstration.',
      consentAccepted: true,
      status: 'PENDING',
      adminNotes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isSample: true,
    },
    {
      id: 'apt-sample-2',
      referenceNumber: 'BMC-2026-1042',
      patientName: 'Ibrahim Bello',
      gender: 'Male',
      dateOfBirth: '1984-09-22',
      phone: '08050003344',
      email: 'ibrahim.sample@example.com',
      departmentId: 'dept-general',
      departmentName: 'General Consultation and Family Medicine',
      doctorId: 'doc-1',
      doctorName: 'Dr. Kennedy Ameh Benedict',
      appointmentDate: todayISO(),
      appointmentTime: '09:30 AM',
      appointmentType: 'Follow-up Consultation',
      healthConcern: 'Blood pressure follow-up and medication review.',
      additionalInfo: 'Sample confirmed booking.',
      consentAccepted: true,
      status: 'CONFIRMED',
      adminNotes: 'Confirmed via phone call. Bring previous blood pressure log.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isSample: true,
    },
    {
      id: 'apt-sample-3',
      referenceNumber: 'BMC-2026-1043',
      patientName: 'Samuel Adeyemi',
      gender: 'Male',
      dateOfBirth: '2019-11-03',
      phone: '08090005566',
      email: 'parent.sample@example.com',
      departmentId: 'dept-paediatrics',
      departmentName: 'Paediatrics',
      doctorId: 'doc-3',
      doctorName: 'Dr. Chinedu Nwosu',
      appointmentDate: offsetDateISO(3),
      appointmentTime: '01:00 PM',
      appointmentType: 'Physical Consultation',
      healthConcern: 'Routine growth check and immunisation review.',
      additionalInfo: 'Sample record.',
      consentAccepted: true,
      status: 'CONFIRMED',
      adminNotes: 'Reminded parent to bring immunisation card.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isSample: true,
    },
  ],
  messages: [
    {
      id: 'msg-sample-1',
      name: 'Blessing Okoro',
      email: 'blessing.sample@example.com',
      phone: '08020009911',
      subject: 'Antenatal clinic schedule enquiry',
      message:
        'Good day, I would like to confirm which days your antenatal clinic holds and what documents I should bring for registration. (Sample message)',
      status: 'NEW',
      createdAt: new Date().toISOString(),
    },
  ],
  announcements: [
    {
      id: 'ann-1',
      title: 'Online Appointment Requests Now Open',
      message:
        'Submit your preferred department, date, and consultation time online. All requests remain PENDING until confirmed by our reception team via phone or email.',
      category: 'Clinic Notice',
      active: true,
      createdAt: new Date().toISOString(),
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      category: 'Appointments',
      question: 'Is my online appointment confirmed immediately after submitting?',
      answer:
        'No. Every online booking is initially marked as PENDING. Our hospital reception team reviews availability and contacts you directly to confirm your appointment slot.',
    },
    {
      id: 'faq-2',
      category: 'Appointments',
      question: 'How can I reschedule or cancel my appointment?',
      answer:
        'Open the Patient Portal inside Patient Resources and enter your unique reference number (e.g., BMC-2026-1041) along with your registered phone number or email. You can submit a reschedule or cancellation request directly.',
    },
    {
      id: 'faq-3',
      category: 'Hospital Visit',
      question: 'What should I bring to my first consultation?',
      answer:
        'Please bring a valid form of identification, your appointment reference number, any previous medical reports or laboratory results, and a list of medications you are currently taking.',
    },
    {
      id: 'faq-4',
      category: 'Services',
      question: 'Can I book directly for laboratory tests or fertility counselling?',
      answer:
        'Yes. Select Laboratory and Diagnostics or Fertility and IVF under Preferred Medical Department in the booking form. Our team will confirm preparation instructions where applicable.',
    },
    {
      id: 'faq-5',
      category: 'Emergency',
      question: 'What should I do in a medical emergency?',
      answer:
        'Please do not wait for an online booking confirmation. Call our hospital lines immediately on 09030751073 or 07068248465, or visit us directly at No. 10, Chief House Close, Angwan Doka, New Nyanya, Nasarawa State.',
    },
  ],
  articles: [
    {
      id: 'art-1',
      title: 'Preparing for Your First Antenatal Visit',
      summary: 'A practical checklist for expectant mothers attending their initial obstetric consultation.',
      category: 'Maternal Health',
      readTime: '4 min read',
      publishedDate: 'Health Guide',
      image: HOSPITAL_ASSETS.maternalLab,
      content: [
        'Attending your first antenatal visit early in pregnancy allows your clinician to establish a clear, supportive care plan tailored to both you and your baby.',
        'Before arriving, gather any prior medical records, allergy notes, previous pregnancy summaries, and recent laboratory or ultrasound reports. Writing down questions about nutrition, sleep, or supplements beforehand helps ensure nothing is overlooked.',
        'During the consultation, our team reviews your medical history, measures baseline vital signs, discusses recommended screening tests, and outlines your upcoming clinic schedule.',
      ],
    },
    {
      id: 'art-2',
      title: 'Understanding Preventive Blood Pressure Screening',
      summary: 'Why regular checks matter even when you feel completely healthy.',
      category: 'Family Medicine',
      readTime: '3 min read',
      publishedDate: 'Health Guide',
      image: HOSPITAL_ASSETS.heroCare,
      content: [
        'High blood pressure often develops quietly without noticeable symptoms. Routine screening during general family medicine visits is one of the simplest ways to protect long-term heart and kidney health.',
        'When reading your blood pressure, resting quietly for five minutes prior to measurement produces the most reliable result. Tracking readings across visits helps your doctor distinguish temporary stress spikes from sustained elevation.',
        'If elevated readings are identified, simple lifestyle steps combined with evidence-based follow-up care significantly reduce long-term complications.',
      ],
    },
    {
      id: 'art-3',
      title: 'Keeping Childhood Immunisations on Track',
      summary: 'How routine vaccination schedules protect newborns, infants, and growing families.',
      category: 'Paediatrics',
      readTime: '3 min read',
      publishedDate: 'Health Guide',
      content: [
        'Routine childhood immunisations help train a child’s developing immune system to defend against preventable serious illnesses long before exposure occurs.',
        'Always bring your child’s immunisation card to every paediatric visit so nurses and doctors can keep records consistent and alert you early about upcoming doses.',
        'If a scheduled vaccine is delayed due to travel or minor illness, speak with our paediatrics team — we can safely create a catch-up plan without starting over.',
      ],
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      patientName: 'Placeholder Patient Review',
      serviceUsed: 'Obstetrics and Gynaecology',
      quote:
        '“Replace this placeholder quote in the Admin Dashboard or website content with verified patient feedback collected with patient consent.”',
      isPlaceholder: true,
    },
    {
      id: 'test-2',
      patientName: 'Placeholder Patient Review',
      serviceUsed: 'General Consultation and Family Medicine',
      quote:
        '“From calm listening during consultation to clear explanations of our treatment plan, Bethrafah Medical Centre is designed to feel like a true home of healing.”',
      isPlaceholder: true,
    },
    {
      id: 'test-3',
      patientName: 'Placeholder Patient Review',
      serviceUsed: 'Paediatrics',
      quote:
        '“Verified family testimonials can be added here prior to public launch once approved by hospital leadership and the patients involved.”',
      isPlaceholder: true,
    },
  ],
  subscribers: [],
};
