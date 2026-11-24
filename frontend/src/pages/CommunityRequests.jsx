
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  HandHeart,
  MapPin,
  User,
  ArrowLeft
} from "lucide-react";
import "./CommunityRequests.css";

const API_BASE = "https://moksha21112.pythonanywhere.com";

function CommunityRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchRequests() {
      try {
        const response = await fetch(
          `${API_BASE}/api/help-requests`,
          {
            method: "GET",
            credentials: "include"
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || "Unable to load requests.");
          return;
        }

        setRequests(data.requests || []);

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

              </article>
            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default CommunityRequests;
