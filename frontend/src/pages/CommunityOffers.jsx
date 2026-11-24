
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  HandHeart,
  MapPin,
  User,
  ArrowLeft
} from "lucide-react";
import "./CommunityOffers.css";

const API_BASE = "https://moksha21112.pythonanywhere.com";

function CommunityOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchOffers() {
      try {
        const response = await fetch(
          `${API_BASE}/api/resource-offers`,
          {
            method: "GET",
            credentials: "include"
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || "Unable to load offers.");
          return;
        }

        setOffers(data.offers || []);

      } catch (error) {
        console.error("Offers error:", error);
        setMessage("Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    }

    fetchOffers();
  }, []);

  return (
    <div className="offers-page">

      <header className="offers-header">
        <Link to="/dashboard" className="offers-logo">
          <HandHeart size={25} />
          NeedNear
        </Link>

        <Link to="/dashboard" className="offers-back">
          <ArrowLeft size={17} /> Dashboard
        </Link>
      </header>

      <main className="offers-content">

        <div className="offers-heading">
          <h1>Community Resource Offers</h1>

          <p>
            Discover what people in your community
            are willing to share.
          </p>

          <Link to="/offer-resources" className="offer-new-btn">
            + Offer a Resource
          </Link>
        </div>

        {loading && <p>Loading resource offers...</p>}

        {!loading && message && (
          <p className="offers-message">{message}</p>
        )}

        {!loading && !message && offers.length === 0 && (
          <div className="no-offers">
            <h2>No resource offers yet</h2>
            <p>Be the first to share something with your community!</p>
            <Link to="/offer-resources">Post an Offer</Link>
          </div>
        )}

        {!loading && !message && offers.length > 0 && (
          <div className="offers-grid">

            {offers.map((item) => (
              <article className="offer-card" key={item.id}>

                <div className="offer-card-top">
                  <span className="offer-category">
                    {item.category}
                  </span>

                  <span className="offer-status">
                    {item.status}
                  </span>
                </div>

                <h2>{item.title}</h2>

                <p className="offer-description">
                  {item.description}
                </p>

                <div className="offer-details">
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

export default CommunityOffers;
