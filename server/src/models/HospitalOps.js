import mongoose from 'mongoose';

const wardBedSchema = new mongoose.Schema(
  {
    wardName: { type: String, required: true },
    bedNumber: { type: String, required: true, unique: true },
    type: { type: String, enum: ['General', 'ICU', 'Private', 'Semi-Private'], default: 'General' },
    dailyRate: { type: Number, default: 1500 },
    status: { type: String, enum: ['Available', 'Occupied', 'Maintenance'], default: 'Available' },
  },
  { timestamps: true }
);

const admissionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    bed: { type: mongoose.Schema.Types.ObjectId, ref: 'WardBed', required: true },
    admissionDate: { type: String, required: true },
    dischargeDate: { type: String, default: '' },
    reason: { type: String, required: true },
    dischargeSummary: { type: String, default: '' },
    status: { type: String, enum: ['Admitted', 'Discharged'], default: 'Admitted' },
  },
  { timestamps: true }
);

const pharmacyItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sku: { type: String, required: true, unique: true },
    category: { type: String, default: 'General' },
    stock: { type: Number, required: true, default: 0 },
    unitPrice: { type: Number, required: true },
    expiryDate: { type: String, required: true },
    supplier: { type: String, default: '' },
  },
  { timestamps: true }
);

const staffMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, enum: ['Nurse', 'Technician', 'Pharmacist', 'Receptionist', 'Support'], required: true },
    department: { type: String, required: true },
    shift: { type: String, enum: ['Morning', 'Evening', 'Night'], default: 'Morning' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    status: { type: String, enum: ['On Duty', 'Off Duty', 'On Leave'], default: 'On Duty' },
  },
  { timestamps: true }
);

export const WardBed = mongoose.model('WardBed', wardBedSchema);
export const Admission = mongoose.model('Admission', admissionSchema);
export const PharmacyItem = mongoose.model('PharmacyItem', pharmacyItemSchema);
export const StaffMember = mongoose.model('StaffMember', staffMemberSchema);
