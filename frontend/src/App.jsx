
import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  Outlet,
  useNavigate
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Vote,
  ChartColumn,
  UserRound,
  LogOut,
  ShieldCheck
} from "lucide-react";

import "./App.css";
import "./Dashboard.css";

// LOGIN PAGE
function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      const token = data.token || data.data?.token;

      if (!token) {
        throw new Error(
          "Login succeeded but the backend did not return an authentication token."
        );
      }

      localStorage.setItem("token", token);

      if (data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      }

      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(err.message || "Unable to login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="login-card">
        <h1>Voter Login</h1>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="switch-text">
          New voter?{" "}
          <button onClick={() => navigate("/register")}>
            Register here
          </button>
        </p>
      </div>
    </div>
  );
}

// REGISTRATION PAGE
function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage(
        data.message || "Registration successful!"
      );

      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="login-card">
        <h1>Voter Registration</h1>

        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          {message && (
            <p className="success-message">{message}</p>
          )}

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="switch-text">
          Already registered?{" "}
          <button onClick={() => navigate("/")}>
            Login here
          </button>
        </p>
      </div>
    </div>
  );
}

// PROTECT PAGES FROM UNAUTHENTICATED ACCESS
function ProtectedRoute() {
  const token = localStorage.getItem("token");

  return token
    ? <Outlet />
    : <Navigate to="/" replace />;
}

// DASHBOARD LAYOUT
function DashboardLayout() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  return (
    <div className="dashboard-layout">

      <aside className="sidebar">
        <div className="dashboard-logo">
          <ShieldCheck size={30} />
          <h2>VoteSecure</h2>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" end>
            <LayoutDashboard /> Dashboard
          </NavLink>

          <NavLink to="/dashboard/candidates">
            <Users /> Candidates
          </NavLink>

          <NavLink to="/dashboard/vote">
            <Vote /> Cast Vote
          </NavLink>

          <NavLink to="/dashboard/results">
            <ChartColumn /> Election Results
          </NavLink>

          <NavLink to="/dashboard/profile">
            <UserRound /> My Profile
          </NavLink>
        </nav>

        <button className="logout-button" onClick={logout}>
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h2>Voter Portal</h2>
            <p>Welcome to your VoteSecure account</p>
          </div>

          <div className="user-info">
            <UserRound size={22} />
            <span>{user.name || user.email || "Voter"}</span>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}

// DASHBOARD HOME
function DashboardHome() {
  return (
    <div className="dashboard-content">
      <div className="welcome-banner">
        <h1>Welcome to VoteSecure!</h1>
        <p>
          Your voter account is ready. Explore the voting
          portal and available election information.
        </p>
      </div>

      <div className="dashboard-cards">
        <div className="dashboard-card">
          <Users />
          <h3>Candidates</h3>
          <p>View available election candidates.</p>
          <NavLink to="/dashboard/candidates">
            View Candidates →
          </NavLink>
        </div>

        <div className="dashboard-card">
          <Vote />
          <h3>Cast Your Vote</h3>
          <p>Go to the voting section.</p>
          <NavLink to="/dashboard/vote">
            Vote Now →
          </NavLink>
        </div>

        <div className="dashboard-card">
          <ChartColumn />
          <h3>Election Results</h3>
          <p>Check officially published results.</p>
          <NavLink to="/dashboard/results">
            View Results →
          </NavLink>
        </div>

        <div className="dashboard-card">
          <UserRound />
          <h3>My Profile</h3>
          <p>View your account information.</p>
          <NavLink to="/dashboard/profile">
            View Profile →
          </NavLink>
        </div>
      </div>
    </div>
  );
}

// CANDIDATES PAGE
function Candidates() {
  return (
    <div className="content-card">
      <h1>Election Candidates</h1>
      <p>
        Candidate names, photographs, party details and
        manifestos will appear here.
      </p>
      <p className="coming-soon">
        Candidate information will be loaded from the backend.
      </p>
    </div>
  );
}

// VOTING PAGE
function Voting() {
  return (
    <div className="content-card">
      <h1>Cast Your Vote</h1>
      <p>
        Available elections and eligible candidates will
        appear here.
      </p>
      <p className="coming-soon">
        Voting functionality needs to be connected to the
        election and ballot backend.
      </p>
    </div>
  );
}

// RESULTS PAGE
function Results() {
  return (
    <div className="content-card">
      <h1>Election Results</h1>
      <p>
        Officially published election results will appear here.
      </p>
    </div>
  );
}

// PROFILE PAGE
function Profile() {
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  return (
    <div className="content-card">
      <h1>My Profile</h1>
      <p><strong>Name:</strong> {user.name || "Not available"}</p>
      <p><strong>Email:</strong> {user.email || "Not available"}</p>
      <p><strong>Role:</strong> {user.role || "Voter"}</p>
    </div>
  );
}

// MAIN APPLICATION
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="candidates" element={<Candidates />} />
            <Route path="vote" element={<Voting />} />
            <Route path="results" element={<Results />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
