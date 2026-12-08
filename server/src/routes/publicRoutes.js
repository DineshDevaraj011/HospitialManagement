import express from 'express';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import { ContentItem, ContactInquiry } from '../models/Content.js';

const router = express.Router();

// GET /api/public/stats
router.get('/stats', async (_req, res, next) => {
  try {
    const [departmentsCount, doctorsCount] = await Promise.all([
      Department.countDocuments({ isActive: true }),
      Doctor.countDocuments({ isActive: true }),
    ]);
    res.json({
      doctors: doctorsCount,
      departments: departmentsCount,
      beds: 250,
      patientsServed: '45,000+',
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/public/departments
router.get('/departments', async (_req, res, next) => {
  try {
    const departments = await Department.find({ isActive: true }).sort('name');
    res.json(departments);
  } catch (err) {
    next(err);
  }
});

// GET /api/public/doctors
router.get('/doctors', async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.department) {
      filter.department = req.query.department;
    }
    const doctors = await Doctor.find(filter)
      .populate('user', 'name email phone gender')
      .populate('department', 'name slug floor');
    res.json(doctors);
  } catch (err) {
    next(err);
  }
});

// GET /api/public/doctors/:id
router.get('/doctors/:id', async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'name email phone gender')
      .populate('department', 'name slug description floor');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    next(err);
  }
});

// GET /api/public/content?type=service|package|news|testimonial|career|faq|gallery
router.get('/content', async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.type) filter.type = req.query.type;
    const items = await ContentItem.find(filter).sort('-createdAt');
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// POST /api/public/contact
router.post('/contact', async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }
    const inquiry = await ContactInquiry.create({ name, email, phone, subject, message });
    res.status(201).json({ message: 'Thank you for contacting us. Our team will respond shortly.', inquiry });
  } catch (err) {
    next(err);
  }
});

export default router;
