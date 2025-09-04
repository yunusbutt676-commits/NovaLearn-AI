import { FormEvent, useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link, useLocation } from "react-router-dom";
import api from "../api/axios";
import { setAuth, setLoading } from "../redux/slices/authSlice";
import type { RootState } from "../redux/store";

export default function Login() {
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);

  // Redirect after successful login
  useEffect(() => {
    if (!user) return;

    const currentPath = location.pathname;

    if (user.role === "admin" && currentPath !== "/admin/courses") {
      navigate("/admin/courses", { replace: true });
    } else if (user.role === "student" && currentPath !== "/student/dashboard") {
      navigate("/student/dashboard", { replace: true });
    }
  }, [user, navigate, location.pathname]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      dispatch(setLoading(true));
      const { data } = await api.post("/auth/login", { email, password });
      dispatch(setAuth({ token: data.token, user: data.user }));
      // no direct navigate here; useEffect handles it
    } catch (err: any) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input
          className="border p-2 rounded"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          className="border p-2 rounded"
          placeholder="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="bg-blue-600 text-white py-2 rounded">Login</button>
      </form>
      <p className="mt-3 text-sm">
        No account? <Link className="text-blue-600 underline" to="/register">Register</Link>
      </p>
    </div>
  );
}
