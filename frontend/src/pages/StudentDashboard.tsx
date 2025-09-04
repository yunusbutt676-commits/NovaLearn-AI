import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios";
import type { RootState } from "../redux/store";
import CourseCard from "../components/CourseCard";
import PaymentButtons from "../components/PaymentButtons";
import Navbar from "../components/Navbar";

export default function StudentDashboard() {
  const [enrolled, setEnrolled] = useState<any[]>([]);
  const { user } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user) return;
    if (user.role !== "student") navigate("/", { replace: true });
  }, [user, navigate]);

  const fetchEnrolled = async () => {
    try {
      const { data } = await api.get("/courses/enrolled");
      setEnrolled(Array.isArray(data.courses) ? data.courses : []);
    } catch (err) {
      console.error("Failed to fetch enrolled courses:", err);
      setEnrolled([]);
    }
  };

  useEffect(() => {
    if (user?.role === "student") fetchEnrolled();
  }, [user]);

  // Refetch after Stripe success
  useEffect(() => {
    if (location.search.includes("session_id")) {
      fetchEnrolled();
      navigate("/dashboard/student", { replace: true });
    }
  }, [location.search, navigate]);

  return (
    <div>
      <Navbar />
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">My Enrolled Courses</h1>
        {enrolled.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {enrolled.map((c) => (
              <div key={c._id}>
                <CourseCard course={c} />
                <PaymentButtons courseId={c._id} enrolled={true} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">You have not enrolled in any courses yet.</p>
        )}
      </div>
    </div>
  );
}
