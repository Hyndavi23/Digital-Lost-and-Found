import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", studentId: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) return setError("Please enter your full name.");
    if (!form.email.includes("@")) return setError("Enter a valid email.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (!form.studentId.trim()) return setError("Student ID is required.");
    setLoading(true);
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <form className="form auth-card" onSubmit={onSubmit}>
        <h1>Create a campus account</h1>
        {error && <div className="alert alert-error">{error}</div>}
        <label>
          <span>Full name</span>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} required />
        </label>
        <label>
          <span>College email</span>
          <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
        </label>
        <label>
          <span>Student ID</span>
          <input value={form.studentId} onChange={(e) => set("studentId", e.target.value)} required />
        </label>
        <label>
          <span>Password</span>
          <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} required />
        </label>
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Creating account…" : "Register"}
        </button>
        <p>
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}
