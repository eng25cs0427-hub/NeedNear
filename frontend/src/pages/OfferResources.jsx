
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { HandHeart, MapPin, Hash } from "lucide-react";
import "./Auth.css";

const API_BASE = "https://moksha21112.pythonanywhere.com";

function OfferResources() {
  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    locality: "",
    pincode: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Load locality and PIN code from user profile
  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch(`${API_BASE}/api/me`, {
          credentials: "include"
        });

        if (response.ok) {
          const data = await response.json();
          const user = data.user;

          setForm(prev => ({
            ...prev,
            locality: user?.locality || "",
            pincode: user?.pincode || ""
          }));
        }
      } catch (error) {
        console.error("Profile loading error:", error);
      }
    }

    loadProfile();
  }, []);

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
      const response = await fetch(`${API_BASE}/api/resource-offers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to post offer.");
        return;
      }

      setMessage("Resource offer posted successfully!");

      setForm(prev => ({
        ...prev,
        title: "",
        category: "",
        description: ""
      }));

    } catch (error) {
      console.error("Offer error:", error);
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/dashboard" className="auth-logo">
          <HandHeart /> NeedNear
        </Link>

        <h1>Offer Resources</h1>
        <p>Share what you can offer to your community.</p>

        <form onSubmit={handleSubmit}>

          <label>What can you offer?</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Example: Engineering Mathematics Textbook"
            maxLength={150}
            required
          />

          <label>Choose Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Select a category</option>
            <option value="Education">Education</option>
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Medical">Medical</option>
            <option value="Household">Household</option>
            <option value="Services">Services</option>
            <option value="Other">Other</option>
          </select>

          <label>Describe your offer</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Explain what you can provide..."
            rows="4"
            required
          />

          <label>
            <MapPin size={15} /> Your Locality
          </label>

          <input
            type="text"
            name="locality"
            value={form.locality}
            onChange={handleChange}
            placeholder="Enter your locality"
            required
          />

          <label>
            <Hash size={15} /> PIN Code
          </label>

          <input
            type="text"
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="Enter your PIN code"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Posting..." : "Post Resource Offer"}
          </button>

        </form>

        {message && (
          <p className="auth-message">{message}</p>
        )}

        <p className="auth-switch">
          <Link to="/dashboard">Back to Dashboard</Link>
        </p>

      </div>
    </div>
  );
}

export default OfferResources;
