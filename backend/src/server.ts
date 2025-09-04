import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import authRoutes from "./routes/auth.routes";
import courseRoutes from "./routes/course.routes";
import paymentRoutes from "./routes/payment.routes";
import { errorHandler } from "./middlewares/error";
import { stripeWebhookHandler } from "./controllers/payment.controller";

const app = express();

// Stripe webhook needs raw body BEFORE json parser
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), stripeWebhookHandler);

// Normal middleware
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/payments", paymentRoutes);

// Health check
app.get("/health", (_req, res) => res.json({ status: "ok" }));

// ⛔ 404 handler (always JSON, never HTML)
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use(errorHandler);

// Start server
connectDB()
  .then(() => {
    app.listen(env.PORT, () => {
      console.log(`🚀 Server running on http://localhost:${env.PORT}`);
    });
  })
  .catch((e) => {
    console.error("DB connection failed", e);
    process.exit(1);
  });
