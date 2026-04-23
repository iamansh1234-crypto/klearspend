import mongoose, { Schema, Document } from 'mongoose';

export interface ISpendingAlert extends Document {
  _id: string;
  userId: string;
  bankAccountId?: string;
  alertType: 'OVER_BUDGET' | 'UNUSUAL_SPENDING' | 'RECURRING_CHARGE' | 'HIGH_MERCHANT' | 'SAVINGS_OPPORTUNITY';
  category?: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  title: string;
  message: string;
  data: {
    categoryBudget?: number;
    categorySpent?: number;
    percentageOver?: number;
    merchant?: string;
    amount?: number;
    frequency?: string;
    savingsAmount?: number;
  };
  actionUrl?: string; // To drill down
  isResolved: boolean;
  resolvedAt?: Date;
  dismissedAt?: Date;
  isDismissed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SpendingAlertSchema = new Schema<ISpendingAlert>(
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
      default: null,
    },
    alertType: {
      type: String,
      enum: ['OVER_BUDGET', 'UNUSUAL_SPENDING', 'RECURRING_CHARGE', 'HIGH_MERCHANT', 'SAVINGS_OPPORTUNITY'],
      required: true,
    },
    category: {
      type: String,
      default: null,
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    data: {
      categoryBudget: Number,
      categorySpent: Number,
      percentageOver: Number,
      merchant: String,
      amount: Number,
      frequency: String,
      savingsAmount: Number,
    },
    actionUrl: {
      type: String,
      default: null,
    },
    isResolved: {
      type: Boolean,
      default: false,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    isDismissed: {
      type: Boolean,
      default: false,
    },
    dismissedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

SpendingAlertSchema.index({ userId: 1, createdAt: -1 });
SpendingAlertSchema.index({ userId: 1, isDismissed: 1, isResolved: 1 });

export default mongoose.models.SpendingAlert ||
  mongoose.model<ISpendingAlert>('SpendingAlert', SpendingAlertSchema);
