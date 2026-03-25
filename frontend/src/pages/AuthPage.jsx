import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    currency: "INR"
  });

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          currency: form.currency.trim().toUpperCase()
        });
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <h1>Expense Flow</h1>
        <p>Control spending. Build savings. Stay on track.</p>

        <div className="auth-switch">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>
            Login
          </button>
          <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>
            Register
          </button>
        </div>

        <form onSubmit={onSubmit} className="auth-form">
          {mode === "register" && (
            <>
              <label className="input-block">
                <span>Full Name</span>
                <input name="name" placeholder="Enter your name" value={form.name} onChange={onChange} required />
              </label>

              <label className="input-block">
                <span>Phone Number</span>
                <input
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={onChange}
                  pattern="[0-9]{10}"
                  title="Enter a valid 10-digit phone number"
                />
              </label>

              <label className="input-block">
                <span>Currency</span>
                <select name="currency" value={form.currency} onChange={onChange}>
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </label>
            </>
          )}

          <label className="input-block">
            <span>Email Address</span>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={onChange}
              required
            />
          </label>

          <label className="input-block">
            <span>Password</span>
            <input
              name="password"
              type="password"
              placeholder={mode === "login" ? "Enter your password" : "Min 6 characters"}
              value={form.password}
              onChange={onChange}
              minLength={6}
              required
            />
          </label>

          {error && <div className="alert error">{error}</div>}

          <button type="submit" className="btn btn-primary">
            {submitting ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
          </button>

          {mode === "login" && (
            <small className="muted auth-note">Forgot password? You can change it later from Profile.</small>
          )}
        </form>
      </div>
    </div>
  );
}

export default AuthPage;
