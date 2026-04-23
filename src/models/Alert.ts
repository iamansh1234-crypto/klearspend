import mongoose, { Schema, Document } from 'mongoose';

export interface IAlert {
  _id: string;
  userId: string;
  title: string;
  description: string;
  type: 'income_drop' | 'spending_spike' | 'anomaly' | 'milestone' | 'educational';
  severity: 'low' | 'medium' | 'high';
  metric: {
    name: string; // e.g., "Food Spending"
    value: number;
    baseline: number;
    variance: number; // percentage change from baseline
  };
  reason: string; // Why this alert was triggered (deterministic rule)
  recommendation?: string; // Educational nudge (LLM-generated)
  triggerDate: Date;
  isRead: boolean;
  isResolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AlertSchema = new Schema<IAlert>(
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
    description: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['income_drop', 'spending_spike', 'anomaly', 'milestone', 'educational'],
      required: true,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    metric: {
      name: String,
      value: Number,
      baseline: Number,
      variance: Number, // percentage
    },
    reason: {
      type: String,
      required: true,
    },
    recommendation: String,
    triggerDate: {
      type: Date,
      default: Date.now,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    isResolved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

AlertSchema.index({ userId: 1, triggerDate: -1 });
AlertSchema.index({ userId: 1, isRead: 1 });

export default mongoose.models.Alert || mongoose.model<IAlert>('Alert', AlertSchema);
