import mongoose from 'mongoose';

const billItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const billSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    invoiceNumber: { type: String, required: true, unique: true },
    items: [billItemSchema],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Unpaid', 'Paid', 'Insurance Pending'],
      default: 'Unpaid',
    },
    paymentMethod: { type: String, default: '' },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Bill', billSchema);
