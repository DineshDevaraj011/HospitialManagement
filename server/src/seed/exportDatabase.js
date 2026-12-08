import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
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
import { ContentItem, ContactInquiry } from '../models/Content.js';
import { WardBed, Admission, PharmacyItem, StaffMember } from '../models/HospitalOps.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, '../../database');

const COLLECTIONS = [
  { name: 'users', model: User },
  { name: 'departments', model: Department },
  { name: 'doctors', model: Doctor },
  { name: 'appointments', model: Appointment },
  { name: 'medicalrecords', model: MedicalRecord },
  { name: 'labreports', model: LabReport },
  { name: 'bills', model: Bill },
  { name: 'contentitems', model: ContentItem },
  { name: 'contactinquiries', model: ContactInquiry },
  { name: 'wardbeds', model: WardBed },
  { name: 'admissions', model: Admission },
  { name: 'pharmacyitems', model: PharmacyItem },
  { name: 'staffmembers', model: StaffMember },
];

async function exportAll() {
  await connectDB();
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const summary = [];
  for (const { name, model } of COLLECTIONS) {
    const docs = await model.find().lean();
    const filePath = path.join(OUTPUT_DIR, `${name}.json`);
    fs.writeFileSync(filePath, JSON.stringify(docs, null, 2), 'utf-8');
    summary.push({ collection: name, count: docs.length, file: `database/${name}.json` });
  }

  console.table(summary);
  await mongoose.disconnect();
}

exportAll().catch((err) => {
  console.error('Database export failed:', err);
  process.exit(1);
});
