import mongoose, { Schema, Document } from 'mongoose';

export interface IInvestmentSuggestion extends Document {
  _id: string;
  symbolOrName: string;
  currentPrice: number;
  trend: 'up' | 'down';
  riskLevel: 'low' | 'medium' | 'high';
  explanation: string;
  sixMonthReturn: number; // percentage
  oneYearReturn: number; // percentage
  category: 'index-fund' | 'blue-chip' | 'growth' | 'sip';
  beginner_friendly: boolean;
  description: string;
  created_at: Date;
  updated_at: Date;
}

const InvestmentSuggestionSchema = new Schema<IInvestmentSuggestion>(
  {
    symbolOrName: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    currentPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    trend: {
      type: String,
      enum: ['up', 'down'],
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true,
    },
    explanation: {
      type: String,
      required: true,
    },
    sixMonthReturn: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    oneYearReturn: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    category: {
      type: String,
      enum: ['index-fund', 'blue-chip', 'growth', 'sip'],
      required: true,
    },
    beginner_friendly: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      required: true,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
    updated_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

export default mongoose.models.InvestmentSuggestion || mongoose.model<IInvestmentSuggestion>('InvestmentSuggestion', InvestmentSuggestionSchema);
