import { useEffect, useState } from "react";
import api from "./services/api";

const emptyForm = { name: "", age: "", email: "", password: "" };

function getErrorMessage(error) {
  if (error.response && error.response.data.message) {
    return error.response.data.message;
  }
  if (error.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }
  if (error.message === "Network Error") {
    return "Cannot reach the API. Start the backend and try again.";
  }
  return error.message || "Something went wrong.";
}

function App() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(emptyForm);
  const [feedback, setFeedback] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    api
      .get("/me")
      .then(({ data }) => {
        if (active) setUser(data);
      })
      .catch((error) => {
        if (active && error.response?.status !== 401) {
          setFeedback({ type: "error", text: getErrorMessage(error) });
        }
      })
      .finally(() => {
        if (active) setIsCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setFeedback(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      if (mode === "register") {
        await api.post("/register", {
          name: form.name.trim(),
          age: Number(form.age),
          email: form.email.trim(),
          password: form.password,
          role: "user",
        });
        setMode("login");
        setForm((current) => ({ ...current, password: "" }));
        setFeedback({
          type: "success",
          text: "Account created. Sign in with your new credentials.",
        });
      } else {
        const { data } = await api.post("/login", {
          email: form.email.trim(),
          password: form.password,
        });
        setUser(data.user);
        setForm(emptyForm);
      }
    } catch (error) {
      setFeedback({ type: "error", text: getErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogout() {
    setIsSubmitting(true);
    setFeedback(null);

    try {
      await api.post("/logout");
      setUser(null);
      setMode("login");
      setForm(emptyForm);
      setFeedback({ type: "success", text: "You have been signed out." });
    } catch (error) {
      setFeedback({ type: "error", text: getErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isCheckingSession) {
    return (
      <main className="app-page">
        <div className="loading-card" role="status">Checking your session…</div>
      </main>
    );
  }

  if (user) {
    return (
      <main className="dashboard-page">
        <header className="topbar">
          <a className="brand" href="/" aria-label="Member portal home">
            <span className="brand-mark">U</span>
            <span>Member portal</span>
          </a>
          <button
            className="button button-outline"
            type="button"
            onClick={handleLogout}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing out…" : "Sign out"}
          </button>
        </header>

        <section className="dashboard-content">
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>Welcome, {user.name}</h1>
          <p className="page-description">You are signed in. Here are your account details.</p>

          {feedback && (
            <div className={`feedback feedback-${feedback.type}`} role="status">
              {feedback.text}
            </div>
          )}

          <section className="details-card" aria-labelledby="account-details-title">
            <div className="profile-summary">
              <div className="profile-initial" aria-hidden="true">
                {user.name?.trim().charAt(0).toUpperCase() || "U"}
              </div>
              <div>
                <h2 id="account-details-title">{user.name}</h2>
                <p>{user.email}</p>
              </div>
              <span className="role-badge">{user.role}</span>
            </div>

            <dl className="details-grid">
              <div className="detail-item">
                <dt>Full name</dt>
                <dd>{user.name}</dd>
              </div>
              <div className="detail-item">
                <dt>Email address</dt>
                <dd>{user.email}</dd>
              </div>
              <div className="detail-item">
                <dt>Age</dt>
                <dd>{user.age}</dd>
              </div>
              <div className="detail-item">
                <dt>Role</dt>
                <dd>{user.role}</dd>
              </div>
              <div className="detail-item detail-item-wide">
                <dt>Account ID</dt>
                <dd>{user.id}</dd>
              </div>
            </dl>
          </section>

          <p className="security-note">
            Your account page is protected by your signed-in session and role.
          </p>
        </section>
      </main>
    );
  }

  const isRegistering = mode === "register";
  let submitButtonText = "Sign in";
  if (isRegistering) submitButtonText = "Create account";
  if (isSubmitting && isRegistering) submitButtonText = "Creating account…";
  if (isSubmitting && !isRegistering) submitButtonText = "Signing in…";

  return (
    <main className="app-page">
      <section className="auth-card">
        <header className="auth-header">
          <div className="brand-mark brand-mark-large" aria-hidden="true">U</div>
          <p className="eyebrow">SECURE MEMBER PORTAL</p>
          <h1>{isRegistering ? "Create your account" : "Welcome back"}</h1>
          <p className="page-description">
            {isRegistering
              ? "Register to create your secure account."
              : "Sign in to view your account dashboard."}
          </p>
        </header>

        {feedback && (
          <div className={`feedback feedback-${feedback.type}`} role={feedback.type === "error" ? "alert" : "status"}>
            {feedback.text}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegistering && (
            <>
              <label className="form-field">
                <span>Full name</span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  placeholder="Your name"
                  required
                />
              </label>

              <label className="form-field">
                <span>Age</span>
                <input
                  name="age"
                  type="number"
                  min="1"
                  step="1"
                  value={form.age}
                  onChange={handleChange}
                  placeholder="Your age"
                  required
                />
              </label>
            </>
          )}

          <label className="form-field">
            <span>Email address</span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              autoComplete={isRegistering ? "new-password" : "current-password"}
              minLength={isRegistering ? 8 : undefined}
              placeholder={isRegistering ? "At least 8 characters" : "Enter your password"}
              required
            />
          </label>

          {isRegistering && (
            <p className="role-note">New accounts are registered with the user role.</p>
          )}

          <button className="button button-primary" type="submit" disabled={isSubmitting}>
            {submitButtonText}
          </button>
        </form>

        <p className="mode-switch">
          {isRegistering ? "Already have an account?" : "New here?"}
          <button
            type="button"
            onClick={() => switchMode(isRegistering ? "login" : "register")}
          >
            {isRegistering ? "Sign in" : "Create an account"}
          </button>
        </p>
      </section>
    </main>
  );
}

export default App;
