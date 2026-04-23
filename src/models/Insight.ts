import mongoose, { Schema, Types } from 'mongoose';

export interface IInsight {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  message: string;
  type: 'spending' | 'savings' | 'trend' | 'milestone' | 'warning';
  generatedAt: Date;
  isRead: boolean;
}

const InsightSchema = new Schema<IInsight>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['spending', 'savings', 'trend', 'milestone', 'warning'],
      default: 'spending',
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Insight || mongoose.model<IInsight>('Insight', InsightSchema);
