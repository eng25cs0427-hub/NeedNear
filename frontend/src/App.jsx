
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  MapPin,
  Search,
  Heart,
  HandHeart,
  BookOpen,
  Wrench,
  Utensils,
  Shirt,
  ArrowRight,
  Users
} from "lucide-react";

import "./App.css";
const API_BASE = "https://moksha21112.pythonanywhere.com";

const categories = [
  { name: "Books & Education", query: "Education", icon: BookOpen },
  { name: "Food & Groceries", query: "Food", icon: Utensils },
  { name: "Tools & Equipment", query: "Tools", icon: Wrench },
  { name: "Clothing", query: "Clothing", icon: Shirt }
];

function App() {
  const [search, setSearch] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [showNearby, setShowNearby] = useState(false);

  // Fetch logged-in user's profile
useEffect(() => {
  async function fetchCurrentUser() {
    try {
      const response = await fetch(`${API_BASE}/api/me`, {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
          setCurrentUser(data.user);
      }
    } catch (error) {
      console.error("Profile loading error:", error);
    }
  }

  fetchCurrentUser();
}, []);
  // Fetch real requests and offers from Flask
  useEffect(() => {
    async function fetchPosts() {
      try {
        const [requestsResponse, offersResponse] = await Promise.all([
          fetch(`${API_BASE}/api/help-requests`),
          fetch(`${API_BASE}/api/resource-offers`)
        ]);

        if (!requestsResponse.ok || !offersResponse.ok) {
          throw new Error("Unable to load community posts.");
        }

        const requestsData = await requestsResponse.json();
        const offersData = await offersResponse.json();

        const requests = (requestsData.requests || []).map(item => ({
          userId: item.user_id,
          id: `request-${item.id}`,
          type: "REQUEST",
          title: item.title,
          description: item.description,
          location: item.locality || "Locality not provided",
          category: item.category
        }));

        const offers = (offersData.offers || []).map(item => ({
          userId: item.user_id,
          id: `offer-${item.id}`,
          type: "OFFER",
          title: item.title,
          description: item.description,
          location: item.locality || "Locality not provided",
          category: item.category
        }));

        setPosts([...requests, ...offers]);

      } catch (error) {
        console.error("Homepage loading error:", error);
        setError("Unable to load community posts. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  // Match posts with the logged-in user's locality
const nearbyPosts = posts.filter(post =>
  currentUser?.locality &&
  post.location !== "Locality not provided" &&
  post.location.trim().toLowerCase() ===
    currentUser.locality.trim().toLowerCase()
);

// Choose all posts or nearby posts
const postsToDisplay = showNearby ? nearbyPosts : posts;

// Apply search to selected posts
const filteredPosts = postsToDisplay.filter(post =>
  `${post.title} ${post.description} ${post.category} ${post.location}`
    .toLowerCase()
    .includes(search.trim().toLowerCase())
);

  function handleSearch() {
    document.getElementById("explore")?.scrollIntoView({
      behavior: "smooth"
    });
  }

  function handleCategorySearch(query) {
    setSearch(query);
    document.getElementById("explore")?.scrollIntoView({
      behavior: "smooth"
    });
  }

  return (
    <div className="app">

      {/* NAVIGATION */}
      <nav className="navbar">
        <Link className="logo" to="/">
          <span className="logo-icon">
            <HandHeart />
          </span>
          NeedNear
        </Link>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#explore">Explore</a>
          <a href="#categories">Categories</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="login-btn">Login</Link>
          <Link to="/register" className="signup-btn">Sign Up</Link>
        </div>
      </nav>

      <main>

        {/* HERO SECTION */}
        <section className="hero" id="home">

          <div className="hero-content">

            <span className="tagline">
              <Heart size={15} />
              Together, we make communities stronger
            </span>

            <h1>
              Help is closer
              <br />
              than you <span>think.</span>
            </h1>

            <p>
              Find help, share resources and connect with
              kind people in your neighbourhood.
            </p>

            {/* SEARCH BAR */}
            <div className="search-box">
              <MapPin color="#159B83" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                placeholder="Search books, food, tools..."
              />

              <button onClick={handleSearch}>
                <Search size={18} />
                Search
              </button>
            </div>

            <div className="hero-buttons">
              <Link to="/request-help" className="primary-btn">
                Request Help
              </Link>

              <Link to="/offer-resources" className="secondary-btn">
                Offer Resources
              </Link>
            </div>

          </div>

          <div className="hero-visual">
            <div className="community-card">

              <div className="community-icon">
                <Users size={40} />
              </div>

              <h3>Stronger Together</h3>

              <p>
                Small acts of kindness create a big difference.
              </p>

              <div className="people">
                <span>H</span>
                <span>A</span>
                <span>R</span>
                <span>+</span>
              </div>

              <small>
                One neighbourhood. Many helping hands.
              </small>

            </div>
          </div>

        </section>

        {/* STATISTICS */}
        <section className="stats">
          <div>
            <strong>{posts.length}</strong>
            <span>Community Posts</span>
          </div>

          <div>
            <strong>
              {posts.filter(post => post.type === "REQUEST").length}
            </strong>
            <span>Help Requests</span>
          </div>

          <div>
            <strong>
              {posts.filter(post => post.type === "OFFER").length}
            </strong>
            <span>Resource Offers</span>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="categories section" id="categories">

          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE</span>

              <h2>What do you need today?</h2>

              <p>
                Discover resources and support around you.
              </p>
            </div>
          </div>

          <div className="category-grid">

            {categories.map(({ name, query, icon: Icon }) => (
              <button
                className="category-card"
                key={name}
                onClick={() => handleCategorySearch(query)}
                type="button"
              >
                <Icon size={28} />
                <h3>{name}</h3>
                <ArrowRight size={17} />
              </button>
            ))}

          </div>

        </section>

        {/* COMMUNITY POSTS */}
        <section className="explore section" id="explore">

          <span className="eyebrow">COMMUNITY BOARD</span>

          <h2>Nearby requests & offers</h2>

          <p>
  See how neighbours are helping one another.
</p>

{/* NEARBY FILTER BUTTONS */}
<div style={{
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  margin: "25px 0"
}}>
  <button
    onClick={() => setShowNearby(false)}
    style={{
      padding: "12px 22px",
      borderRadius: "25px",
      border: "1px solid #159B83",
      background: !showNearby ? "#159B83" : "white",
      color: !showNearby ? "white" : "#159B83",
      fontWeight: "600",
      cursor: "pointer"
    }}
  >
    All Community Posts
  </button>

  <button
    onClick={() => setShowNearby(true)}
    style={{
      padding: "12px 22px",
      borderRadius: "25px",
      border: "1px solid #159B83",
      background: showNearby ? "#159B83" : "white",
      color: showNearby ? "white" : "#159B83",
      fontWeight: "600",
      cursor: "pointer"
    }}
  >
    <MapPin size={15} style={{ verticalAlign: "middle" }} /> Nearby Me
  </button>
</div>

{showNearby && !currentUser?.locality && (
  <p>
    Please log in and add your locality in Edit Profile to see nearby posts.
  </p>
)}

<div className="post-grid">

            {loading && <p>Loading community posts...</p>}

            {!loading && error && <p>{error}</p>}

            {!loading && !error && filteredPosts.map(post => (
              <article className="post-card" key={post.id}>

                <span className={post.type === "REQUEST" ? "request" : "offer"}>
                  {post.type}
                </span>

                <h3>{post.title}</h3>

                <p>{post.description}</p>

                <div className="post-location">
                  <MapPin size={15} />
                  {post.location}
                </div>

                <small>{post.category}</small>

                <Link
                  to={
                    post.type === "REQUEST"
                      ? "/community-requests"
                      : "/community-offers"
                  }
                  className="view-btn"
                >
                  View details
                  <ArrowRight size={16} />
                </Link>
                <Link
                to={`/chat/${post.userId}`}
                className="view-btn"
                >
                Contact
                <ArrowRight size={16} />
                </Link>
              </article>
            ))}

            {!loading && !error && filteredPosts.length === 0 && (
              <p>
                No matching posts found. Try another search.
              </p>
            )}

          </div>

        </section>

        {/* JOIN SECTION */}
        <section className="join-section" id="about">

          <h2>A little help goes a long way.</h2>

          <p>
            Join your neighbourhood and make a difference.
          </p>

          <Link to="/register" className="signup-btn">
            Join NeedNear
            <ArrowRight size={17} />
          </Link>

        </section>

      </main>

      {/* FOOTER */}
      <footer>

        <Link className="logo" to="/">
          <HandHeart />
          NeedNear
        </Link>

        <p>
          Connecting neighbours. Building stronger communities.
        </p>

        <small>
          © 2026 NeedNear. All rights reserved.
        </small>

      </footer>

    </div>
  );
}

export default App;
