import express from 'express';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Bill from '../models/Bill.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

/**
 * Parse a YYYY-MM-DD date string and 12h slot string (e.g. "02:00 PM") into a Date.
 */
function parseSlotDateTime(dateStr, slotStr) {
  const [year, month, day] = (dateStr || '').split('-').map(Number);
  if (!year || !month || !day) return null;

  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((slotStr || '').trim());
  if (!match) return new Date(year, month - 1, day, 23, 59, 59);

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

/**
 * Automatically mark Scheduled/Rescheduled appointments whose time has passed
 * as Completed so the slot returns to normal and can be booked again.
 */
export async function releaseExpiredAppointments() {
  const now = new Date();
  const active = await Appointment.find({
    $or: [
      { status: { $in: ['Scheduled', 'Rescheduled'] } },
      { status: 'Completed', attendance: { $in: ['Pending', null] } },
    ],
  });

  const expiredIds = active
    .filter((appt) => {
      const dt = parseSlotDateTime(appt.date, appt.slot);
      return dt && dt <= now;
    })
    .map((appt) => appt._id);

  if (expiredIds.length > 0) {
    await Appointment.updateMany(
      { _id: { $in: expiredIds } },
      { $set: { status: 'Completed', attendance: 'Not Attended' } }
    );
  }
}

// GET /api/appointments/slots?doctorId=...&date=...
router.get('/slots', protect, async (req, res, next) => {
  try {
    await releaseExpiredAppointments();
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      return res.json({ bookedSlots: [], patientBookedSlots: [] });
    }
    const [active, patientActive] = await Promise.all([
      Appointment.find({
        doctor: doctorId,
        date,
        status: { $in: ['Scheduled', 'Rescheduled'] },
      }).select('slot'),
      Appointment.find({
        patient: req.user._id,
        date,
        status: { $in: ['Scheduled', 'Rescheduled'] },
      }).select('slot'),
    ]);

    res.json({
      bookedSlots: active.map((a) => a.slot),
      patientBookedSlots: patientActive.map((a) => a.slot),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/appointments/my (Patient's own appointments)
router.get('/my', protect, async (req, res, next) => {
  try {
    await releaseExpiredAppointments();
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
      .populate('department', 'name floor')
      .sort('-date');
    res.json(appointments);
  } catch (err) {
    next(err);
  }
});

// GET /api/appointments/doctor (Logged-in Doctor's appointments)
router.get('/doctor', protect, authorize('doctor'), async (req, res, next) => {
  try {
    await releaseExpiredAppointments();
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

    const filter = { doctor: doctor._id };
    if (req.query.date) filter.date = req.query.date;

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email phone gender dateOfBirth bloodGroup')
      .populate('department', 'name')
      .sort('date slot');
    res.json(appointments);
  } catch (err) {
    next(err);
  }
});

// POST /api/appointments (Book appointment -> auto-creates consultation bill)
router.post('/', protect, async (req, res, next) => {
  try {
    await releaseExpiredAppointments();
    const { doctorId, departmentId, date, slot, reason } = req.body;
    if (!doctorId || !departmentId || !date || !slot) {
      return res.status(400).json({ message: 'Doctor, department, date, and slot are required' });
    }

    const slotDt = parseSlotDateTime(date, slot);
    if (!slotDt || slotDt < new Date()) {
      return res.status(400).json({ message: 'Cannot book an appointment for a past date or time slot.' });
    }

    const doctor = await Doctor.findById(doctorId).populate('user', 'name');
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const conflict = await Appointment.findOne({
      doctor: doctorId,
      date,
      slot,
      status: { $in: ['Scheduled', 'Rescheduled'] },
    });
    if (conflict) {
      return res.status(409).json({ message: 'This time slot is already booked. Please choose another.' });
    }

    const patientConflict = await Appointment.findOne({
      patient: req.user._id,
      date,
      slot,
      status: { $in: ['Scheduled', 'Rescheduled'] },
    });
    if (patientConflict) {
      return res.status(409).json({
        message: 'You already have an appointment booked at this date and time slot. One patient cannot book two appointments at the same time.',
      });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      department: departmentId,
      date,
      slot,
      reason: reason || 'General Consultation',
    });

    await Bill.create({
      patient: req.user._id,
      appointment: appointment._id,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      items: [{ description: `Consultation - ${doctor.user?.name || 'Doctor'}`, amount: doctor.fee }],
      totalAmount: doctor.fee,
      status: 'Unpaid',
    });

    const populated = await Appointment.findById(appointment._id)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .populate('department', 'name');

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/appointments/:id (Cancel, reschedule, or complete)
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    const { status, date, slot, notes, attendance } = req.body;
    if (date || slot) {
      const nextDate = date || appointment.date;
      const nextSlot = slot || appointment.slot;
      const nextDt = parseSlotDateTime(nextDate, nextSlot);
      if (!nextDt || nextDt < new Date()) {
        return res.status(400).json({ message: 'Cannot reschedule to a past date or time slot.' });
      }
      const patientConflict = await Appointment.findOne({
        _id: { $ne: appointment._id },
        patient: appointment.patient,
        date: nextDate,
        slot: nextSlot,
        status: { $in: ['Scheduled', 'Rescheduled'] },
      });
      if (patientConflict) {
        return res.status(409).json({
          message: 'You already have an appointment booked at this date and time slot.',
        });
      }
    }
    if (status) appointment.status = status;
    if (attendance) {
      appointment.attendance = attendance;
    } else if (status === 'Completed' && appointment.attendance === 'Pending') {
      appointment.attendance = 'Attended';
    }
    if (date) appointment.date = date;
    if (slot) appointment.slot = slot;
    if (notes !== undefined) appointment.notes = notes;

    await appointment.save();
    res.json(appointment);
  } catch (err) {
    next(err);
  }
});

export default router;
