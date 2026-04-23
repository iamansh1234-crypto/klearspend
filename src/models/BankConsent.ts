import mongoose, { Schema, Document } from 'mongoose';

export interface IBankConsent extends Document {
  _id: string;
  userId: string;
  setuConsentId: string;
  setuConsentHandle: string;
  status: 'PENDING' | 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  approvalUrl?: string; // URL for user consent approval
  mobileNumber: string;
  customerIdentifier: string; // From Setu (email or ID)
  frequency: 'DAILY' | 'MONTHLY';
  expiryDate: Date;
  dataRange: {
    startDate: Date;
    endDate: Date;
  };
  linkedAccounts: string[]; // Array of Setu account IDs
  scopeItems: string[]; // PROFILE, TRANSACTIONS, etc
  sessionId?: string; // For tracking consent session
  ipAddress?: string;
  userAgent?: string;
  approvedAt?: Date;
  revokedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BankConsentSchema = new Schema<IBankConsent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    setuConsentId: {
      type: String,
      required: true,
      unique: true,
    },
    setuConsentHandle: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'ACTIVE', 'REVOKED', 'EXPIRED'],
      default: 'PENDING',
      index: true,
    },
    approvalUrl: {
      type: String,
      default: null,
    },
    mobileNumber: {
      type: String,
      required: true,
    },
    customerIdentifier: {
      type: String,
      required: true,
    },
    frequency: {
      type: String,
      enum: ['DAILY', 'MONTHLY'],
      default: 'DAILY',
    },
    expiryDate: {
      type: Date,
      required: true,
    },
    dataRange: {
      startDate: {
        type: Date,
        default: () => new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
      },
      endDate: {
        type: Date,
        default: Date.now,
      },
    },
    linkedAccounts: {
      type: [String],
      default: [],
    },
    scopeItems: {
      type: [String],
      default: ['PROFILE', 'TRANSACTIONS'],
    },
    sessionId: {
      type: String,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    userAgent: {
      type: String,
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

BankConsentSchema.index({ userId: 1, status: 1 });
BankConsentSchema.index({ setuConsentHandle: 1 });

export default mongoose.models.BankConsent ||
  mongoose.model<IBankConsent>('BankConsent', BankConsentSchema);
