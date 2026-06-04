import mongoose, { Schema, Document } from 'mongoose';

export interface IQuote extends Document {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  tradeType: string;
  jobDescription: string;
  scope: string;
  exclusions: string;
  warranty: string;
  pricing: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  companyName?: string;
  companyLogo?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuoteSchema = new Schema<IQuote>(
  {
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    customerAddress: { type: String, required: true },
    tradeType: { type: String, required: true },
    jobDescription: { type: String, required: true },
    scope: { type: String, default: '' },
    exclusions: { type: String, default: '' },
    warranty: { type: String, default: '' },
    pricing: { type: String, default: '' },
    status: {
      type: String,
      enum: ['draft', 'sent', 'accepted', 'rejected'],
      default: 'draft',
    },
    companyName: String,
    companyLogo: String,
  },
  { timestamps: true }
);

export const Quote = mongoose.model<IQuote>('Quote', QuoteSchema);
