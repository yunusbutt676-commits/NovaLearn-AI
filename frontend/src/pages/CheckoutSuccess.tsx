import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get("courseId");

  useEffect(() => {
    if (courseId) {
      api.post("/courses/enroll", { courseId })
        .then(() => console.log("Enrolled successfully"))
        .catch((err) => console.error("Enrollment failed", err));
    }
  }, [courseId]);

  return (
    <div className="p-6 text-center">
      <h1 className="text-2xl font-bold text-green-600">Payment Successful 🎉</h1>
      <p>You are now enrolled in this course.</p>
    </div>
  );
}
