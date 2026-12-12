
import { useEffect, useState } from "react";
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
  ShieldCheck,
  BadgeCheck,
  FileText,
  MapPin,
  UsersRound,
  ClipboardCheck,
  LockKeyhole,
  ArrowRight,
  Plus,
  Upload
} from "lucide-react";

import api from "./api.js";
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
        <div className="sidebar-logo">
          <ShieldCheck size={30} />
          <h2>VoteSecure</h2>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            <LayoutDashboard /> Dashboard
          </NavLink>

          <NavLink
            to="/dashboard/candidates"
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            <Users /> Candidates
          </NavLink>

          <NavLink
            to="/dashboard/vote"
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            <Vote /> Cast Vote
          </NavLink>

          <NavLink
            to="/dashboard/results"
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            <ChartColumn /> Election Results
          </NavLink>

          <NavLink
            to="/dashboard/profile"
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            <UserRound /> My Profile
          </NavLink>
        </nav>

        <button className="logout-btn" onClick={logout}>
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
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );
  const firstName = user.name?.trim().split(/\s+/)[0] || "Voter";

  return (
    <div className="dashboard-home">
      <section className="dashboard-home-hero">
        <div className="dashboard-home-hero-copy">
          <span className="dashboard-home-eyebrow">YOUR VOTER PORTAL</span>
          <h1>Welcome back, {firstName}</h1>
          <p>
            Stay informed, explore candidate information, and get ready to
            participate when an official ballot is available.
          </p>
          <NavLink className="dashboard-home-primary-link" to="/dashboard/candidates">
            Explore candidates <ArrowRight size={17} />
          </NavLink>
        </div>
        <div className="dashboard-home-hero-art" aria-hidden="true">
          <div className="dashboard-home-hero-icon"><ShieldCheck size={48} /></div>
          <span className="dashboard-home-hero-check"><BadgeCheck size={22} /></span>
        </div>
      </section>

      <section className="dashboard-home-overview" aria-label="Election overview">
        <div className="dashboard-home-overview-item">
          <div className="dashboard-home-overview-icon"><Users size={20} /></div>
          <div>
            <span>Candidate directory</span>
            <strong>Awaiting publication</strong>
          </div>
        </div>
        <div className="dashboard-home-overview-divider" />
        <div className="dashboard-home-overview-item">
          <div className="dashboard-home-overview-icon"><Vote size={20} /></div>
          <div>
            <span>Voting access</span>
            <strong>No ballot available</strong>
          </div>
        </div>
        <div className="dashboard-home-overview-divider" />
        <div className="dashboard-home-overview-item">
          <div className="dashboard-home-overview-icon"><ChartColumn size={20} /></div>
          <div>
            <span>Election results</span>
            <strong>Awaiting publication</strong>
          </div>
        </div>
      </section>

      <section className="dashboard-home-quick-links" aria-labelledby="dashboard-quick-links-title">
        <div className="dashboard-home-section-heading">
          <div>
            <span className="dashboard-home-section-label">VOTER SERVICES</span>
            <h2 id="dashboard-quick-links-title">Your election resources</h2>
          </div>
          <p>Everything you need to stay prepared and informed.</p>
        </div>

        <div className="dashboard-home-cards">
          <article className="dashboard-home-card">
            <div className="dashboard-home-card-icon"><Users size={21} /></div>
            <h3>Meet the candidates</h3>
            <p>Review official candidate profiles and published priorities.</p>
            <NavLink to="/dashboard/candidates">
              Browse candidates <ArrowRight size={16} />
            </NavLink>
          </article>

          <article className="dashboard-home-card">
            <div className="dashboard-home-card-icon"><Vote size={21} /></div>
            <h3>Voting information</h3>
            <p>Find out when a ballot is available and what to expect.</p>
            <NavLink to="/dashboard/vote">
              View voting details <ArrowRight size={16} />
            </NavLink>
          </article>

          <article className="dashboard-home-card">
            <div className="dashboard-home-card-icon"><ChartColumn size={21} /></div>
            <h3>Election results</h3>
            <p>See election outcomes after official results are published.</p>
            <NavLink to="/dashboard/results">
              Check results <ArrowRight size={16} />
            </NavLink>
          </article>

          <article className="dashboard-home-card">
            <div className="dashboard-home-card-icon"><UserRound size={21} /></div>
            <h3>Your voter profile</h3>
            <p>Review the account details associated with your voter access.</p>
            <NavLink to="/dashboard/profile">
              View your profile <ArrowRight size={16} />
            </NavLink>
          </article>
        </div>
      </section>

      <section className="dashboard-home-reminder">
        <div className="dashboard-home-reminder-icon"><ShieldCheck size={20} /></div>
        <div>
          <h2>Make an informed choice</h2>
          <p>
            Check official candidate information before voting. Ballots and
            results will be shown here when they are published.
          </p>
        </div>
        <NavLink to="/dashboard/candidates" aria-label="Review candidate information">
          <ArrowRight size={19} />
        </NavLink>
      </section>
    </div>
  );
}

