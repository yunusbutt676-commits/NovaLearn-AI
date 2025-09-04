import { useState, useEffect } from "react";
import api from "../api/axios";

interface PaymentButtonsProps {
  courseId: string;
  enrolled: boolean;
  subscriptionActive: boolean;
}

export default function PaymentButtons({
  courseId,
  enrolled,
  subscriptionActive
}: PaymentButtonsProps) {
  const [activeSubscriptionId, setActiveSubscriptionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const { data } = await api.get("/payments/my-subscription");
        if (data?.stripeSubscriptionId && data.status === "active") {
          setActiveSubscriptionId(data.stripeSubscriptionId);
        }
      } catch (err) {
        console.error("Failed to fetch subscription:", err);
      }
    };
    fetchSubscription();
  }, []);

  // Buy course only if not enrolled
  const handleBuyCourse = async () => {
    if (enrolled) return;
    try {
      const { data } = await api.post("/payments/checkout", { courseId });
      window.location.href = data.url;
    } catch (err) {
      console.error("Checkout failed", err);
    }
  };

  // Subscribe only if no active subscription
  const handleSubscribe = async (priceId: string) => {
    if (subscriptionActive) return;
    try {
      const { data } = await api.post("/payments/subscribe", { priceId });
      window.location.href = data.url;
    } catch (err) {
      console.error("Subscription failed", err);
    }
  };

  const handleCancelSubscription = async () => {
    if (!activeSubscriptionId) return;
    try {
      await api.post("/payments/cancel-subscription", { subscriptionId: activeSubscriptionId });
      alert("Subscription canceled!");
      setActiveSubscriptionId(null);
    } catch (err) {
      console.error("Cancel failed", err);
    }
  };

  return (
    <div className="flex flex-col gap-2 mt-4">
      {!enrolled && (
        <button
          onClick={handleBuyCourse}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Buy This Course
        </button>
      )}

      {!subscriptionActive && (
        <button
          onClick={() => handleSubscribe("price_1S2J3MP8XNmaKwigJUtelYlC")}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Subscribe (Monthly)
        </button>
      )}

      {subscriptionActive && (
        <button
          onClick={handleCancelSubscription}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Cancel Subscription
        </button>
      )}
    </div>
  );
}

