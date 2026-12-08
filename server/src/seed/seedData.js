import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import MedicalRecord from '../models/MedicalRecord.js';
import LabReport from '../models/LabReport.js';
import Bill from '../models/Bill.js';
import { ContentItem } from '../models/Content.js';
import { WardBed, Admission, PharmacyItem, StaffMember } from '../models/HospitalOps.js';

dotenv.config();

async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Doctor.deleteMany({}),
    Appointment.deleteMany({}),
    MedicalRecord.deleteMany({}),
    LabReport.deleteMany({}),
    Bill.deleteMany({}),
    ContentItem.deleteMany({}),
    WardBed.deleteMany({}),
    Admission.deleteMany({}),
    PharmacyItem.deleteMany({}),
    StaffMember.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Dr. Eleanor Vance',
    email: 'admin@carepulse.org',
    password: 'password123',
    role: 'admin',
    phone: '+1 (555) 100-0001',
    address: '100 Medical Center Blvd',
  });

  const patient1 = await User.create({
    name: 'Aarav Sharma',
    email: 'patient@carepulse.org',
    password: 'password123',
    role: 'patient',
    phone: '+1 (555) 200-1111',
    gender: 'Male',
    dateOfBirth: '1992-05-14',
    bloodGroup: 'O+',
    address: '42 Oakwood Avenue, Springfield',
    emergencyContact: 'Priya Sharma (+1 555-200-1112)',
  });

  const patient2 = await User.create({
    name: 'Maya Lin',
    email: 'maya@carepulse.org',
    password: 'password123',
    role: 'patient',
    phone: '+1 (555) 200-2222',
    gender: 'Female',
    dateOfBirth: '1988-11-03',
    bloodGroup: 'A+',
    address: '18 Maple Street, Springfield',
    emergencyContact: 'Daniel Lin (+1 555-200-2223)',
  });

  const departments = await Department.insertMany([
    {
      name: 'Cardiology',
      slug: 'cardiology',
      description: 'Comprehensive heart care including interventional cardiology, ECG, echocardiography, and cardiac rehabilitation.',
      icon: 'heart',
      floor: '2nd Floor, East Wing',
      phoneExt: '201',
      services: ['2D Echo & Doppler', 'Angiography', 'Pacemaker Clinic', 'Preventive Cardiology'],
    },
    {
      name: 'Neurology',
      slug: 'neurology',
      description: 'Specialized diagnosis and treatment for stroke, epilepsy, migraines, movement disorders, and spine care.',
      icon: 'brain',
      floor: '3rd Floor, West Wing',
      phoneExt: '301',
      services: ['EEG & EMG', 'Stroke ICU', 'Epilepsy Clinic', 'Neuro Rehabilitation'],
    },
    {
      name: 'Pediatrics',
      slug: 'pediatrics',
      description: 'Compassionate care for infants, children, and adolescents including vaccinations and NICU support.',
      icon: 'baby',
      floor: '1st Floor, South Wing',
      phoneExt: '105',
      services: ['Well-Baby Clinic', 'Immunization', 'Pediatric Emergency', 'Growth Monitoring'],
    },
    {
      name: 'Orthopedics',
      slug: 'orthopedics',
      description: 'Advanced bone, joint, sports injury, and minimally invasive joint replacement surgery.',
      icon: 'bone',
      floor: '2nd Floor, West Wing',
      phoneExt: '215',
      services: ['Joint Replacement', 'Arthroscopy', 'Fracture Care', 'Physiotherapy'],
    },
    {
      name: 'Dermatology',
      slug: 'dermatology',
      description: 'Clinical and cosmetic dermatology for skin, hair, and nail disorders.',
      icon: 'sparkles',
      floor: '1st Floor, East Wing',
      phoneExt: '118',
      services: ['Allergy Testing', 'Laser Therapy', 'Acne & Scar Care', 'Dermatoscopy'],
    },
  ]);

  const docUsers = await User.create([
    {
      name: 'Dr. Marcus Chen',
      email: 'doctor@carepulse.org',
      password: 'password123',
      role: 'doctor',
      phone: '+1 (555) 300-1001',
      gender: 'Male',
    },
    {
      name: 'Dr. Sophia Patel',
      email: 'sophia@carepulse.org',
      password: 'password123',
      role: 'doctor',
      phone: '+1 (555) 300-1002',
      gender: 'Female',
    },
    {
      name: 'Dr. Julian Brooks',
      email: 'julian@carepulse.org',
      password: 'password123',
      role: 'doctor',
      phone: '+1 (555) 300-1003',
      gender: 'Male',
    },
    {
      name: 'Dr. Amara Okafor',
      email: 'amara@carepulse.org',
      password: 'password123',
      role: 'doctor',
      phone: '+1 (555) 300-1004',
      gender: 'Female',
    },
  ]);

  const doctors = await Doctor.insertMany([
    {
      user: docUsers[0]._id,
      department: departments[0]._id,
      qualification: 'MD, DM (Cardiology), FACC',
      specialization: 'Interventional Cardiologist',
      experienceYears: 14,
      fee: 800,
      timings: '09:00 AM - 04:00 PM',
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      bio: 'Senior cardiologist specializing in complex coronary interventions and preventive heart health.',
    },
    {
      user: docUsers[1]._id,
      department: departments[1]._id,
      qualification: 'MD, DM (Neurology)',
      specialization: 'Consultant Neurologist',
      experienceYears: 11,
      fee: 750,
      timings: '10:00 AM - 05:00 PM',
      availableDays: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
      bio: 'Focused on acute stroke management, headache disorders, and neuro-rehabilitation.',
    },
    {
      user: docUsers[2]._id,
      department: departments[2]._id,
      qualification: 'MD (Pediatrics), Fellowship in Neonatology',
      specialization: 'Senior Pediatrician',
      experienceYears: 9,
      fee: 600,
      timings: '09:00 AM - 03:00 PM',
      availableDays: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
      bio: 'Dedicated to newborn care, childhood immunizations, and adolescent wellness.',
    },
    {
      user: docUsers[3]._id,
      department: departments[3]._id,
      qualification: 'MS (Orthopedics), MCh',
      specialization: 'Joint Replacement Surgeon',
      experienceYears: 12,
      fee: 700,
      timings: '11:00 AM - 06:00 PM',
      availableDays: ['Tue', 'Wed', 'Thu', 'Fri'],
      bio: 'Expert in minimally invasive knee and hip replacements and sports medicine.',
    },
  ]);

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const appointments = await Appointment.insertMany([
    {
      patient: patient1._id,
      doctor: doctors[0]._id,
      department: departments[0]._id,
      date: today,
      slot: '10:00 AM',
      reason: 'Annual cardiac checkup & ECG review',
      status: 'Scheduled',
    },
    {
      patient: patient2._id,
      doctor: doctors[0]._id,
      department: departments[0]._id,
      date: today,
      slot: '11:00 AM',
      reason: 'Chest discomfort follow-up',
      status: 'Scheduled',
    },
    {
      patient: patient1._id,
      doctor: doctors[1]._id,
      department: departments[1]._id,
      date: tomorrow,
      slot: '02:00 PM',
      reason: 'Recurring migraine consultation',
      status: 'Scheduled',
    },
  ]);

  await MedicalRecord.create({
    patient: patient1._id,
    doctor: doctors[0]._id,
    appointment: appointments[0]._id,
    visitDate: today,
    diagnosis: 'Mild Hypertension (Stage 1)',
    vitals: { bp: '136/86 mmHg', temp: '98.4 F', pulse: '76 bpm' },
    prescriptions: [
      { medicine: 'Amlodipine 5mg', dosage: '1 tablet', frequency: 'Once daily (morning)', duration: '30 days' },
      { medicine: 'Atorvastatin 10mg', dosage: '1 tablet', frequency: 'Once daily (night)', duration: '30 days' },
    ],
    notes: 'Reduce sodium intake, walk 30 minutes daily, recheck BP in 4 weeks.',
  });

  await LabReport.insertMany([
    {
      patient: patient1._id,
      orderedBy: doctors[0]._id,
      testName: 'Lipid Profile (Complete)',
      category: 'Biochemistry',
      status: 'Completed',
      resultValue: 'Total Cholesterol: 188 mg/dL, LDL: 110 mg/dL',
      normalRange: '< 200 mg/dL',
      resultSummary: 'Borderline optimal. Continue dietary moderation.',
      reportDate: today,
    },
    {
      patient: patient1._id,
      orderedBy: doctors[0]._id,
      testName: 'Complete Blood Count (CBC)',
      category: 'Hematology',
      status: 'Completed',
      resultValue: 'Hemoglobin: 14.4 g/dL, WBC: 6,800 /uL',
      normalRange: 'Hb 13.5 - 17.5 g/dL',
      resultSummary: 'All parameters within normal physiological range.',
      reportDate: today,
    },
  ]);

  await Bill.insertMany([
    {
      patient: patient1._id,
      appointment: appointments[0]._id,
      invoiceNumber: 'INV-2026-1001',
      items: [
        { description: 'Cardiology Consultation - Dr. Marcus Chen', amount: 800 },
        { description: '12-Lead ECG & Lipid Profile', amount: 650 },
      ],
      totalAmount: 1450,
      status: 'Unpaid',
    },
    {
      patient: patient2._id,
      appointment: appointments[1]._id,
      invoiceNumber: 'INV-2026-1002',
      items: [{ description: 'Cardiology Follow-up Consultation', amount: 800 }],
      totalAmount: 800,
      status: 'Paid',
      paymentMethod: 'Card',
      paidAt: new Date(),
    },
  ]);

  await ContentItem.insertMany([
    { type: 'service', title: '24/7 Intensive Care Unit (ICU)', subtitle: 'Critical Care', description: '30-bed multi-disciplinary ICU with ventilator support and round-the-clock intensivists.', tag: '24/7' },
    { type: 'service', title: 'In-House Pharmacy', subtitle: 'Dispensary', description: '24-hour licensed pharmacy stocked with essential, cardiac, oncology, and pediatric medicines.', tag: 'Open 24h' },
    { type: 'service', title: 'NABL Diagnostic Lab', subtitle: 'Pathology & Imaging', description: 'Automated pathology, 3T MRI, 128-slice CT, digital X-ray, and ultrasound diagnostics.', tag: 'Fast Reports' },
    { type: 'service', title: 'ALS Ambulance Fleet', subtitle: 'Emergency Transport', description: 'GPS-enabled Advanced Life Support ambulances with trained paramedics.', tag: 'Dial 108' },
    { type: 'service', title: 'Patient & Visitor Cafeteria', subtitle: 'Nutrition & Dining', description: 'Hygienic dietician-approved meals and 24/7 coffee lounge.', tag: 'Ground Floor' },

    { type: 'package', title: 'Executive Heart Checkup', subtitle: '18 Tests Included', description: 'Lipid profile, ECG, 2D Echo, TMT, fasting sugar, and cardiologist consultation.', price: 2499, tag: 'Popular' },
    { type: 'package', title: 'Comprehensive Full Body Check', subtitle: '45+ Parameters', description: 'CBC, LFT, KFT, Thyroid profile, Vitamin D & B12, Chest X-ray, and physician review.', price: 3299, tag: 'Best Value' },
    { type: 'package', title: 'Senior Citizen Wellness', subtitle: '32 Tests Included', description: 'Bone density screening, cardiac markers, diabetes panel, and vision/hearing check.', price: 2799, tag: '60+ Years' },

    { type: 'news', title: '5 Daily Habits to Protect Your Heart After 30', subtitle: 'Cardiology Team', description: 'Simple nutrition, sleep, and brisk walking routines that significantly reduce cardiovascular risk.', tag: 'Heart Health' },
    { type: 'news', title: 'Understanding Childhood Vaccination Schedules', subtitle: 'Dr. Julian Brooks', description: 'A parent-friendly guide to timely immunizations from birth through adolescence.', tag: 'Pediatrics' },
    { type: 'news', title: 'Recognizing Early Signs of Stroke: Think FAST', subtitle: 'Dr. Sophia Patel', description: 'Why every minute counts in acute stroke care and how our 24/7 stroke unit responds.', tag: 'Neurology' },

    { type: 'testimonial', title: 'Aarav Sharma', subtitle: 'Cardiology Patient', description: 'Booking online was effortless and Dr. Chen explained my ECG and treatment plan clearly.', tag: '5.0 ★' },
    { type: 'testimonial', title: 'Maya Lin', subtitle: 'Outpatient Care', description: 'Clean facilities, zero waiting confusion, and lab reports were available right inside my portal.', tag: '5.0 ★' },

    { type: 'career', title: 'Staff Nurse - Critical Care (ICU)', subtitle: 'Full Time • Nursing', description: 'B.Sc Nursing with 2+ years of ICU/CCU experience. Rotational shifts with competitive benefits.', tag: 'Open' },
    { type: 'career', title: 'Medical Lab Technologist', subtitle: 'Full Time • Diagnostics', description: 'DMLT/B.Sc MLT experienced in automated biochemistry and hematology analyzers.', tag: 'Open' },

    { type: 'faq', title: 'How do I book or reschedule an appointment?', subtitle: 'Appointments', description: 'Log in to the Patient Portal, select your department, doctor, date, and preferred time slot. You can reschedule or cancel up to 2 hours before the visit.', tag: 'General' },
    { type: 'faq', title: 'Are lab reports available online?', subtitle: 'Diagnostics', description: 'Yes! Completed lab reports appear automatically in your Patient Portal under Lab Reports.', tag: 'Labs' },

    { type: 'gallery', title: 'Main Atrium & Reception', subtitle: 'Patient-first welcoming lobby', description: 'Spacious digital check-in desks and calm waiting lounges.', tag: 'Campus' },
    { type: 'gallery', title: 'Modular Operating Theatres', subtitle: 'HEPA-filtered surgical suites', description: 'Equipped with laminar airflow and minimally invasive surgical systems.', tag: 'Clinical' },
  ]);

  const beds = await WardBed.insertMany([
    { wardName: 'General Ward A', bedNumber: 'GW-101', type: 'General', dailyRate: 1500, status: 'Occupied' },
    { wardName: 'General Ward A', bedNumber: 'GW-102', type: 'General', dailyRate: 1500, status: 'Available' },
    { wardName: 'Cardiac ICU', bedNumber: 'ICU-01', type: 'ICU', dailyRate: 5500, status: 'Available' },
    { wardName: 'Private Suite', bedNumber: 'PVT-201', type: 'Private', dailyRate: 3800, status: 'Available' },
  ]);

  await Admission.create({
    patient: patient2._id,
    doctor: doctors[0]._id,
    bed: beds[0]._id,
    admissionDate: today,
    reason: '24-hour cardiac observation',
    status: 'Admitted',
  });

  await PharmacyItem.insertMany([
    { name: 'Amlodipine 5mg', sku: 'MED-001', category: 'Cardiology', stock: 450, unitPrice: 12, expiryDate: '2027-08-30', supplier: 'MedCore Pharma' },
    { name: 'Paracetamol 500mg', sku: 'MED-002', category: 'Analgesic', stock: 1200, unitPrice: 4, expiryDate: '2028-01-15', supplier: 'Apex Remedies' },
    { name: 'Amoxicillin 500mg', sku: 'MED-003', category: 'Antibiotic', stock: 320, unitPrice: 18, expiryDate: '2027-04-20', supplier: 'MedCore Pharma' },
  ]);

  await StaffMember.insertMany([
    { name: 'Nurse Clara Jenkins', role: 'Nurse', department: 'Cardiology ICU', shift: 'Morning', phone: '+1 555-400-1010', email: 'clara@carepulse.org', status: 'On Duty' },
    { name: 'Rahul Verma', role: 'Technician', department: 'Pathology Lab', shift: 'Morning', phone: '+1 555-400-1011', email: 'rahul@carepulse.org', status: 'On Duty' },
    { name: 'Elena Gomez', role: 'Pharmacist', department: 'In-House Pharmacy', shift: 'Evening', phone: '+1 555-400-1012', email: 'elena@carepulse.org', status: 'On Duty' },
  ]);

  console.log('Seed completed successfully!');
  console.log('Demo Credentials:');
  console.log('  Admin:   admin@carepulse.org / password123');
  console.log('  Doctor:  doctor@carepulse.org / password123');
  console.log('  Patient: patient@carepulse.org / password123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
