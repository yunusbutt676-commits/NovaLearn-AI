import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: process.env.PORT ? Number(process.env.PORT) : 4000,
  MONGO_URI: process.env.MONGO_URI || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || "",
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000"
};

if (!env.MONGO_URI) throw new Error("MONGO_URI missing");
if (!env.JWT_SECRET) throw new Error("JWT_SECRET missing");
if (!env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY missing");
