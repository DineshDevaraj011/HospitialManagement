import express from 'express';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import MedicalRecord from '../models/MedicalRecord.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, authorize('doctor'));

// GET /api/doctor/me
router.get('/me', async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id })
      .populate('user', 'name email phone gender')
      .populate('department', 'name floor phoneExt description services');
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

// PUT /api/doctor/schedule
router.put('/schedule', async (req, res, next) => {
  try {
    const { timings, availableDays, slots } = req.body;
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { ...(timings && { timings }), ...(availableDays && { availableDays }), ...(slots && { slots }) },
      { new: true }
    );
    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

// POST /api/doctor/leaves
router.post('/leaves', async (req, res, next) => {
  try {
    const { startDate, endDate, reason } = req.body;
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    doctor.leaves.push({ startDate, endDate, reason, status: 'Approved' });
    await doctor.save();
    res.status(201).json(doctor.leaves);
  } catch (err) {
    next(err);
  }
});

// GET /api/doctor/patients
router.get('/patients', async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const appts = await Appointment.find({ doctor: doctor._id }).distinct('patient');
    const patients = await User.find({ _id: { $in: appts } }).select('-password');
    res.json(patients);
  } catch (err) {
    next(err);
  }
});

// GET /api/doctor/patients/:patientId
router.get('/patients/:patientId', async (req, res, next) => {
  try {
    const [patient, records, appointments] = await Promise.all([
      User.findById(req.params.patientId).select('-password'),
      MedicalRecord.find({ patient: req.params.patientId }).sort('-visitDate'),
      Appointment.find({ patient: req.params.patientId }).sort('-date'),
    ]);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json({ patient, records, appointments });
  } catch (err) {
    next(err);
  }
});

export default router;
