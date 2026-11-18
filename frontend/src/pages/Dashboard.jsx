
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HandHeart,
  LogOut,
  UserRound,
  Mail,
  MapPin,
  BookOpen,
  Gift,
  HeartHandshake,
  ArrowRight,
  Users,
  MessageCircle,
  Bot
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestCount, setRequestCount] = useState(0);
  const [offerCount, setOfferCount] = useState(0);

  useEffect(() => {
    async function getDashboardData() {
      try {
        const response = await fetch("/api/me", {
          credentials: "include"
        });

        if (!response.ok) {
          navigate("/login");
          return;
        }

        const data = await response.json();
        setUser(data.user);

        const [requestsResponse, offersResponse] =
          await Promise.all([
            fetch("/api/help-requests"),
            fetch("/api/resource-offers")
          ]);

        if (requestsResponse.ok && offersResponse.ok) {
          const requestsData = await requestsResponse.json();
          const offersData = await offersResponse.json();

          setRequestCount(requestsData.requests?.length || 0);
          setOfferCount(offersData.offers?.length || 0);
        }

      } catch (error) {
        console.error("Dashboard error:", error);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    }

    getDashboardData();
  }, [navigate]);

  async function handleLogout() {
    try {
      await fetch("/api/logout", {
        method: "POST",
        credentials: "include"
      });

      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  if (loading) {
    return <div style={styles.loading}>Loading your dashboard...</div>;
  }

  if (!user) return null;

  return (
    <div style={styles.page}>

      {/* NAVBAR */}
      <nav style={styles.navbar}>
        <Link to="/" style={styles.logo}>
          <HandHeart size={30} />
          NeedNear
        </Link>

        <button onClick={handleLogout} style={styles.logout}>
          <LogOut size={17} />
          Logout
        </button>
      </nav>

      <main style={styles.container}>

        {/* WELCOME SECTION */}
        <section style={styles.welcome}>
          <div>
            <span style={styles.tag}>YOUR COMMUNITY DASHBOARD</span>

            <h1 style={styles.heading}>
              Welcome back, {user.name}!
            </h1>

            <p style={styles.subtitle}>
              Every small act of kindness makes a big difference.
              Let's make your neighbourhood stronger.
            </p>
          </div>

          <div style={styles.welcomeIcon}>
            <HeartHandshake size={65} />
          </div>
        </section>

        {/* STATISTICS */}
        <section style={styles.stats}>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <Users size={25} />
            </div>
            <h2>{requestCount + offerCount}</h2>
            <p>Community Posts</p>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <BookOpen size={25} />
            </div>
            <h2>{requestCount}</h2>
            <p>Help Requests</p>
          </div>

          <div style={styles.statCard}>
            <div style={styles.statIcon}>
              <Gift size={25} />
            </div>
            <h2>{offerCount}</h2>
            <p>Resource Offers</p>
          </div>

        </section>

        {/* QUICK ACTIONS */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>What would you like to do?</h2>

          <p style={styles.sectionSubtitle}>
            Choose how you want to participate in your community.
          </p>

          <div style={styles.actionGrid}>

            <Link to="/request-help" style={styles.actionCard}>
              <div style={styles.actionIcon}>
                <HandHeart size={30} />
              </div>
              <h3>Request Help</h3>
              <p>Need something? Ask your neighbours for support.</p>
              <span style={styles.actionLink}>
                Get Help <ArrowRight size={16} />
              </span>
            </Link>

            <Link to="/offer-resources" style={styles.actionCard}>
              <div style={styles.actionIcon}>
                <Gift size={30} />
              </div>
              <h3>Offer Resources</h3>
              <p>Share useful items and resources with others.</p>
              <span style={styles.actionLink}>
                Share Resources <ArrowRight size={16} />
              </span>
            </Link>

            <Link to="/community-requests" style={styles.actionCard}>
              <div style={styles.actionIcon}>
                <Users size={30} />
              </div>
              <h3>Community Requests</h3>
              <p>Discover people who need help in your community.</p>
              <span style={styles.actionLink}>
                Explore Requests <ArrowRight size={16} />
              </span>
            </Link>

            <Link to="/community-offers" style={styles.actionCard}>
              <div style={styles.actionIcon}>
                <HeartHandshake size={30} />
              </div>
              <h3>Community Offers</h3>
              <p>Find resources shared by your neighbours.</p>
              <span style={styles.actionLink}>
                Explore Offers <ArrowRight size={16} />
              </span>
              </Link>
              <Link to="/messages" style={styles.actionCard}>
              <div style={styles.actionIcon}>
              <MessageCircle size={30} />
              </div>
              <h3>My Messages</h3>
              <p>View your conversations and connect with neighbours.</p>
              <span style={styles.actionLink}>
              Open Messages <ArrowRight size={16} />
              </span>
              </Link>
              <Link to="/edit-profile" style={styles.actionCard}>
              <div style={styles.actionIcon}>
              <UserRound size={30} />
              </div>
              <h3>Edit Profile</h3>
              <p>Update your name and neighbourhood information.</p>
              <span style={styles.actionLink}>
              Update Profile <ArrowRight size={16} />
              </span>
              </Link>
              <Link to="/ai-chat" style={styles.actionCard}>
              <div style={styles.actionIcon}>
              <Bot size={30} />
              </div>

              <h3>NeedNear AI Assistant</h3>

              <p>
              Get intelligent assistance with community needs and resources.
              </p>

              <span style={styles.actionLink}>
              Chat with AI <ArrowRight size={16} />
              </span>
              </Link>
          </div>
        </section>

        {/* PROFILE */}
        <section style={styles.profileSection}>
          <div style={styles.profileHeading}>
            <UserRound size={25} />
            <h2>Your Profile</h2>
          </div>

          <div style={styles.profileGrid}>
            <div style={styles.profileItem}>
              <Mail color="#078b75" size={22} />
              <div>
                <small>Email Address</small>
                <p>{user.email}</p>
              </div>
            </div>

            <div style={styles.profileItem}>
              <MapPin color="#078b75" size={22} />
              <div>
                <small>Locality</small>
                <p>{user.locality || "Not provided"}</p>
              </div>
            </div>

            <div style={styles.profileItem}>
              <MapPin color="#078b75" size={22} />
              <div>
                <small>PIN Code</small>
                <p>{user.pincode || "Not provided"}</p>
              </div>
            </div>
          </div>
        </section>

        {/* FOOTER MESSAGE */}
        <section style={styles.bottomMessage}>
          <MessageCircle size={27} />
          <div>
            <h3>Stronger Together!</h3>
            <p>
              Connect with neighbours, share resources and
              spread kindness through NeedNear.
            </p>
          </div>
        </section>

      </main>

      <footer style={styles.footer}>
        © 2026 NeedNear. Connecting neighbours. Building stronger communities.
      </footer>

    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f8f6",
    fontFamily: "Arial, sans-serif",
    color: "#183b34"
  },

  loading: {
    padding: "50px",
    textAlign: "center"
  },

  navbar: {
    background: "white",
    padding: "18px 6%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 12px rgba(0,0,0,0.05)"
  },

  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#078b75",
    fontSize: "25px",
    fontWeight: "bold",
    textDecoration: "none"
  },

  logout: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#078b75",
    color: "white",
    border: "none",
    padding: "11px 19px",
    borderRadius: "9px",
    cursor: "pointer"
  },

  container: {
    maxWidth: "1150px",
    margin: "auto",
    padding: "35px 20px"
  },

  welcome: {
    background: "linear-gradient(120deg, #087f6a, #25a88b)",
    color: "white",
    padding: "40px",
    borderRadius: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px"
  },

  tag: {
    fontSize: "12px",
    letterSpacing: "2px",
    opacity: 0.85
  },

  heading: {
    fontSize: "clamp(25px, 4vw, 36px)",
    margin: "15px 0"
  },

  subtitle: {
    lineHeight: 1.7,
    maxWidth: "580px"
  },

  welcomeIcon: {
    background: "rgba(255,255,255,0.15)",
    padding: "22px",
    borderRadius: "50%"
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "20px",
    margin: "30px 0"
  },

  statCard: {
    background: "white",
    padding: "23px",
    borderRadius: "15px",
    textAlign: "center",
    boxShadow: "0 3px 12px rgba(0,0,0,0.04)"
  },

  statIcon: {
    color: "#078b75"
  },

  section: {
    marginTop: "45px"
  },

  sectionTitle: {
    fontSize: "25px",
    marginBottom: "8px"
  },

  sectionSubtitle: {
    color: "#71827c",
    marginBottom: "25px"
  },

  actionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "20px"
  },

  actionCard: {
    background: "white",
    padding: "25px",
    borderRadius: "15px",
    textDecoration: "none",
    color: "#183b34",
    boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
    border: "1px solid #e5efeb"
  },

  actionIcon: {
    color: "#078b75",
    marginBottom: "15px"
  },

  actionLink: {
    color: "#078b75",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "20px"
  },

  profileSection: {
    background: "white",
    marginTop: "40px",
    padding: "28px",
    borderRadius: "16px"
  },

  profileHeading: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    color: "#078b75",
    marginBottom: "25px"
  },

  profileGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "25px"
  },

  profileItem: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    overflowWrap: "anywhere"
  },

  bottomMessage: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    background: "#e0f4ec",
    color: "#087f6a",
    padding: "25px",
    borderRadius: "15px",
    marginTop: "30px"
  },

  footer: {
    textAlign: "center",
    padding: "25px 15px",
    color: "#71827c",
    fontSize: "13px"
  }
};

export default Dashboard;
