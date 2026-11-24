
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  HandHeart,
  MessageCircle,
  ArrowRight,
  UserRound,
  Inbox
} from "lucide-react";

const API_BASE = "https://moksha21112.pythonanywhere.com";

function Messages() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadConversations() {
      try {
        const response = await fetch(`${API_BASE}/api/conversations`, {
          credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || data.message || "Unable to load messages");
        }

        setConversations(data.conversations || []);

      } catch (err) {
        console.error("Messages error:", err);
        setError(err.message || "Unable to load messages");
      } finally {
        setLoading(false);
      }
    }

    loadConversations();
  }, []);

  return (
    <div style={styles.page}>

      <nav style={styles.navbar}>
        <Link to="/" style={styles.logo}>
          <HandHeart size={28} />
          NeedNear
        </Link>

        <Link to="/dashboard" style={styles.back}>
          Back to Dashboard
        </Link>
      </nav>

      <main style={styles.container}>

        <div style={styles.heading}>
          <MessageCircle size={35} color="#078b75" />
          <div>
            <h1>My Messages</h1>
            <p>Your private conversations with neighbours.</p>
          </div>
        </div>

        {loading && <p>Loading conversations...</p>}

        {error && <p style={styles.error}>{error}</p>}

        {!loading && !error && conversations.length === 0 && (
          <div style={styles.empty}>
            <Inbox size={55} color="#078b75" />
            <h2>No conversations yet</h2>
            <p>Contact a neighbour to start your first conversation.</p>
            <Link to="/" style={styles.button}>
              Explore Community
            </Link>
          </div>
        )}

        <div style={styles.list}>
          {!loading && !error && conversations.map((chat) => (
            <Link
              key={chat.user_id}
              to={`/chat/${chat.user_id}`}
              style={styles.card}
            >
              <div style={styles.avatar}>
                <UserRound size={28} />
              </div>

              <div style={styles.details}>
                <h3>{chat.user_name}</h3>
                <p>{chat.last_message}</p>
                <small>
                  {chat.created_at
                    ? new Date(chat.created_at).toLocaleString()
                    : ""}
                </small>
              </div>

              {chat.unread_count > 0 && (
                <span style={styles.badge}>
                  {chat.unread_count}
                </span>
              )}

              <ArrowRight color="#078b75" />
            </Link>
          ))}
        </div>

      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f8f6",
    fontFamily: "Arial, sans-serif"
  },
  navbar: {
    background: "white",
    padding: "18px 6%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#078b75",
    fontSize: "24px",
    fontWeight: "bold",
    textDecoration: "none"
  },
  back: {
    color: "#078b75",
    textDecoration: "none",
    fontWeight: "bold"
  },
  container: {
    maxWidth: "850px",
    margin: "40px auto",
    padding: "20px"
  },
  heading: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "30px"
  },
  list: {
    display: "grid",
    gap: "15px"
  },
  card: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    background: "white",
    padding: "20px",
    borderRadius: "14px",
    textDecoration: "none",
    color: "#183b34",
    boxShadow: "0 3px 12px rgba(0,0,0,0.04)"
  },
  avatar: {
    background: "#e0f4ec",
    color: "#078b75",
    padding: "15px",
    borderRadius: "50%"
  },
  details: {
    flex: 1,
    minWidth: 0
  },
  badge: {
    background: "#078b75",
    color: "white",
    borderRadius: "50%",
    padding: "5px 10px",
    fontSize: "12px"
  },
  empty: {
    textAlign: "center",
    background: "white",
    padding: "50px 20px",
    borderRadius: "15px"
  },
  button: {
    display: "inline-block",
    background: "#078b75",
    color: "white",
    padding: "12px 20px",
    borderRadius: "8px",
    textDecoration: "none",
    marginTop: "15px"
  },
  error: {
    color: "red"
  }
};

export default Messages;
