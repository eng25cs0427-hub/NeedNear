
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_BASE = "https://moksha21112.pythonanywhere.com";

function Chat() {
  const { receiverId } = useParams();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadChat = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/messages/${receiverId}`, {
        credentials: "include"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Unable to load messages");
      }

      setMessages(data.messages || []);
      setError("");
    } catch (err) {
      console.error("Load chat error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initializeChat = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/me`, {
          credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Please login first");
        }

        const user = data.user || data;
        setCurrentUserId(user.id || user.user_id);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    initializeChat();
  }, []);

  useEffect(() => {
    if (receiverId && currentUserId) {
      loadChat();
    }
  }, [receiverId, currentUserId]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!messageText.trim()) return;

    try {
      const response = await fetch(`${API_BASE}/api/messages`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          receiver_id: Number(receiverId),
          message_text: messageText.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Message could not be sent");
      }

      setMessageText("");
      await loadChat();
    } catch (err) {
      console.error("Send message error:", err);
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="chat-page">Loading chat...</div>;
  }

  return (
    <div style={styles.page}>
      <div style={styles.chatBox}>
        <div style={styles.header}>
          <button onClick={() => navigate(-1)} style={styles.backButton}>
            ← Back
          </button>
          <h2>NeedNear Chat</h2>
          <p>Private conversation</p>
        </div>

        <div style={styles.messages}>
          {messages.length === 0 ? (
            <p style={styles.empty}>
              No messages yet. Start the conversation!
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  ...styles.message,
                  ...(Number(msg.sender_id) === Number(currentUserId)
                    ? styles.sent
                    : styles.received)
                }}
              >
                {msg.message_text}
              </div>
            ))
          )}
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={sendMessage} style={styles.form}>
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type your message..."
            style={styles.input}
          />
          <button type="submit" style={styles.sendButton}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f0f7f5",
    padding: "30px 15px"
  },
  chatBox: {
    maxWidth: "650px",
    height: "75vh",
    minHeight: "450px",
    margin: "auto",
    background: "white",
    borderRadius: "15px",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
  },
  header: {
    background: "#087f6a",
    color: "white",
    padding: "15px 20px"
  },
  backButton: {
    background: "transparent",
    color: "white",
    border: "none",
    cursor: "pointer"
  },
  messages: {
    flex: 1,
    padding: "20px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  message: {
    padding: "12px 16px",
    borderRadius: "12px",
    maxWidth: "75%",
    overflowWrap: "anywhere"
  },
  sent: {
    alignSelf: "flex-end",
    background: "#d5f5e9"
  },
  received: {
    alignSelf: "flex-start",
    background: "#eeeeee"
  },
  empty: {
    textAlign: "center",
    color: "#777",
    marginTop: "40px"
  },
  error: {
    color: "red",
    padding: "0 15px"
  },
  form: {
    display: "flex",
    gap: "10px",
    padding: "15px",
    borderTop: "1px solid #ddd"
  },
  input: {
    flex: 1,
    padding: "12px",
    border: "1px solid #ccc",
    borderRadius: "8px"
  },
  sendButton: {
    background: "#087f6a",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "12px 20px",
    cursor: "pointer"
  }
};

export default Chat;
