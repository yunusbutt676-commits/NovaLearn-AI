import { Router } from "express";
import express from "express";
import {
  createCheckoutSession,
  createSubscriptionSession,
  stripeWebhookHandler,
  cancelSubscription,
  mySubscription,
} from "../controllers/payment.controller";
import { requireAuth } from "../middlewares/auth";

const router = Router();

// ✅ One-time checkout for a single course
router.post("/checkout", requireAuth, createCheckoutSession);

// ✅ Subscription checkout (Pro plan, monthly, yearly, etc.)
router.post("/subscribe", requireAuth, createSubscriptionSession);
router.post("/cancel-subscription", requireAuth, cancelSubscription);
router.get("/my-subscription", requireAuth, mySubscription);

export default router;
