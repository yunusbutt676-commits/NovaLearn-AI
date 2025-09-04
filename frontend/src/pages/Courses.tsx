import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import api from "../api/axios";
import { setCourses } from "../redux/slices/courseSlice";
import type { RootState } from "../redux/store";
import CourseCard from "../components/CourseCard";
import PaymentButtons from "../components/PaymentButtons";
import Navbar from "../components/Navbar";

export default function Courses() {
  const courses = useSelector((state: RootState) => state.course.courses);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data } = await api.get("/courses");
        const courseArray = Array.isArray(data) ? data : data.courses || [];
        dispatch(setCourses(courseArray));
      } catch (err) {
        console.error("Failed to fetch courses:", err);
        dispatch(setCourses([]));
      }
    };
    fetchCourses();
  }, [dispatch]);

return (
  <div>
    <Navbar />
    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.isArray(courses) && courses.length > 0 ? (
        courses.map((c) => (
          <div key={c._id} className="border rounded p-4">
            <CourseCard course={c} />
            <PaymentButtons courseId={c._id} />
          </div>
        ))
      ) : (
        <p className="text-gray-500">No courses available</p>
      )}
    </div>
  </div>
  );
}
