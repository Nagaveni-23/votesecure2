
import React from "react";
import { NavLink } from "react-router-dom";
import "./Dashboard.css";

function Dashboard({ user, onLogout }) {
  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: "▦" },
    { name: "Candidates", path: "/candidates", icon: "♙" },
    { name: "Cast Vote", path: "/vote", icon: "☑" },
    { name: "Election Results", path: "/results", icon: "▥" },
    { name: "My Profile", path: "/profile", icon: "♙" }
  ];

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-logo">
          <span className="logo-icon">✓</span>
          <h2>VoteSecure</h2>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <button className="logout-btn" onClick={onLogout}>
          <span>↪</span>
          Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">
          <div>
            <h2>Voter Portal</h2>
            <p>Welcome to your VoteSecure account</p>
          </div>

          <div className="user-info">
            <span className="user-icon">♙</span>
            <span>{user?.name || "Voter"}</span>
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="welcome-banner">
          <h1>Welcome to VoteSecure!</h1>
          <p>
            Your voter account is ready. Explore the voting
            portal and available election information.
          </p>
        </section>

        {/* DASHBOARD CARDS */}
        <section className="dashboard-cards">

          <div className="dashboard-card">
            <div className="card-icon">♙</div>
            <h3>Candidates</h3>
            <p>View available election candidates.</p>
            <NavLink to="/candidates" className="card-link">
              View Candidates →
            </NavLink>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">☑</div>
            <h3>Cast Your Vote</h3>
            <p>Go to the voting section.</p>
            <NavLink to="/vote" className="card-link">
              Vote Now →
            </NavLink>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">▥</div>
            <h3>Election Results</h3>
            <p>Check election results and updates.</p>
            <NavLink to="/results" className="card-link">
              View Results →
            </NavLink>
          </div>

          <div className="dashboard-card">
            <div className="card-icon">♙</div>
            <h3>My Profile</h3>
            <p>View and manage your voter profile.</p>
            <NavLink to="/profile" className="card-link">
              View Profile →
            </NavLink>
          </div>

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
