import mongoose, { Schema, Document } from 'mongoose';

export interface IAggregatedTransaction extends Document {
  _id: string;
  userId: string;
  bankAccountId: string; // Reference to BankAccount
  setuTransactionId: string; // Unique from Setu
  amount: number;
  currency: string;
  transactionType: 'DEBIT' | 'CREDIT';
  narration: string; // Bank narration
  merchant?: string; // Auto-extracted
  category: string; // Auto-categorized
  categoryConfidence: number; // 0-100
  paymentMode: string; // UPI, Card, Transfer, etc
  referenceNumber: string;
  bankTransactionDate: Date;
  transactionMode: string; // From bank
  valueDate: Date;
  postingDate: Date;
  isRecurring: boolean;
  recurringPattern?: string; // MONTHLY, WEEKLY, etc
  tags: string[];
  notes?: string;
  hasReceipt: boolean;
  isManualEdit: boolean; // If user edited category/merchant
  linkedManualTransaction?: string; // If merged with manual transaction
  synced: boolean;
  syncedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AggregatedTransactionSchema = new Schema<IAggregatedTransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bankAccountId: {
      type: Schema.Types.ObjectId,
      ref: 'BankAccount',
      required: true,
      index: true,
    },
    setuTransactionId: {
      type: String,
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    transactionType: {
      type: String,
      enum: ['DEBIT', 'CREDIT'],
      required: true,
    },
    narration: {
      type: String,
      required: true,
    },
    merchant: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      default: 'Other',
    },
    categoryConfidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 50,
    },
    paymentMode: {
      type: String,
      default: null,
    },
    referenceNumber: {
      type: String,
      default: null,
    },
    bankTransactionDate: {
      type: Date,
      required: true,
      index: true,
    },
    transactionMode: {
      type: String,
      default: null,
    },
    valueDate: {
      type: Date,
      default: Date.now,
    },
    postingDate: {
      type: Date,
      default: Date.now,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringPattern: {
      type: String,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      default: null,
    },
    hasReceipt: {
      type: Boolean,
      default: false,
    },
    isManualEdit: {
      type: Boolean,
      default: false,
    },
    linkedManualTransaction: {
      type: Schema.Types.ObjectId,
      ref: 'Transaction',
      default: null,
    },
    synced: {
      type: Boolean,
      default: true,
    },
    syncedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

AggregatedTransactionSchema.index({ userId: 1, bankTransactionDate: -1 });
AggregatedTransactionSchema.index({ userId: 1, category: 1 });
AggregatedTransactionSchema.index({ bankAccountId: 1, bankTransactionDate: -1 });

export default mongoose.models.AggregatedTransaction ||
  mongoose.model<IAggregatedTransaction>('AggregatedTransaction', AggregatedTransactionSchema);
