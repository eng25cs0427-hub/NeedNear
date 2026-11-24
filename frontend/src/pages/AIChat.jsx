
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bot,
  Send,
  UserRound,
  ArrowLeft,
  Sparkles
} from "lucide-react";

const API_BASE = "https://moksha21112.pythonanywhere.com";

function AIChat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm NeedNear AI. I can help you with community support, resources and neighbourhood questions. What would you like to know?"
    }
  ]);

  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(e) {
    e.preventDefault();

    const text = question.trim();

    if (!text || loading) return;

    setMessages(prev => [
      ...prev,
      { role: "user", text }
    ]);

    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/ai-chat`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to get AI response.");
      }

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: data.answer || "I couldn't generate a response. Please try again."
        }
      ]);

    } catch (err) {
      console.error("AI Chat error:", err);
      setError(err.message || "Unable to connect to NeedNear AI.");
    } finally {
      setLoading(false);
    }
  }

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#eef7f4",
      fontFamily: "Arial, sans-serif",
      padding: "25px 15px"
    },
    container: {
      maxWidth: "850px",
      margin: "0 auto"
    },
    back: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      color: "#087f69",
      textDecoration: "none",
      fontWeight: "600",
      marginBottom: "20px"
    },
    card: {
      background: "white",
      borderRadius: "20px",
      overflow: "hidden",
      boxShadow: "0 10px 35px rgba(0,0,0,0.08)"
    },
    header: {
      background: "linear-gradient(120deg, #087f69, #16a085)",
      color: "white",
      padding: "25px",
      display: "flex",
      alignItems: "center",
      gap: "15px"
    },
    messages: {
      height: "430px",
      overflowY: "auto",
      padding: "22px",
      display: "flex",
      flexDirection: "column",
      gap: "18px"
    },
    message: {
      display: "flex",
      alignItems: "flex-start",
      gap: "10px"
    },
    bubble: {
      padding: "13px 16px",
      borderRadius: "14px",
      maxWidth: "80%",
      fontSize: "14px",
      lineHeight: 1.6,
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere"
    },
    inputArea: {
      padding: "18px",
      borderTop: "1px solid #e5eeea"
    },
    input: {
      flex: 1,
      minWidth: 0,
      padding: "14px",
      border: "1px solid #d6e5df",
      borderRadius: "12px",
      outline: "none",
      fontSize: "15px"
    },
    send: {
      background: "#087f69",
      color: "white",
      border: "none",
      borderRadius: "12px",
      padding: "13px 18px",
      cursor: "pointer"
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <Link to="/dashboard" style={styles.back}>
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div style={styles.card}>

          <div style={styles.header}>
            <Bot size={38} />
            <div>
              <h2 style={{ margin: 0 }}>NeedNear AI Assistant</h2>
              <p style={{ margin: "7px 0 0", fontSize: "13px" }}>
                <Sparkles size={13} /> Your friendly community assistant
              </p>
            </div>
          </div>

          <div style={styles.messages}>
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  ...styles.message,
                  flexDirection:
                    msg.role === "user" ? "row-reverse" : "row"
                }}
              >
                {msg.role === "user" ? (
                  <UserRound color="#087f69" size={24} />
                ) : (
                  <Bot color="#087f69" size={24} />
                )}

                <div
                  style={{
                    ...styles.bubble,
                    background:
                      msg.role === "user" ? "#087f69" : "#edf7f3",
                    color:
                      msg.role === "user" ? "white" : "#24443d"
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <p style={{ color: "#087f69", fontSize: "14px" }}>
                NeedNear AI is thinking...
              </p>
            )}
          </div>

          <div style={styles.inputArea}>
            {error && (
              <p style={{ color: "#c0392b", fontSize: "13px" }}>
                {error}
              </p>
            )}

            <form
              onSubmit={sendMessage}
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "center"
              }}
            >
              <input
                style={styles.input}
                value={question}
                onChange={e => setQuestion(e.target.value)}
                placeholder="Ask NeedNear AI something..."
                maxLength={2000}
                disabled={loading}
              />

              <button
                type="submit"
                style={styles.send}
                disabled={loading || !question.trim()}
              >
                <Send size={19} />
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

export default AIChat;
