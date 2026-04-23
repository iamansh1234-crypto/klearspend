import mongoose, { Schema, Document } from 'mongoose';

export interface ISpendWiseAlert extends Document {
  _id: string;
  userId: string;
  category: string; // 'food', 'entertainment', 'shopping', 'gaming', etc.
  weeklyAmount: number;
  lastWeekAmount: number;
  trend: 'up' | 'down' | 'stable';
  impactAmount: number; // Money that could be invested
  nudgeMessage: string;
  timestamp: Date;
  dismissed: boolean;
  dismissed_at?: Date;
}

const SpendWiseAlertSchema = new Schema<ISpendWiseAlert>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['food_delivery', 'gaming', 'streaming', 'shopping', 'dining', 'entertainment', 'other'],
    },
    weeklyAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    lastWeekAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    trend: {
      type: String,
      enum: ['up', 'down', 'stable'],
      required: true,
    },
    impactAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    nudgeMessage: {
      type: String,
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    dismissed: {
      type: Boolean,
      default: false,
    },
    dismissed_at: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.SpendWiseAlert || mongoose.model<ISpendWiseAlert>('SpendWiseAlert', SpendWiseAlertSchema);
