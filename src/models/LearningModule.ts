import mongoose, { Schema, Document } from 'mongoose';

export interface ILearningModule extends Document {
  _id: string;
  userId: string;
  topic: 'stocks' | 'sip' | 'index-funds' | 'risk-management' | 'diversification';
  completed: boolean;
  completedAt?: Date;
  quizScore?: number; // 0-100
  createdAt: Date;
}

const LearningModuleSchema = new Schema<ILearningModule>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    topic: {
      type: String,
      enum: ['stocks', 'sip', 'index-funds', 'risk-management', 'diversification'],
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    quizScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index for userId + topic
LearningModuleSchema.index({ userId: 1, topic: 1 }, { unique: true });

export default mongoose.models.LearningModule || mongoose.model<ILearningModule>('LearningModule', LearningModuleSchema);
