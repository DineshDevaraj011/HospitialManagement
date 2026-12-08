import mongoose from 'mongoose';

const labReportSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    testName: { type: String, required: true },
    category: { type: String, default: 'Pathology' },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
    },
    resultValue: { type: String, default: '' },
    normalRange: { type: String, default: '' },
    resultSummary: { type: String, default: '' },
    reportDate: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('LabReport', labReportSchema);
