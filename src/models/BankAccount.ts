import mongoose, { Schema, Document } from 'mongoose';

export interface IBankAccount extends Document {
  _id: string;
  userId: string;
  setuAccountId: string; // From Setu AA API
  bankName: string;
  accountNumber: string; // Masked: XXXX1234
  accountType: string; // Savings, Checking, etc.
  accountHolder: string;
  balance: number;
  currency: string;
  linkedAt: Date;
  lastSync: Date;
  isActive: boolean;
  consentId?: string;
  consentStatus: 'PENDING' | 'APPROVED' | 'EXPIRED' | 'REJECTED';
  consentExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BankAccountSchema = new Schema<IBankAccount>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    setuAccountId: {
      type: String,
      required: true,
      unique: true,
    },
    bankName: {
      type: String,
      required: true,
    },
    accountNumber: {
      type: String,
      required: true,
    },
    accountType: {
      type: String,
      default: 'Savings',
    },
    accountHolder: {
      type: String,
      required: true,
    },
    balance: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    linkedAt: {
      type: Date,
      default: Date.now,
    },
    lastSync: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    consentId: {
      type: String,
      default: null,
    },
    consentStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'EXPIRED', 'REJECTED'],
      default: 'PENDING',
    },
    consentExpiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

BankAccountSchema.index({ userId: 1, isActive: 1 });

export default mongoose.models.BankAccount ||
  mongoose.model<IBankAccount>('BankAccount', BankAccountSchema);
