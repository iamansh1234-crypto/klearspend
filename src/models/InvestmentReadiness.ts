import mongoose, { Schema, Document } from 'mongoose';

export interface IInvestmentReadiness extends Document {
  _id: string;
  userId: string;
  incomeConsistency: number; // 0-100 score
  surplusStability: number; // 0-100 score
  expenseDiscipline: number; // 0-100 score
  readinessScore: number; // 0-100 overall score
  readinessSignal: 'Ready' | 'Developing' | 'Early' | 'Not Ready'; // Non-advisory signal
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySurplus: number;
  expenseHistory: Array<{
    month: Date;
    amount: number;
  }>;
  incomeHistory: Array<{
    month: Date;
    amount: number;
  }>;
  narrative?: string; // LLM-generated non-advisory narrative
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InvestmentReadinessSchema = new Schema<IInvestmentReadiness>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    incomeConsistency: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    surplusStability: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    expenseDiscipline: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    readinessScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    readinessSignal: {
      type: String,
      enum: ['Ready', 'Developing', 'Early', 'Not Ready'],
      default: 'Early',
    },
    monthlyIncome: {
      type: Number,
      default: 0,
      min: 0,
    },
    monthlyExpenses: {
      type: Number,
      default: 0,
      min: 0,
    },
    monthlySurplus: {
      type: Number,
      default: 0,
    },
    expenseHistory: [
      {
        month: Date,
        amount: Number,
      },
    ],
    incomeHistory: [
      {
        month: Date,
        amount: Number,
      },
    ],
    narrative: {
      type: String,
      default: null,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

InvestmentReadinessSchema.index({ userId: 1 });

export default mongoose.models.InvestmentReadiness || 
  mongoose.model<IInvestmentReadiness>('InvestmentReadiness', InvestmentReadinessSchema);
