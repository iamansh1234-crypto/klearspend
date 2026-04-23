import mongoose, { Schema, Document } from 'mongoose';

export interface IBadge {
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  earnedAt: Date;
  daysRequired: number;
}

export interface IUserStreak extends Document {
  _id: string;
  userId: string;
  type: 'smart-saver' | 'investor' | 'learner';
  currentCount: number; // Days
  lastUpdated: Date;
  badges: IBadge[];
  createdAt: Date;
}

const BadgeSchema = new Schema<IBadge>(
  {
    level: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      required: true,
    },
    earnedAt: {
      type: Date,
      default: Date.now,
    },
    daysRequired: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const UserStreakSchema = new Schema<IUserStreak>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['smart-saver', 'investor', 'learner'],
      required: true,
      index: true,
    },
    currentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    badges: [BadgeSchema],
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index for userId + type
UserStreakSchema.index({ userId: 1, type: 1 }, { unique: true });

export default mongoose.models.UserStreak || mongoose.model<IUserStreak>('UserStreak', UserStreakSchema);
