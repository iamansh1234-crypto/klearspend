import mongoose, { Schema, Document } from 'mongoose';

export type TransactionCategory = 'Food' | 'Transport' | 'Shopping' | 'Entertainment' | 'Utilities' | 'Health' | 'Education' | 'Other' | 'Invest' | 'Rent';
export type TransactionMode = 'Cash' | 'Card' | 'UPI' | 'Bank Transfer' | 'Wallet';

export interface ITransaction extends Document {
  _id: string;
  userId: string;
  title: string;
  amount: number;
  category: TransactionCategory;
  merchant?: string;
  mode: TransactionMode;
  isManual: boolean;
  description?: string;
  tags?: string[];
  date: Date;
  receipt?: string; // URL to receipt image
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      enum: ['Food', 'Transport', 'Shopping', 'Entertainment', 'Utilities', 'Health', 'Education', 'Other', 'Invest', 'Rent'],
      required: true,
    },
    merchant: {
      type: String,
      default: null,
    },
    mode: {
      type: String,
      enum: ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Wallet'],
      required: true,
    },
    isManual: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    receipt: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Compound index for querying user's transactions by date
TransactionSchema.index({ userId: 1, date: -1 });

export default mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
