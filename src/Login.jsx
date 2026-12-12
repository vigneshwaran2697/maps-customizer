import { useState } from "react";
import App from "../App.jsx";
import { verifyCredentials } from "./auth.js";

export default function Login() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const account = await verifyCredentials(email, password);
      setPassword("");
      if (account) {
        setUser(account);
      } else {
        setError("Invalid email or password.");
      }
    } catch (err) {
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <App
        onSignOut={() => {
          setUser(null);
          setEmail("");
          setPassword("");
          setError("");
        }}
      />
    );
  }

  return (
    <main className="login">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-badge">Map Theme Designer</div>
        <h1 id="login-title">Welcome back</h1>
        <p>Sign in with your approved account to customize your map.</p>
        <form onSubmit={submit} aria-busy={busy}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            disabled={busy}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            disabled={busy}
            aria-describedby={error ? "login-error" : undefined}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error && <p id="login-error" className="err" role="alert">{error}</p>}
          <button className="pri" type="submit" disabled={busy}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="login-note">
          Testing access only. This static-site login does not protect private
          data. Refreshing the page signs you out.
        </p>
      </section>
    </main>
  );
}
