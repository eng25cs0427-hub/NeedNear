
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HandHeart } from "lucide-react";
import "./Auth.css";

const API_BASE = "https://moksha21112.pythonanywhere.com";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    locality: "",
    pincode: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Registration failed.");
        return;
      }

      setMessage("Registration successful!");

      setTimeout(() => navigate("/login"), 1000);

    } catch (error) {
      console.error("Registration error:", error);
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          <HandHeart /> NeedNear
        </Link>

        <h1>Create your account</h1>
        <p>Join your neighbourhood community today.</p>

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            maxLength="100"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            maxLength="150"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
            minLength="8"
            required
          />

          <label>Locality</label>
          <input
            name="locality"
            value={form.locality}
            onChange={handleChange}
            placeholder="Enter your neighbourhood"
          />

          <label>PIN Code</label>
          <input
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="Enter PIN code"
            maxLength="10"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>

        </form>

        {message && (
          <p className="auth-message">{message}</p>
        )}

        <p className="auth-switch">
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>

      </div>
    </div>
  );
}

export default Register;
