import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Courses from "./pages/Courses";
import AdminCourses from "./pages/AdminCourses";
import CourseForm from "./pages/CourseForm";
import StudentDashboard from "./pages/StudentDashboard";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import AiService from "./pages/AiService";
import Subscription from "./pages/Subscription";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student Routes */}
      <Route
        path="/courses"
        element={
          <ProtectedRoute role="student">
            <Courses />
          </ProtectedRoute>
        }
      />
      <Route path="/ai-service" element={<AiService />} />
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute role="student">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/checkout-success"
        element={
          <ProtectedRoute role="student">
            <CheckoutSuccess />
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscription"
        element={
          <ProtectedRoute role="student">
            <Subscription />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/courses"
        element={
          <ProtectedRoute role="admin">
            <AdminCourses />
          </ProtectedRoute>
        }
      />
      <Route path="/ai-service" element={<AiService />} />
      <Route
        path="/admin/course-form"
        element={
          <ProtectedRoute role="admin">
            <CourseForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/course-form/:id"
        element={
          <ProtectedRoute role="admin">
            <CourseForm />
          </ProtectedRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
