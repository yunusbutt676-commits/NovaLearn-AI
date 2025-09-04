import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { logout } from "../redux/slices/authSlice";

export default function Navbar() {
  const { user } = useSelector((s: RootState) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const doLogout = () => {
    if (!user) return; // prevent repeated logout
    dispatch(logout());
    navigate("/", { replace: true });
  };

  return (
    <nav className="bg-white shadow p-4 flex justify-between items-center">
      <Link to="/" className="text-2xl font-bold">NovaLearn</Link>

      <div className="flex gap-4 items-center">
        {!user && (
          <>
            <Link to="/login" className="hover:text-blue-600">Login</Link>
            <Link to="/register" className="hover:text-blue-600">Register</Link>
          </>
        )}

        {user?.role === "student" && (
          <>
            <Link to="/ai-service" className="hover:text-blue-600">Ai Service</Link>
            <Link to="/courses" className="hover:text-blue-600">Courses</Link>
            <Link to="/student/dashboard" className="hover:text-blue-600">My Courses</Link>
            <Link to="/subscription" className="hover:text-blue-600">Subscription</Link>
            <button
              onClick={doLogout}
              className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
            >
              Logout
            </button>
          </>
        )}

        {user?.role === "admin" && (
          <>
            <Link to="/admin/courses" className="hover:text-blue-600">CRUD</Link>
            <Link to="/ai-service" className="hover:text-blue-600">Ai Service</Link>
            <button
              onClick={doLogout}
              className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
