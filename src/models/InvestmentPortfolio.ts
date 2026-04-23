import mongoose, { Schema, Document } from 'mongoose';

export interface IPortfolioAsset {
  assetId: string;
  name: string;
  type: 'Equity' | 'Debt' | 'Mutual Fund' | 'ETF' | 'Gold' | 'Real Estate' | 'Other';
  value: number;
  quantity?: number;
  purchasePrice?: number;
  currentPrice?: number;
  allocationPercentage: number;
  historicalReturns?: {
    oneMonth?: number;
    threeMonth?: number;
    sixMonth?: number;
    oneYear?: number;
    threeYear?: number;
  };
}

export interface IInvestmentPortfolio extends Document {
  _id: string;
  userId: string;
  totalPortfolioValue: number;
  assets: IPortfolioAsset[];
  allocationBreakdown: {
    equity: number;
    debt: number;
    commodities: number;
    realEstate: number;
    other: number;
  };
  historicalPerformance: Array<{
    date: Date;
    value: number;
    returnPercentage: number;
  }>;
  sources: {
    manualInput: boolean;
    brokerConnection?: string; // e.g., "BSE", "NSE"
    emailParsing: boolean;
    aggregatorConnected?: string;
  };
  growthTrends: Array<{
    month: Date;
    growth: number; // percentage
  }>;
  lastSyncedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PortfolioAssetSchema = new Schema({
  assetId: String,
  name: String,
  type: {
    type: String,
    enum: ['Equity', 'Debt', 'Mutual Fund', 'ETF', 'Gold', 'Real Estate', 'Other'],
  },
  value: Number,
  quantity: Number,
  purchasePrice: Number,
  currentPrice: Number,
  allocationPercentage: Number,
  historicalReturns: {
    oneMonth: Number,
    threeMonth: Number,
    sixMonth: Number,
    oneYear: Number,
    threeYear: Number,
  },
});

const InvestmentPortfolioSchema = new Schema<IInvestmentPortfolio>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    totalPortfolioValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    assets: [PortfolioAssetSchema],
    allocationBreakdown: {
      equity: { type: Number, default: 0 },
      debt: { type: Number, default: 0 },
      commodities: { type: Number, default: 0 },
      realEstate: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    historicalPerformance: [
      {
        date: Date,
        value: Number,
        returnPercentage: Number,
      },
    ],
    sources: {
      manualInput: { type: Boolean, default: true },
      brokerConnection: String,
      emailParsing: { type: Boolean, default: false },
      aggregatorConnected: String,
    },
    growthTrends: [
      {
        month: Date,
        growth: Number,
      },
    ],
    lastSyncedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

InvestmentPortfolioSchema.index({ userId: 1 });

export default mongoose.models.InvestmentPortfolio || 
  mongoose.model<IInvestmentPortfolio>('InvestmentPortfolio', InvestmentPortfolioSchema);
