import mongoose from 'mongoose';

const leaveSchema = new mongoose.Schema(
  {
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    reason: { type: String, default: '' },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Approved' },
  },
  { _id: true }
);

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    qualification: { type: String, required: true },
    specialization: { type: String, required: true },
    experienceYears: { type: Number, default: 5 },
    fee: { type: Number, required: true, default: 500 },
    timings: { type: String, default: '09:00 AM - 06:30 PM' },
    availableDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    },
    slots: {
      type: [String],
      default: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM', '06:30 PM'],
    },
    bio: { type: String, default: '' },
    avatar: { type: String, default: '' },
    leaves: [leaveSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Doctor', doctorSchema);
