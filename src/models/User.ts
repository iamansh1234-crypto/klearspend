import mongoose, { Schema, Document } from 'mongoose';

export interface IPaymentCard {
  _id: string;
  cardNumber: string;
  cardName: string;
  cvv: string;
  expiryDate: string;
  cardType?: string;
  createdAt: Date;
}

export interface IUser extends Document {
  _id: string;
  email: string;
  passwordHash: string;
  name: string;
  country: string;
  phone: string;
  profileImage?: string;
  paymentCards?: IPaymentCard[];
  emailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationTokenExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
  financialPersona?: {
    score: number; // 0-100
    healthStatus: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    spendingPattern?: string;
  };
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      default: 'IN',
    },
    phone: {
      type: String,
      required: true,
    },
    profileImage: {
      type: String,
      default: null,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      default: null,
    },
    emailVerificationTokenExpiry: {
      type: Date,
      default: null,
    },
    financialPersona: {
      score: { type: Number, default: 0 },
      healthStatus: {
        type: String,
        enum: ['Excellent', 'Good', 'Fair', 'Poor'],
        default: 'Fair',
      },
      spendingPattern: String,
    },
    paymentCards: [
      {
        _id: String,
        cardNumber: String,
        cardName: String,
        cvv: String,
        expiryDate: String,
        cardType: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
