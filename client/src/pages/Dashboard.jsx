import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user") || "{}"); }
    catch { return {}; }
  });
  const [productCount, setProductCount] = useState(0);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }

    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch(`${API}/products`, { headers }),
      fetch(`${API}/profile`, { headers }),
    ])
      .then(async ([productsResponse, profileResponse]) => {
        if (productsResponse.status === 401 || profileResponse.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
        if (productsResponse.ok) {
          const data = await productsResponse.json();
          setProductCount(Array.isArray(data) ? data.length : (data.products || []).length);
        }
        if (profileResponse.ok) {
          const data = await profileResponse.json();
          setProfileCompletion(data.completion || 0);
          if (data.user) {
            setUser(data.user);
            localStorage.setItem("user", JSON.stringify(data.user));
          }
        }
      })
      .catch((error) => console.error("Dashboard data error:", error))
      .finally(() => setLoading(false));
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const firstName = user.name?.trim().split(/\s+/)[0] || "there";
  const initial = user.name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="brand"><span className="brand-mark">M</span><span>MyProject</span></div>
        <div className="sidebar-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <NavLink to="/profile" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}>
            <span className="nav-icon">◉</span> My Profile
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}>
            <span className="nav-icon">▦</span> Products
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><span className="nav-icon">🛒</span> Cart</NavLink>
          <NavLink to="/orders" className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}><span className="nav-icon">▤</span> Orders</NavLink>
        </nav>
        <div className="sidebar-bottom">
          
          <button className="logout-link" onClick={logout}>↪ <span>Log out</span></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div><span className="eyebrow">WORKSPACE</span><h1>Overview</h1></div>
          <div className="topbar-user"><span className="avatar">{initial}</span><span><strong>{user.name || "User"}</strong><small>{user.email}</small></span></div>
        </header>

        <section className="welcome-panel">
          <div>
            <span className="welcome-kicker">YOUR PERSONAL WORKSPACE</span>
            <h2>Welcome back, {firstName}!<span aria-hidden="true"></span></h2>
            <p>Keep your profile up to date and manage your products from one place.</p>
          </div>
          <div className="welcome-decoration" aria-hidden="true">✦</div>
        </section>

        <section className="stats-grid" aria-label="Account summary">
          <article className="stat-panel">
            <div className="stat-top"><span className="stat-icon green">▦</span><span className="stat-label">YOUR CATALOG</span></div>
            <strong className="stat-value">{loading ? "—" : productCount}</strong>
            <span className="stat-description">Products in your collection</span>
          </article>
          <article className="stat-panel">
            <div className="stat-top"><span className="stat-icon blue">◉</span><span className="stat-label">PROFILE</span></div>
            <strong className="stat-value">{loading ? "—" : `${profileCompletion}%`}</strong>
            <span className="stat-description">Profile completion</span>
            <div className="mini-progress"><span style={{ width: `${profileCompletion}%` }} /></div>
          </article>
          <article className="stat-panel">
            <div className="stat-top"><span className="stat-icon amber">✓</span><span className="stat-label">ACCOUNT</span></div>
            <strong className="stat-value status-active">Active</strong>
            <span className="stat-description">You are securely signed in</span>
          </article>
        </section>

        <footer className="app-footer">© {new Date().getFullYear()} MyProject <span>Personal workspace</span></footer>
      </main>
    </div>
  );
}
