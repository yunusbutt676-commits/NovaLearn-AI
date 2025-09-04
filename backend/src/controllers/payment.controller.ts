import { Response } from "express";
import { stripe } from "../services/stripe.service";
import { env } from "../config/env";
import { Course } from "../models/Course";
import { Payment } from "../models/Payment";
import { Subscription } from "../models/Subscription";
import type { AuthRequest } from "../middlewares/auth";

// ================== 1️⃣ One-time Checkout for Course ==================
export const createCheckoutSession = async (req: AuthRequest, res: Response) => {
  const { courseId } = req.body as { courseId?: string };
  if (!courseId) return res.status(400).json({ message: "courseId required" });

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: { name: course.title, description: course.description },
          unit_amount: Math.round(course.price * 100),
        },
        quantity: 1,
      },
    ],
    success_url: `${env.FRONTEND_URL}/payments/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.FRONTEND_URL}/payments/cancel`,
    metadata: {
      userId: req.user!.id,
      courseId: (course._id as string).toString(),
    },
  });

  await Payment.create({
    user: req.user!.id,
    course: (course._id as string).toString(),
    amount: course.price,
    currency: "usd",
    status: "pending",
    stripeSessionId: session.id,
  });

  res.json({ url: session.url, id: session.id });
};

// ================== 2️⃣ Subscription Checkout ==================
export const createSubscriptionSession = async (req: AuthRequest, res: Response) => {
  const { priceId } = req.body as { priceId?: string };
  if (!priceId) return res.status(400).json({ message: "priceId required" });

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${env.FRONTEND_URL}/payments/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.FRONTEND_URL}/payments/cancel`,
    metadata: { userId: req.user!.id },
  });

  res.json({ url: session.url, id: session.id });
};

// ================== 3️⃣ Stripe Webhook Handler ==================
export const stripeWebhookHandler = async (req: any, res: Response) => {
  const sig = req.headers["stripe-signature"] as string;
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // One-time course payment
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as any;

    if (session.mode === "payment") {
      const { userId, courseId } = session.metadata || {};
      const amountTotal = session.amount_total ? session.amount_total / 100 : 0;

      await Payment.findOneAndUpdate(
        { stripeSessionId: session.id },
        { status: "paid", amount: amountTotal, stripePaymentIntentId: session.payment_intent?.toString() },
        { new: true }
      );

      if (userId && courseId) {
        await Course.findByIdAndUpdate(courseId, { $addToSet: { students: userId } });
        console.log(`✅ User ${userId} enrolled in course ${courseId}`);
      }
    }

    if (session.mode === "subscription") {
      const { userId } = session.metadata || {};
      const subscriptionId = session.subscription as string;

      if (userId && subscriptionId) {
        await Subscription.create({
          user: userId,
          stripeSubscriptionId: subscriptionId,
          status: "active",
          currentPeriodEnd: new Date(),
        });
        console.log(`✅ Subscription started for user ${userId}: ${subscriptionId}`);
      }
    }
  }

  // Subscription invoice succeeded
  if (event.type === "invoice.payment_succeeded") {
    const invoice = event.data.object as any;
    const subscriptionId = invoice.subscription;
    const currentPeriodEnd = new Date(invoice.lines.data[0].period.end * 1000);

    await Subscription.findOneAndUpdate(
      { stripeSubscriptionId: subscriptionId },
      { status: "active", currentPeriodEnd },
      { new: true }
    );
    console.log(`💰 Subscription renewed: ${subscriptionId}`);
  }

  // Subscription invoice failed → past_due
  if (event.type === "invoice.payment_failed") {
    const invoice = event.data.object as any;
    const subscriptionId = invoice.subscription;

    await Subscription.findOneAndUpdate(
      { stripeSubscriptionId: subscriptionId },
      { status: "past_due" }
    );
    console.log(`⚠️ Subscription past_due: ${subscriptionId}`);
  }

  // Subscription canceled
  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as any;
    await Subscription.findOneAndUpdate(
      { stripeSubscriptionId: subscription.id },
      { status: "canceled" }
    );
    console.log(`⚠️ Subscription canceled: ${subscription.id}`);
  }

  res.json({ received: true });
};

// ================== 4️⃣ Cancel Subscription ==================
export const cancelSubscription = async (req: AuthRequest, res: Response) => {
  const { subscriptionId } = req.body as { subscriptionId?: string };
  if (!subscriptionId) return res.status(400).json({ message: "subscriptionId required" });

  try {
    // ✅ Cancel subscription via Stripe v18
    const canceled = await stripe.subscriptions.cancel(subscriptionId);

    // ✅ Update local DB
    await Subscription.findOneAndUpdate(
      { stripeSubscriptionId: subscriptionId },
      { status: "canceled" }
    );

    res.json({ message: "Subscription canceled", canceled });
  } catch (err: any) {
    console.error("Error canceling subscription:", err);
    res.status(500).json({ message: err.message });
  }
};

// ================== 5️⃣ Get Current User Subscription ==================
export const mySubscription = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id; // from auth middleware
    const subscription = await Subscription.findOne({ user: userId });

    if (!subscription) return res.status(200).json(null);

    res.status(200).json(subscription);
  } catch (err) {
    console.error("Error fetching subscription:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

