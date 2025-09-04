import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPayment extends Document {
  user: Types.ObjectId;
  course: Types.ObjectId;
  amount: number;
  currency: string;
  status: "paid" | "failed" | "pending";
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
}

const PaymentSchema = new Schema<IPayment>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "usd" },
    status: { type: String, enum: ["paid", "failed", "pending"], default: "pending" },
    stripeSessionId: String,
    stripePaymentIntentId: String
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>("Payment", PaymentSchema);
