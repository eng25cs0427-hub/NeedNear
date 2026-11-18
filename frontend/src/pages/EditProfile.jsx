
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  MapPin,
  Hash,
  ArrowLeft,
  Save,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export default function EditProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    locality: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/me", { credentials: "include" })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Please log in first.");
        }

        setForm({
          name: data.name || "",
          email: data.email || "",
          locality: data.locality || "",
          pincode: data.pincode || "",
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          locality: form.locality,
          pincode: form.pincode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update profile.");
      }

      setMessage("Your profile has been updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const styles = {
    page: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e9f8f3 0%, #f4f8fc 55%, #e9f2f5 100%)",
      padding: "35px 20px",
      fontFamily: "Arial, sans-serif",
      color: "#183b36",
    },
    container: {
      maxWidth: "850px",
      margin: "0 auto",
    },
    back: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      color: "#167c68",
      textDecoration: "none",
      fontWeight: "600",
      marginBottom: "25px",
    },
    card: {
      background: "#ffffff",
      borderRadius: "24px",
      overflow: "hidden",
      boxShadow: "0 15px 45px rgba(25, 90, 75, 0.12)",
      border: "1px solid #e4f0ec",
    },
    banner: {
      background: "linear-gradient(120deg, #087f69, #16a085)",
      padding: "38px 35px",
      color: "white",
    },
    avatar: {
      width: "76px",
      height: "76px",
      borderRadius: "50%",
      background: "rgba(255,255,255,0.18)",
      border: "2px solid rgba(255,255,255,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "18px",
    },
    heading: {
      fontSize: "29px",
      margin: "0 0 9px",
    },
    subtitle: {
      margin: 0,
      color: "#e0fff5",
      fontSize: "15px",
      lineHeight: 1.6,
    },
    content: {
      padding: "35px",
    },
    sectionTitle: {
      fontSize: "19px",
      margin: "0 0 8px",
      color: "#183b36",
    },
    sectionText: {
      color: "#71817d",
      fontSize: "14px",
      margin: "0 0 28px",
    },
    field: {
      marginBottom: "22px",
    },
    label: {
      display: "block",
      fontSize: "14px",
      fontWeight: "600",
      marginBottom: "9px",
      color: "#36534d",
    },
    inputWrap: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      background: "#f7fbf9",
      border: "1px solid #dcebe5",
      borderRadius: "12px",
      padding: "0 15px",
      transition: "0.2s",
    },
    input: {
      width: "100%",
      border: "none",
      outline: "none",
      background: "transparent",
      padding: "15px 0",
      fontSize: "15px",
      color: "#24443d",
      minWidth: 0,
    },
    icon: {
      color: "#15947a",
      flexShrink: 0,
    },
    emailNote: {
      fontSize: "12px",
      color: "#84918d",
      marginTop: "7px",
    },
    button: {
      width: "100%",
      border: "none",
      borderRadius: "12px",
      padding: "16px",
      background: "linear-gradient(120deg, #087f69, #16a085)",
      color: "white",
      fontSize: "16px",
      fontWeight: "700",
      cursor: "pointer",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: "10px",
      boxShadow: "0 7px 18px rgba(8, 127, 105, 0.2)",
      marginTop: "12px",
    },
    notice: {
      padding: "13px 15px",
      borderRadius: "10px",
      marginBottom: "20px",
      fontSize: "14px",
      lineHeight: 1.5,
    },
    footer: {
      background: "#f6faf8",
      borderTop: "1px solid #e8f0ed",
      padding: "17px 25px",
      color: "#71817d",
      fontSize: "13px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>Loading your profile...</div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <Link to="/dashboard" style={styles.back}>
          <ArrowLeft size={19} /> Back to Dashboard
        </Link>

        <div style={styles.card}>
          <div style={styles.banner}>
            <div style={styles.avatar}>
              <UserRound size={42} />
            </div>
            <h1 style={styles.heading}>Edit Your Profile</h1>
            <p style={styles.subtitle}>
              Keep your information up to date so your NeedNear community
              can connect with you.
            </p>
          </div>

          <div style={styles.content}>
            <h2 style={styles.sectionTitle}>Personal Information</h2>
            <p style={styles.sectionText}>
              Update your details below and save your changes.
            </p>

            {message && (
              <div style={{
                ...styles.notice,
                background: "#e8f8ef",
                color: "#167346",
                border: "1px solid #bce8ce",
              }}>
                <CheckCircle2 size={17} style={{ verticalAlign: "middle" }} />{" "}
                {message}
              </div>
            )}

            {error && (
              <div style={{
                ...styles.notice,
                background: "#fff0ef",
                color: "#b42318",
                border: "1px solid #ffd1cc",
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={styles.field}>
                <label style={styles.label}>Full Name</label>
                <div style={styles.inputWrap}>
                  <UserRound size={20} style={styles.icon} />
                  <input
                    style={styles.input}
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Email Address</label>
                <div style={styles.inputWrap}>
                  <Mail size={20} style={styles.icon} />
                  <input
                    style={{ ...styles.input, color: "#899692" }}
                    type="email"
                    value={form.email}
                    disabled
                  />
                </div>
                <p style={styles.emailNote}>
                  Your registered email address cannot be changed here.
                </p>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Locality / Neighbourhood</label>
                <div style={styles.inputWrap}>
                  <MapPin size={20} style={styles.icon} />
                  <input
                    style={styles.input}
                    type="text"
                    name="locality"
                    value={form.locality}
                    onChange={handleChange}
                    placeholder="Enter your locality"
                  />
                </div>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>PIN Code</label>
                <div style={styles.inputWrap}>
                  <Hash size={20} style={styles.icon} />
                  <input
                    style={styles.input}
                    type="text"
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="Enter your PIN code"
                  />
                </div>
              </div>

              <button type="submit" style={styles.button} disabled={saving}>
                <Save size={19} />
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </form>
          </div>

          <div style={styles.footer}>
            <ShieldCheck size={17} color="#15947a" />
            Your profile information is securely managed by NeedNear.
          </div>
        </div>
      </div>
    </div>
  );
}
