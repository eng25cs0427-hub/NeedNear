
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  HandHeart,
  MapPin,
  User,
  ArrowLeft,
  MessageCircle
} from "lucide-react";
import "./CommunityRequests.css";

const API_BASE = "https://moksha21112.pythonanywhere.com";

function CommunityRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    async function fetchRequests() {
      try {
        const [requestsResponse, userResponse] = await Promise.all([
          fetch(`${API_BASE}/api/help-requests`, {
            method: "GET",
            credentials: "include"
          }),
          fetch(`${API_BASE}/api/me`, {
            method: "GET",
            credentials: "include"
          })
        ]);

        const data = await requestsResponse.json();
        const userData = await userResponse.json();

        if (!requestsResponse.ok) {
          setMessage(data.message || "Unable to load requests.");
          return;
        }

        setRequests(data.requests || []);

        if (userResponse.ok) {
          const user = userData.user || userData;
          setCurrentUserId(user.id ?? user.user_id ?? null);
        }

      } catch (error) {
        console.error("Community requests error:", error);
        setMessage("Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    }

    fetchRequests();
  }, []);

  return (
    <div className="community-page">

      <header className="community-header">
        <Link to="/dashboard" className="community-logo">
          <HandHeart size={25} />
          NeedNear
        </Link>

        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={17} /> Dashboard
        </Link>
      </header>

      <main className="community-content">

        <div className="community-heading">
          <h1>Community Requests</h1>
          <p>See how people in your community need a helping hand.</p>

          <Link to="/request-help" className="new-request-btn">
            + Create Help Request
          </Link>
        </div>

        {loading && <p>Loading community requests...</p>}

        {!loading && message && (
          <p className="community-message">{message}</p>
        )}

        {!loading && !message && requests.length === 0 && (
          <div className="empty-requests">
            <h2>No requests yet</h2>
            <p>Be the first person to ask your community for help.</p>
            <Link to="/request-help">Post a Request</Link>
          </div>
        )}

        {!loading && !message && requests.length > 0 && (
          <div className="request-grid">

            {requests.map((item) => (
              <article className="request-card" key={item.id}>

                <div className="request-card-top">
                  <span className="request-category">
                    {item.category}
                  </span>

                  <span className="request-status">
                    {item.status}
                  </span>
                </div>

                <h2>{item.title}</h2>

                <p className="request-description">
                  {item.description}
                </p>

                <div className="request-details">
                  <span>
                    <User size={16} />
                    {item.user_name}
                  </span>

                  <span>
                    <MapPin size={16} />
                    {item.locality || "Locality not provided"}
                  </span>
                </div>

                {item.user_id != null &&
                  String(item.user_id) !== String(currentUserId) && (
                    <Link
                      to={`/chat/${item.user_id}`}
                      className="message-user-btn"
                    >
                      <MessageCircle size={17} />
                      Message User
                    </Link>
                  )}

              </article>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default CommunityRequests;
