import express from 'express';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import Bill from '../models/Bill.js';
import LabReport from '../models/LabReport.js';
import { ContentItem } from '../models/Content.js';
import { WardBed, Admission, PharmacyItem, StaffMember } from '../models/HospitalOps.js';
import { protect, authorize } from '../middleware/auth.js';
import { releaseExpiredAppointments } from './appointmentRoutes.js';

const router = express.Router();
router.use(protect, authorize('admin'));

// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
  try {
    const [patients, doctors, departments, appointments, bills, beds, pharmacyLow] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      Doctor.countDocuments(),
      Department.countDocuments(),
      Appointment.countDocuments(),
      Bill.find(),
      WardBed.find(),
      PharmacyItem.countDocuments({ stock: { $lt: 50 } }),
    ]);

    const totalRevenue = bills.filter((b) => b.status === 'Paid').reduce((acc, b) => acc + b.totalAmount, 0);
    const pendingRevenue = bills.filter((b) => b.status !== 'Paid').reduce((acc, b) => acc + b.totalAmount, 0);
    const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;

    const [apptsByStatus, doctorsByDept] = await Promise.all([
      Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Doctor.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'departments',
            localField: '_id',
            foreignField: '_id',
            as: 'dept',
          },
        },
        { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
        { $project: { _id: { $ifNull: ['$dept.name', 'Unassigned'] }, count: 1 } },
      ]),
    ]);

    res.json({
      totals: { patients, doctors, departments, appointments, totalRevenue, pendingRevenue, occupiedBeds, totalBeds: beds.length, pharmacyLow },
      apptsByStatus,
      doctorsByDept,
    });
  } catch (err) {
    next(err);
  }
});

// Departments CRUD
router.post('/departments', async (req, res, next) => {
  try {
    const { name, description, floor, phoneExt, services } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const dept = await Department.create({ name, slug, description, floor, phoneExt, services });
    res.status(201).json(dept);
  } catch (err) {
    next(err);
  }
});

router.delete('/departments/:id', async (req, res, next) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted' });
  } catch (err) {
    next(err);
  }
});

// Doctors management
router.post('/doctors', async (req, res, next) => {
  try {
    const { name, email, password, phone, departmentId, qualification, specialization, experienceYears, fee, timings } = req.body;
    if (!name || !email || !departmentId || !qualification || !specialization) {
      return res.status(400).json({ message: 'Name, email, department, qualification, and specialization are required' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }
    const user = await User.create({ name, email: normalizedEmail, password: password || 'password123', role: 'doctor', phone });
    const dept = await Department.findById(departmentId);
    const isCardiology = dept?.slug === 'cardiology' || /cardiology/i.test(dept?.name || '');
    const defaultSlots = isCardiology
      ? ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM', '06:30 PM', '07:00 PM']
      : ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM', '06:30 PM'];

    const doctor = await Doctor.create({
      user: user._id,
      department: departmentId,
      qualification,
      specialization,
      experienceYears: Number(experienceYears) || 5,
      fee: Number(fee) || 500,
      timings: timings || (isCardiology ? '09:00 AM - 07:00 PM' : '09:00 AM - 06:30 PM'),
      slots: defaultSlots,
    });
    const populated = await Doctor.findById(doctor._id).populate('user', 'name email').populate('department', 'name');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

// Patients list
router.get('/patients', async (_req, res, next) => {
  try {
    const patients = await User.find({ role: 'patient' }).select('-password').sort('-createdAt');
    res.json(patients);
  } catch (err) {
    next(err);
  }
});

// All appointments
router.get('/appointments', async (_req, res, next) => {
  try {
    await releaseExpiredAppointments();
    const appointments = await Appointment.find()
      .populate('patient', 'name email phone')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .populate('department', 'name')
      .sort('-createdAt');
    res.json(appointments);
  } catch (err) {
    next(err);
  }
});

// Billing list
router.get('/bills', async (_req, res, next) => {
  try {
    const bills = await Bill.find().populate('patient', 'name email').sort('-createdAt');
    res.json(bills);
  } catch (err) {
    next(err);
  }
});

// Content management (news, services, packages, etc.)
router.post('/content', async (req, res, next) => {
  try {
    const item = await ContentItem.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

router.delete('/content/:id', async (req, res, next) => {
  try {
    await ContentItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Content removed' });
  } catch (err) {
    next(err);
  }
});

// Optional Module 1: Inpatient, Beds & Admissions
router.get('/beds', async (_req, res, next) => {
  try {
    const [beds, admissions] = await Promise.all([
      WardBed.find().sort('bedNumber'),
      Admission.find()
        .populate('patient', 'name email phone')
        .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
        .populate('bed')
        .sort('-createdAt'),
    ]);
    res.json({ beds, admissions });
  } catch (err) {
    next(err);
  }
});

router.post('/admissions', async (req, res, next) => {
  try {
    const { patientId, doctorId, bedId, reason } = req.body;
    await WardBed.findByIdAndUpdate(bedId, { status: 'Occupied' });
    const admission = await Admission.create({
      patient: patientId,
      doctor: doctorId,
      bed: bedId,
      admissionDate: new Date().toISOString().split('T')[0],
      reason,
    });
    res.status(201).json(admission);
  } catch (err) {
    next(err);
  }
});

router.patch('/admissions/:id/discharge', async (req, res, next) => {
  try {
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ message: 'Admission not found' });
    admission.status = 'Discharged';
    admission.dischargeDate = new Date().toISOString().split('T')[0];
    admission.dischargeSummary = req.body.dischargeSummary || 'Patient stabilized and discharged.';
    await admission.save();
    await WardBed.findByIdAndUpdate(admission.bed, { status: 'Available' });
    res.json(admission);
  } catch (err) {
    next(err);
  }
});

// Optional Module 2: Pharmacy & Inventory
router.get('/pharmacy', async (_req, res, next) => {
  try {
    const items = await PharmacyItem.find().sort('name');
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/pharmacy', async (req, res, next) => {
  try {
    const item = await PharmacyItem.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

// Optional Module 3: Lab Management
router.get('/labs', async (_req, res, next) => {
  try {
    const labs = await LabReport.find()
      .populate('patient', 'name email')
      .populate({ path: 'orderedBy', populate: { path: 'user', select: 'name' } })
      .sort('-createdAt');
    res.json(labs);
  } catch (err) {
    next(err);
  }
});

router.post('/labs', async (req, res, next) => {
  try {
    const report = await LabReport.create({
      ...req.body,
      reportDate: req.body.reportDate || new Date().toISOString().split('T')[0],
    });
    res.status(201).json(report);
  } catch (err) {
    next(err);
  }
});

// Optional Module 4: Staff & Nurse Management
router.get('/staff', async (_req, res, next) => {
  try {
    const staff = await StaffMember.find().sort('name');
    res.json(staff);
  } catch (err) {
    next(err);
  }
});

router.post('/staff', async (req, res, next) => {
  try {
    const member = await StaffMember.create(req.body);
    res.status(201).json(member);
  } catch (err) {
    next(err);
  }
});

export default router;