// CANDIDATES PAGE
function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    party: "",
    constituency: "",
    manifesto: ""
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [symbolFile, setSymbolFile] = useState(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";

  useEffect(() => {
    let active = true;

    const loadCandidates = async () => {
      try {
        const response = await api.get("/voting/candidates");
        if (active) {
          setCandidates(response.data);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
            "Unable to load candidate information."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCandidates();
    return () => {
      active = false;
    };
  }, []);

  const handleCandidateSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const candidateData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        candidateData.append(key, value);
      });
      candidateData.append("photo", photoFile);
      candidateData.append("symbol", symbolFile);

      const response = await api.post("/voting/candidates", candidateData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setCandidates((currentCandidates) => [
        ...currentCandidates,
        response.data.candidate
      ]);
      setFormData({
        name: "",
        party: "",
        constituency: "",
        manifesto: ""
      });
      setPhotoFile(null);
      setSymbolFile(null);
      setShowForm(false);
      setSuccess("Candidate added to the directory.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to add candidate. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="candidates-page">
      <section className="candidates-hero">
        <div className="candidates-hero-copy">
          <span className="candidates-eyebrow">YOUR ELECTION, YOUR CHOICE</span>
          <h1>Get to know your candidates</h1>
          <p>
            Explore official candidate profiles, understand their priorities,
            and make a more informed choice when the verified list is published.
          </p>
          <div className="candidates-trust-points">
            <span><BadgeCheck size={17} /> Official information</span>
            <span><FileText size={17} /> Manifestos and priorities</span>
            <span><MapPin size={17} /> Constituency details</span>
          </div>
        </div>
        <div className="candidates-hero-art" aria-hidden="true">
          <div className="candidates-hero-icon"><UsersRound size={52} /></div>
          <span className="candidates-art-dot candidates-art-dot-one" />
          <span className="candidates-art-dot candidates-art-dot-two" />
          <span className="candidates-art-line" />
        </div>
      </section>

      <section className="candidate-listing-panel" aria-labelledby="candidate-list-title">
        <div className="candidate-listing-heading">
          <div>
            <span className="candidate-section-label">CANDIDATE DIRECTORY</span>
            <h2 id="candidate-list-title">Official profiles</h2>
          </div>
          <div className="candidate-listing-actions">
            {isAdmin && (
              <button
                type="button"
                className="candidate-add-button"
                onClick={() => {
                  setShowForm((isOpen) => !isOpen);
                  setError("");
                  setSuccess("");
                }}
              >
                <Plus size={17} />
                {showForm ? "Close form" : "Add candidate"}
              </button>
            )}
            <span className={`candidate-status${candidates.length ? " is-published" : ""}`}>
              <span className="candidate-status-dot" />
              {candidates.length
                ? `${candidates.length} profile${candidates.length === 1 ? "" : "s"} available`
                : "No candidates listed"}
            </span>
          </div>
        </div>

        {error && <p className="candidate-form-message is-error" role="alert">{error}</p>}
        {success && <p className="candidate-form-message is-success" role="status">{success}</p>}
        {candidates.some((candidate) => candidate.isDemo) && (
          <p className="demo-data-warning" role="note">
            These sample profiles are for testing only and do not represent real candidates.
          </p>
        )}

        {isAdmin && showForm && (
          <form className="candidate-form" onSubmit={handleCandidateSubmit}>
            <div className="candidate-form-heading">
              <div>
                <span className="candidate-section-label">ADMINISTRATION</span>
                <h3>Add a candidate</h3>
              </div>
              <p>Candidate details will be visible to signed-in voters.</p>
            </div>

            <div className="candidate-form-grid">
              <label>
                Candidate name
                <input
                  type="text"
                  value={formData.name}
                  onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                  maxLength={120}
                  required
                />
              </label>
              <label>
                Party or affiliation
                <input
                  type="text"
                  value={formData.party}
                  onChange={(event) => setFormData({ ...formData, party: event.target.value })}
                  maxLength={120}
                  required
                />
              </label>
              <label>
                Constituency
                <input
                  type="text"
                  value={formData.constituency}
                  onChange={(event) => setFormData({ ...formData, constituency: event.target.value })}
                  maxLength={120}
                  required
                />
              </label>
              <label className="candidate-manifesto-field">
                Manifesto or priorities <span>(optional)</span>
                <textarea
                  value={formData.manifesto}
                  onChange={(event) => setFormData({ ...formData, manifesto: event.target.value })}
                  maxLength={2000}
                  rows={3}
                />
              </label>
              <label>
                Candidate photo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => setPhotoFile(event.target.files?.[0] || null)}
                  required
                />
                <span className="candidate-file-hint">JPG, PNG, or WebP; up to 3 MB</span>
              </label>
              <label>
                Election symbol image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => setSymbolFile(event.target.files?.[0] || null)}
                  required
                />
                <span className="candidate-file-hint">JPG, PNG, or WebP; up to 3 MB</span>
              </label>
            </div>

            <div className="candidate-form-footer">
              <p>Review all details before adding them to the directory.</p>
              <button type="submit" className="candidate-submit-button" disabled={submitting}>
                {submitting ? "Adding..." : "Save candidate"}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="candidate-loading" role="status">Loading candidate directory...</p>
        ) : candidates.length ? (
          <div className="candidate-profile-grid">
            {candidates.map((candidate) => (
              <article className="candidate-profile-card" key={candidate.id}>
                <div className="candidate-profile-media">
                  <img
                    className="candidate-profile-photo"
                    src={`${api.defaults.baseURL}${candidate.photoUrl}`}
                    alt={`${candidate.name}`}
                    loading="lazy"
                  />
                  <img
                    className="candidate-profile-symbol"
                    src={`${api.defaults.baseURL}${candidate.symbolUrl}`}
                    alt={`${candidate.party} symbol`}
                    loading="lazy"
                  />
                </div>
                <div className="candidate-profile-content">
                  {candidate.isDemo && (
                    <span className="demo-record-badge">DEMO ONLY</span>
                  )}
                  <span className="candidate-profile-party">{candidate.party}</span>
                  <h3>{candidate.name}</h3>
                  <p className="candidate-profile-constituency">
                    <MapPin size={15} /> {candidate.constituency}
                  </p>
                  {candidate.manifesto && (
                    <p className="candidate-profile-manifesto">{candidate.manifesto}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="candidate-empty-state">
            <div className="candidate-empty-icon"><UsersRound size={27} /></div>
            <h3>No candidates in the directory yet</h3>
            <p>
              Candidate profiles will appear here when an administrator adds
              them. Check back for verified names, affiliations, and campaign
              information.
            </p>
            {isAdmin && (
              <button
                type="button"
                className="candidate-add-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={17} /> Add the first candidate
              </button>
            )}
            <div className="candidate-verification-note">
              <ShieldCheck size={18} />
              <span>Only signed-in users can view candidate information.</span>
            </div>
          </div>
        )}
      </section>

      <section className="candidate-guide" aria-labelledby="candidate-guide-title">
        <div className="candidate-guide-intro">
          <span className="candidate-section-label">A CLEARER VIEW</span>
          <h2 id="candidate-guide-title">What you’ll find in a profile</h2>
          <p>
            Once available, each profile will bring essential candidate
            information together in one place.
          </p>
        </div>
        <div className="candidate-guide-grid">
          <article className="candidate-guide-card">
            <div className="candidate-guide-icon"><UsersRound size={20} /></div>
            <h3>Candidate details</h3>
            <p>Official name, photograph, and verified election details.</p>
          </article>
          <article className="candidate-guide-card">
            <div className="candidate-guide-icon"><BadgeCheck size={20} /></div>
            <h3>Affiliation</h3>
            <p>Party or independent status, as recorded in official listings.</p>
          </article>
          <article className="candidate-guide-card">
            <div className="candidate-guide-icon"><FileText size={20} /></div>
            <h3>Manifesto and priorities</h3>
            <p>Published campaign materials to help you review their stated plans.</p>
          </article>
        </div>
      </section>
    </div>
  );
}

// VOTING PAGE
function Voting() {
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshError, setRefreshError] = useState("");

  useEffect(() => {
    let active = true;

    const refreshTotals = async () => {
      try {
        const [candidateResponse, voteResponse] = await Promise.all([
          api.get("/voting/candidates"),
          api.get("/voting/my-vote")
        ]);
        if (active) {
          setCandidates(candidateResponse.data);
          setHasVoted(voteResponse.data.hasVoted);
          setRefreshError("");
        }
      } catch (requestError) {
        if (active) {
          setRefreshError(
            requestError.response?.data?.message ||
            "Live totals could not be refreshed."
          );
        }
      }
    };

    const loadBallot = async () => {
      try {
        const [candidateResponse, voteResponse] = await Promise.all([
          api.get("/voting/candidates"),
          api.get("/voting/my-vote")
        ]);
        if (active) {
          setCandidates(candidateResponse.data);
          setHasVoted(voteResponse.data.hasVoted);
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
            "Unable to load the ballot. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadBallot();
    const refreshInterval = window.setInterval(refreshTotals, 10000);
    return () => {
      active = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  const confirmVote = async () => {
    if (!selectedCandidate) {
      return;
    }

    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const response = await api.post("/voting/vote", {
        candidateId: selectedCandidate.id
      });
      setCandidates((currentCandidates) =>
        currentCandidates.map((candidate) =>
          candidate.id === selectedCandidate.id
            ? { ...candidate, votes: response.data.totalVotes }
            : candidate
        )
      );
      setHasVoted(true);
      setSelectedCandidate(null);
      setNotice("Your vote has been recorded.");
    } catch (requestError) {
      const message = requestError.response?.data?.message;
      if (requestError.response?.status === 400 && /already voted/i.test(message || "")) {
        setHasVoted(true);
        setSelectedCandidate(null);
      }
      setError(message || "Unable to submit your vote. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="voting-page">
      <section className="voting-hero">
        <div className="voting-hero-copy">
          <span className="voting-eyebrow">YOUR VOICE MATTERS</span>
          <h1>Make your vote count</h1>
          <p>
            When an election is open and you are eligible, your official ballot
            will be available here. Take your time, review your choices, and
            make your decision with confidence.
          </p>
          <div className="voting-trust-points">
            <span><BadgeCheck size={17} /> Clear ballot information</span>
            <span><LockKeyhole size={17} /> Protected voter access</span>
          </div>
        </div>
        <div className="voting-hero-art" aria-hidden="true">
          <div className="voting-hero-icon"><Vote size={48} /></div>
          <span className="voting-art-check"><BadgeCheck size={22} /></span>
        </div>
      </section>

      <section className="voting-ballot-panel" aria-labelledby="voting-ballot-title">
        <div className="voting-panel-heading">
          <div>
            <span className="voting-section-label">YOUR BALLOT</span>
            <h2 id="voting-ballot-title">Choose your candidate</h2>
          </div>
          <span className={`voting-status${hasVoted ? " is-complete" : candidates.length ? " is-available" : ""}`}>
            <span className="voting-status-dot" />
            {loading
              ? "Loading ballot"
              : hasVoted
                ? "Vote recorded"
                : candidates.length
                  ? "Ballot available"
                  : "No candidates available"}
          </span>
        </div>

        {error && <p className="voting-message is-error" role="alert">{error}</p>}
        {notice && <p className="voting-message is-success" role="status">{notice}</p>}
        {candidates.some((candidate) => candidate.isDemo) && (
          <p className="demo-data-warning" role="note">
            Demo ballot only. These sample candidates and any votes cast for them
            are for testing and are not real election information.
          </p>
        )}
        {refreshError && (
          <p className="voting-message is-error" role="status">
            {refreshError} The displayed totals may be out of date.
          </p>
        )}

        {loading ? (
          <p className="voting-loading" role="status">Loading candidates and ballot status...</p>
        ) : candidates.length ? (
          <>
            <div className="voting-candidate-grid">
              {candidates.map((candidate) => (
                <article className="voting-candidate-card" key={candidate.id}>
                  <div className="voting-candidate-photo-wrap">
                    <img
                      className="voting-candidate-photo"
                      src={`${api.defaults.baseURL}${candidate.photoUrl}`}
                      alt={`${candidate.name}`}
                    />
                    <div className="voting-candidate-symbol-wrap">
                      <img
                        src={`${api.defaults.baseURL}${candidate.symbolUrl}`}
                        alt={`${candidate.party} symbol`}
                      />
                    </div>
                  </div>
                  <div className="voting-candidate-info">
                    {candidate.isDemo && (
                      <span className="demo-record-badge">DEMO ONLY</span>
                    )}
                    <span className="voting-candidate-party">{candidate.party}</span>
                    <h3>{candidate.name}</h3>
                    <p className="voting-candidate-constituency">
                      <MapPin size={15} /> {candidate.constituency}
                    </p>
                    {candidate.manifesto && (
                      <p className="voting-candidate-manifesto">{candidate.manifesto}</p>
                    )}
                  </div>
                  <div className="voting-candidate-total">
                    <span><ChartColumn size={16} /> Total votes</span>
                    <strong>{candidate.votes ?? 0}</strong>
                  </div>
                  <button
                    type="button"
                    className="voting-select-button"
                    disabled={hasVoted || !candidate.isDemo}
                    aria-pressed={selectedCandidate?.id === candidate.id}
                    onClick={() => {
                      setSelectedCandidate(candidate);
                      setError("");
                    }}
                  >
                    {!candidate.isDemo
                      ? "Voting unavailable"
                      : hasVoted
                      ? "Vote recorded"
                      : selectedCandidate?.id === candidate.id
                        ? "Selected"
                        : "Select candidate"}
                  </button>
                </article>
              ))}
            </div>

            {selectedCandidate && !hasVoted && (
              <div
                className="voting-confirmation"
                role="group"
                aria-labelledby="vote-confirm-title"
              >
                <div>
                  <span className="voting-section-label">FINAL REVIEW</span>
                  <h3 id="vote-confirm-title">Confirm your selection</h3>
                  <p>
                    You selected <strong>{selectedCandidate.name}</strong>.
                    Your vote can only be submitted once.
                  </p>
                </div>
                <div className="voting-confirmation-actions">
                  <button
                    type="button"
                    className="voting-cancel-button"
                    onClick={() => setSelectedCandidate(null)}
                    disabled={submitting}
                  >
                    Change selection
                  </button>
                  <button
                    type="button"
                    className="voting-confirm-button"
                    onClick={confirmVote}
                    disabled={submitting}
                  >
                    {submitting ? "Submitting..." : "Confirm and cast vote"}
                  </button>
                </div>
              </div>
            )}

            {hasVoted && (
              <div className="voting-recorded-note" role="status">
                <ShieldCheck size={19} />
                <p>A vote has already been recorded for your account. The totals above show current counts.</p>
              </div>
            )}
          </>
        ) : (
          <div className="voting-empty-state">
            <div className="voting-empty-icon"><ClipboardCheck size={28} /></div>
            <h3>There are no candidates to vote for yet</h3>
            <p>
              The ballot will be available after an administrator adds
              candidates to the directory.
            </p>
            <NavLink className="voting-candidates-link" to="/dashboard/candidates">
              Explore candidates <ArrowRight size={17} />
            </NavLink>
          </div>
        )}
      </section>

      <section className="voting-guide" aria-labelledby="voting-guide-title">
        <div className="voting-guide-intro">
          <span className="voting-section-label">VOTING WITH CONFIDENCE</span>
          <h2 id="voting-guide-title">Review before you confirm</h2>
          <p>Your selection is final once submitted, so take a moment to check it carefully.</p>
        </div>
        <div className="voting-guide-grid">
          <article className="voting-guide-card">
            <span className="voting-step-number">01</span>
            <h3>Review your ballot</h3>
            <p>Check the election details and read each option before making a selection.</p>
          </article>
          <article className="voting-guide-card">
            <span className="voting-step-number">02</span>
            <h3>Make your choice</h3>
            <p>Select your preferred option and carefully review your selection.</p>
          </article>
          <article className="voting-guide-card">
            <span className="voting-step-number">03</span>
            <h3>Confirm your vote</h3>
            <p>Confirm your choice to submit your vote. Each account can vote once.</p>
          </article>
        </div>
        <div className="voting-note">
          <ShieldCheck size={19} />
          <p>
            Current totals are visible to signed-in voters and update after
            each accepted vote. Totals refresh automatically every 10 seconds.
          </p>
        </div>
      </section>
    </div>
  );
}

// RESULTS PAGE
function Results() {
  const [publishedResults, setPublishedResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [resultFile, setResultFile] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";

  useEffect(() => {
    let active = true;

    api.get("/voting/published-results")
      .then((response) => {
        if (active) {
          setPublishedResults(response.data);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
            "Unable to load published election results."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleResultUpload = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !resultFile) {
      setError("Enter a title and choose a PDF, JPG, or PNG result file.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("resultFile", resultFile);

      const response = await api.post("/voting/published-results", formData);
      setPublishedResults((current) => [response.data.result, ...current]);
      setTitle("");
      setResultFile(null);
      setShowUpload(false);
      setSuccess("Election result published successfully.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        "Unable to publish the election result."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="results-page">
      <section className="results-hero">
        <div className="results-hero-copy">
          <span className="results-eyebrow">TRANSPARENT. VERIFIED. OFFICIAL.</span>
          <h1>Election results</h1>
          <p>
            Follow election outcomes with clear, verified information.
            Results will be shared here once they are officially published.
          </p>
          <div className="results-trust-points">
            <span><BadgeCheck size={17} /> Officially published updates</span>
            <span><ShieldCheck size={17} /> Clear and reliable reporting</span>
          </div>
        </div>
        <div className="results-hero-art" aria-hidden="true">
          <div className="results-hero-icon"><ChartColumn size={48} /></div>
          <span className="results-art-badge"><BadgeCheck size={22} /></span>
        </div>
      </section>

      <section className="results-panel" aria-labelledby="results-panel-title">
        <div className="results-panel-heading">
          <div>
            <span className="results-section-label">RESULTS CENTRE</span>
            <h2 id="results-panel-title">Published election results</h2>
          </div>
          <div className="results-panel-actions">
            {isAdmin && (
              <button
                type="button"
                className="results-upload-button"
                onClick={() => {
                  setShowUpload((open) => !open);
                  setError("");
                  setSuccess("");
                }}
              >
                <Upload size={17} />
                {showUpload ? "Close upload" : "Upload result"}
              </button>
            )}
            <span className={`results-status${publishedResults.length ? " is-published" : ""}`}>
              <span className="results-status-dot" />
              {loading
                ? "Loading"
                : publishedResults.length
                  ? "Results published"
                  : "Awaiting publication"}
            </span>
          </div>
        </div>

        {error && <p className="results-message is-error" role="alert">{error}</p>}
        {success && <p className="results-message is-success" role="status">{success}</p>}

        {isAdmin && showUpload && (
          <form className="results-upload-form" onSubmit={handleResultUpload}>
            <label>
              Result title
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                placeholder="e.g. Final election results"
                required
              />
            </label>
            <label>
              Result document
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={(event) => setResultFile(event.target.files?.[0] || null)}
                required
              />
              <span>PDF, JPG, or PNG; up to 10 MB</span>
            </label>
            <button type="submit" className="results-publish-button" disabled={submitting}>
              {submitting ? "Publishing..." : "Publish result"}
            </button>
          </form>
        )}

        {loading ? (
          <p className="results-loading" role="status">Loading published election results...</p>
        ) : publishedResults.length ? (
          <div className="published-results-grid">
            {publishedResults.map((result) => (
              <article className="published-result-card" key={result.id}>
                <div className="published-result-icon"><FileText size={23} /></div>
                <div className="published-result-content">
                  <span className="published-result-label">OFFICIAL RESULT</span>
                  <h3>{result.title}</h3>
                  <p>{result.fileName}</p>
                  <time dateTime={result.uploadedAt}>
                    Published {new Date(result.uploadedAt).toLocaleString()}
                  </time>
                </div>
                <a
                  className="published-result-link"
                  href={`${api.defaults.baseURL}${result.fileUrl}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View result <ArrowRight size={16} />
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="results-empty-state">
            <div className="results-empty-icon"><ChartColumn size={28} /></div>
            <h3>No official results have been published</h3>
            <p>
              Published election result documents will appear here for signed-in voters.
            </p>
            <NavLink className="results-vote-link" to="/dashboard/vote">
              View voting information <ArrowRight size={17} />
            </NavLink>
          </div>
        )}
      </section>

      <section className="results-guide" aria-labelledby="results-guide-title">
        <div className="results-guide-intro">
          <span className="results-section-label">WHAT TO EXPECT</span>
          <h2 id="results-guide-title">Results you can understand</h2>
          <p>
            Published results will be organized to make the outcome and its
            source easy to review.
          </p>
        </div>
        <div className="results-guide-grid">
          <article className="results-guide-card">
            <div className="results-guide-icon"><FileText size={20} /></div>
            <h3>Election details</h3>
            <p>Relevant election information alongside its published result.</p>
          </article>
          <article className="results-guide-card">
            <div className="results-guide-icon"><ChartColumn size={20} /></div>
            <h3>Outcome summary</h3>
            <p>A clear presentation of officially reported outcomes.</p>
          </article>
          <article className="results-guide-card">
            <div className="results-guide-icon"><BadgeCheck size={20} /></div>
            <h3>Verified updates</h3>
            <p>Information shown here will be based on official publication.</p>
          </article>
        </div>
      </section>
    </div>
  );
}

// PROFILE PAGE
function Profile() {
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );
  const displayName = user.name || "Name not provided";
  const avatarInitial = (user.name || user.email || "V")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="profile-page">
      <section className="profile-hero">
        <div className="profile-avatar" aria-hidden="true">{avatarInitial}</div>
        <div className="profile-hero-copy">
          <span className="profile-eyebrow">ACCOUNT OVERVIEW</span>
          <h1>{displayName}</h1>
          <p>Manage your voter account information and review your details.</p>
        </div>
        <span className="profile-account-badge">
          <BadgeCheck size={17} /> {user.role || "Voter"}
        </span>
      </section>

      <section className="profile-details-panel" aria-labelledby="profile-details-title">
        <div className="profile-panel-heading">
          <div>
            <span className="profile-section-label">PERSONAL INFORMATION</span>
            <h2 id="profile-details-title">Your account details</h2>
          </div>
          <div className="profile-readonly-badge">
            <LockKeyhole size={15} /> Private account
          </div>
        </div>

        <div className="profile-details-grid">
          <article className="profile-detail-card">
            <div className="profile-detail-icon"><UserRound size={19} /></div>
            <div>
              <span className="profile-detail-label">Full name</span>
              <p>{displayName}</p>
            </div>
          </article>
          <article className="profile-detail-card">
            <div className="profile-detail-icon"><FileText size={19} /></div>
            <div>
              <span className="profile-detail-label">Email address</span>
              <p className="profile-detail-value">{user.email || "Not available"}</p>
            </div>
          </article>
          <article className="profile-detail-card">
            <div className="profile-detail-icon"><ShieldCheck size={19} /></div>
            <div>
              <span className="profile-detail-label">Account role</span>
              <p>{user.role || "Voter"}</p>
            </div>
          </article>
        </div>
      </section>

      <div className="profile-security-note">
        <ShieldCheck size={20} />
        <div>
          <h3>Your account, your access</h3>
          <p>
            Your account details are shown here for reference. Sign out when
            you’re finished using VoteSecure on a shared device.
          </p>
        </div>
      </div>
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
