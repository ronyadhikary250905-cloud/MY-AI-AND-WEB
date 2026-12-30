

import { useState } from "react";

import {
  loginUser,
  registerUser
} from "../services/api";

function Auth({
  onAuthSuccess,
  initialMode = "login",
  onBack
}) {
  const [isLogin, setIsLogin] = useState(
    initialMode === "login"
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      let data;

      if (isLogin) {
        data = await loginUser(email, password);
      } else {
        data = await registerUser(name, email, password);
      }

      onAuthSuccess(data.user);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsLogin((previous) => !previous);
    setError("");
    setName("");
    setEmail("");
    setPassword("");
  }

  return (
    <div className="auth-container">

      <button
        type="button"
        className="auth-back-home"
        onClick={onBack}
      >
        ← Back to Home
      </button>

      <div className="auth-card">

        <h1 className="auth-logo">
          Sigma Prime AI<span>.</span>
        </h1>

        <h2>
          {isLogin ? "Welcome Back" : "Create Account"}
        </h2>

        <p className="auth-subtitle">
          {isLogin
            ? "Login to continue your conversations."
            : "Create an account to get started."}
        </p>

        <form onSubmit={handleSubmit}>

          {!isLogin && (
            <div className="auth-field">
              <label>Name</label>

              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>

          {error && (
            <p className="auth-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Login"
                : "Create Account"}
          </button>

        </form>

        <p className="auth-switch">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={switchMode}
          >
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </p>

      </div>
    </div>
  );
}

export default Auth;
