import mongoose, { Schema, Document } from "mongoose";

export interface ISubscription extends Document {
  user: mongoose.Types.ObjectId;
  stripeSubscriptionId: string;
  status: "active" | "canceled" | "past_due";
  currentPeriodEnd: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    stripeSubscriptionId: { type: String, required: true },
    status: { type: String, enum: ["active", "canceled", "past_due"], default: "active" },
    currentPeriodEnd: { type: Date, required: false }
  },
  { timestamps: true }
);

export const Subscription = mongoose.model<ISubscription>("Subscription", SubscriptionSchema);
