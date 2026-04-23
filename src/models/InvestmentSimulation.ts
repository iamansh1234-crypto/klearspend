import mongoose, { Schema, Document } from 'mongoose';

export interface IInvestmentSimulation extends Document {
  _id: string;
  userId: string;
  amount: number;
  suggestedOption: {
    name: string;
    riskLevel: 'low' | 'medium' | 'high';
  };
  projections: {
    sixMonth: number;
    oneYear: number;
    twoYear: number;
  };
  created_at: Date;
  executed: boolean;
  executedAt?: Date;
}

const InvestmentSimulationSchema = new Schema<IInvestmentSimulation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    suggestedOption: {
      name: {
        type: String,
        required: true,
      },
      riskLevel: {
        type: String,
        enum: ['low', 'medium', 'high'],
        required: true,
      },
    },
    projections: {
      sixMonth: {
        type: Number,
        required: true,
      },
      oneYear: {
        type: Number,
        required: true,
      },
      twoYear: {
        type: Number,
        required: true,
      },
    },
    created_at: {
      type: Date,
      default: Date.now,
      index: true,
    },
    executed: {
      type: Boolean,
      default: false,
    },
    executedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.InvestmentSimulation || mongoose.model<IInvestmentSimulation>('InvestmentSimulation', InvestmentSimulationSchema);
