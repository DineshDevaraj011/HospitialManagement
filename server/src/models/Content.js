import mongoose from 'mongoose';

const contentItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['service', 'package', 'news', 'testimonial', 'career', 'faq', 'gallery'],
      required: true,
    },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    description: { type: String, required: true },
    tag: { type: String, default: '' },
    price: { type: Number, default: 0 },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const contactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['New', 'Reviewed', 'Resolved'], default: 'New' },
  },
  { timestamps: true }
);

export const ContentItem = mongoose.model('ContentItem', contentItemSchema);
export const ContactInquiry = mongoose.model('ContactInquiry', contactInquirySchema);
