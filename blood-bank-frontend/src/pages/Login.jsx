import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { apiRequest, getToken, saveToken } from '../services/api.js'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (getToken()) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: { username, password },
        auth: false,
      })
      saveToken(result.accessToken)
      const destination = location.state?.from?.pathname || '/dashboard'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <Link className="brand brand-light" to="/login">
          <span className="brand-mark">+</span>
          <span>
            Blood<span className="brand-accent">Care</span>
          </span>
        </Link>
        <div className="login-story-content">
          <span className="story-kicker">A little care goes a long way</span>
          <h1>Make every donation count.</h1>
          <p>
            One clear view of your donors, blood supply, and requests — so your
            team can focus on getting help where it’s needed.
          </p>
          <div className="story-stat">
            <span className="story-stat-mark">✦</span>
            <span>Small acts. Life-changing impact.</span>
          </div>
        </div>
        <div className="story-bottom">Blood bank management, made human.</div>
      </section>

      <section className="login-panel">
        <div className="login-form-wrap">
          <div className="mobile-brand">
            <span className="brand-mark">+</span>
            <span>
              Blood<span className="brand-accent">Care</span>
            </span>
          </div>
          <span className="eyebrow">ADMIN ACCESS</span>
          <h2>Welcome back</h2>
          <p className="muted-copy">Sign in to manage your blood bank.</p>

          <form className="form-stack login-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Username</span>
              <input
                autoComplete="username"
                autoFocus
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username"
                required
                value={username}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                autoComplete="current-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                type="password"
                value={password}
              />
            </label>
            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}
            <button className="button button-primary button-wide" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="login-divider">
            <span />
            <small>Need to submit a request?</small>
            <span />
          </div>
          <Link className="button button-secondary button-wide" to="/request/new">
            Submit a blood request
          </Link>
          <p className="login-footnote">
            Admin credentials are configured by your system administrator.
          </p>
        </div>
      </section>
    </main>
  )
}

export default Login
