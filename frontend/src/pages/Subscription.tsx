import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

export default function Subscription() {
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchSubscription = async () => {
    try {
      const { data } = await api.get("/payments/my-subscription");
      setSubscription(data); // data is either null or the subscription object
    } catch (err) {
      console.error("Failed to fetch subscription:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, []);

  const cancelSubscription = async () => {
    if (!subscription || subscription.status !== "active") {
      alert("No active subscription to cancel.");
      return;
    }
    try {
      await api.post("/payments/cancel-subscription", { subscriptionId: subscription.stripeSubscriptionId });
      alert("Subscription cancelled!");
      // Update frontend immediately
      setSubscription({ ...subscription, status: "canceled" });
    } catch (err) {
      console.error("Failed to cancel subscription:", err);
    }
  };

  if (loading) return <p className="p-8">Loading...</p>;

  return (
    <div>
      <Navbar />
      <div className="p-8 max-w-lg mx-auto">
        <h1 className="text-2xl font-bold mb-4">My Subscription</h1>

        {!subscription ? (
          <p className="text-gray-600">You don’t have any subscription.</p>
        ) : (
          <div className="border p-4 rounded shadow">
            <p><strong>Status:</strong> {subscription.status === "active" ? "Active" : "Cancelled"}</p>
            {subscription.status === "active" && (
              <button
                onClick={cancelSubscription}
                className="bg-red-600 text-white px-4 py-2 mt-4 rounded hover:bg-red-700 transition"
              >
                Cancel Subscription
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
