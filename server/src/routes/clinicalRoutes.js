import express from 'express';
import MedicalRecord from '../models/MedicalRecord.js';
import LabReport from '../models/LabReport.js';
import Bill from '../models/Bill.js';
import Doctor from '../models/Doctor.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /api/clinical/records/my
router.get('/records/my', protect, async (req, res, next) => {
  try {
    const records = await MedicalRecord.find({ patient: req.user._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort('-visitDate');
    res.json(records);
  } catch (err) {
    next(err);
  }
});

// POST /api/clinical/records (Doctor adds prescription / notes)
router.post('/records', protect, authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const { patientId, appointmentId, visitDate, diagnosis, vitals, prescriptions, notes } = req.body;
    const record = await MedicalRecord.create({
      patient: patientId,
      doctor: doctor?._id || req.body.doctorId,
      appointment: appointmentId,
      visitDate: visitDate || new Date().toISOString().split('T')[0],
      diagnosis,
      vitals,
      prescriptions: prescriptions || [],
      notes,
    });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
});

// GET /api/clinical/labs/my
router.get('/labs/my', protect, async (req, res, next) => {
  try {
    const reports = await LabReport.find({ patient: req.user._id })
      .populate({ path: 'orderedBy', populate: { path: 'user', select: 'name' } })
      .sort('-reportDate');
    res.json(reports);
  } catch (err) {
    next(err);
  }
});

// GET /api/clinical/bills/my
router.get('/bills/my', protect, async (req, res, next) => {
  try {
    const bills = await Bill.find({ patient: req.user._id }).sort('-createdAt');
    res.json(bills);
  } catch (err) {
    next(err);
  }
});

// POST /api/clinical/bills/:id/pay
router.post('/bills/:id/pay', protect, async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) return res.status(404).json({ message: 'Bill not found' });

    bill.status = 'Paid';
    bill.paymentMethod = req.body.paymentMethod || 'Card';
    bill.paidAt = new Date();
    await bill.save();
    res.json(bill);
  } catch (err) {
    next(err);
  }
});

export default router;
