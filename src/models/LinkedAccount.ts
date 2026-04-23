import mongoose, { Document, Schema } from 'mongoose';

export interface ILinkedAccount extends Document {
  userId: mongoose.Types.ObjectId;
  customerId: string;
  accountId: string;
  fiId: string;
  accountNumber: string;
  accountType: string;
  accountSubType?: string;
  consentId: string;
  consentHandle: string;
  consentStatus: 'APPROVED' | 'REJECTED' | 'EXPIRED' | 'PENDING';
  linkedAt: Date;
  lastSyncedAt?: Date;
  active: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const LinkedAccountSchema = new Schema<ILinkedAccount>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    customerId: {
      type: String,
      required: true,
    },
    accountId: {
      type: String,
      required: true,
      unique: true,
    },
    fiId: {
      type: String,
      required: true,
    },
    accountNumber: {
      type: String,
      required: true,
    },
    accountType: {
      type: String,
      enum: ['DEPOSIT', 'INVESTMENT', 'CREDIT', 'INSURANCE', 'MUTUAL_FUNDS'],
      default: 'DEPOSIT',
    },
    accountSubType: String,
    consentId: {
      type: String,
      required: true,
      index: true,
    },
    consentHandle: {
      type: String,
      required: true,
    },
    consentStatus: {
      type: String,
      enum: ['APPROVED', 'REJECTED', 'EXPIRED', 'PENDING'],
      default: 'PENDING',
      index: true,
    },
    linkedAt: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    lastSyncedAt: Date,
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for userId and active
LinkedAccountSchema.index({ userId: 1, active: 1 });

export const LinkedAccount =
  mongoose.models.LinkedAccount ||
  mongoose.model<ILinkedAccount>('LinkedAccount', LinkedAccountSchema);
