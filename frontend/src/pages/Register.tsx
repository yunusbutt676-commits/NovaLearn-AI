import { FormEvent, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { setAuth, setLoading } from "../redux/slices/authSlice";

export default function Register() {
  const [name, setName] = useState(""); 
  const [email, setEmail] = useState(""); 
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      dispatch(setLoading(true));
      // student registration from frontend
      const { data } = await api.post("/auth/register", { name, email, password, role: "student" });
      dispatch(setAuth({ token: data.token, user: data.user }));
      navigate("/student/courses", { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || "Register failed");
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Register</h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="border p-2 rounded" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
        <input className="border p-2 rounded" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="border p-2 rounded" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="bg-green-600 text-white py-2 rounded">Create account</button>
      </form>
      <p className="mt-3 text-sm">
        Already have an account? <Link className="text-blue-600 underline" to="/login">Login</Link>
      </p>
    </div>
  );
}
