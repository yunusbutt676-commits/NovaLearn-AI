import mongoose, { Schema, Document } from "mongoose";

export interface ICourse extends Document {
  title: string;
  description: string;
  price: number; // in USD
  published: boolean;
  students: mongoose.Types.ObjectId[]; // ✅ array of student ids
}

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    published: { type: Boolean, default: true },
    students: [{ type: Schema.Types.ObjectId, ref: "User" }] // ✅ add this
  },
  { timestamps: true }
);

export const Course = mongoose.model<ICourse>("Course", CourseSchema);
