import { API_BASE_URL } from '../api'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import PasswordInput from '../components/PasswordInput'
import { CheckIcon, GoogleIcon, MailIcon, UserIcon } from '../components/icons'
import '../styles/auth.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const GOOGLE_ERRORS = {
  google_failed: 'Google sign-in failed. Please try again.',
  google_unavailable: 'Google sign-in isn’t available right now.',
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p className="field-error" id={id + '-error'}>{error}</p>
      ) : hint ? (
        <p className="field-hint">{hint}</p>
      ) : null}
    </div>
  )
}

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login'
  const { login, register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [params] = useSearchParams()
  const [formError, setFormError] = useState(GOOGLE_ERRORS[params.get('error')] || '')
  const [busy, setBusy] = useState(false)

  function validate() {
    const found = {}
    if (!isLogin && !name.trim()) found.name = 'Enter your name'
    if (!email.trim()) found.email = 'Enter your email address'
    else if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Enter a valid email address'
    if (!password) found.password = isLogin ? 'Enter your password' : 'Create a password'
    else if (!isLogin && password.length < 8) found.password = 'Password must be at least 8 characters'
    if (!isLogin) {
      if (!confirm) found.confirm = 'Enter your password again'
      else if (confirm !== password) found.confirm = 'Passwords do not match'
    }
    return found
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    setFormError('')
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    try {
      if (isLogin) await login(email, password)
      else await register(name, email, password)
    } catch (err) {
      setFormError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="brand">
          <span className="brand-mark"><CheckIcon /></span>
          <span className="brand-name">NOKUBI TODO</span>
        </div>

        <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="auth-sub">
          {isLogin ? 'Log in to manage your tasks.' : 'Sign up to start organising your tasks.'}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          {formError && <p className="alert" role="alert">{formError}</p>}

          {!isLogin && (
            <Field id="name" label="Full name" error={errors.name}>
              <div className="input-wrap">
                <span className="input-icon"><UserIcon /></span>
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  aria-invalid={errors.name ? 'true' : undefined}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                />
              </div>
            </Field>
          )}

          <Field id="email" label="Email address" error={errors.email}>
            <div className="input-wrap">
              <span className="input-icon"><MailIcon /></span>
              <input
                id="email"
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                autoComplete="email"
                aria-invalid={errors.email ? 'true' : undefined}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
            </div>
          </Field>

          <Field
            id="password"
            label="Password"
            error={errors.password}
            hint={isLogin ? '' : 'At least 8 characters'}
          >
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isLogin ? 'Enter your password' : 'Create a password'}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              invalid={Boolean(errors.password)}
            />
          </Field>

          {!isLogin && (
            <Field id="confirm" label="Confirm password" error={errors.confirm}>
              <PasswordInput
                id="confirm"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Enter your password again"
                autoComplete="new-password"
                invalid={Boolean(errors.confirm)}
              />
            </Field>
          )}

          <button type="submit" className="btn-primary" disabled={busy}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy
              ? isLogin ? 'Logging in...' : 'Creating account...'
              : isLogin ? 'Log in' : 'Create account'}
          </button>
        </form>

        <div className="divider"><span>or</span></div>

        <a className="google-btn" href={`${API_BASE_URL}/api/auth/google/login`}>
          <GoogleIcon />
          Continue with Google
        </a>

        <p className="auth-switch">
          {isLogin ? (
            <>Don&rsquo;t have an account? <Link to="/register">Sign up</Link></>
          ) : (
            <>Already have an account? <Link to="/login">Log in</Link></>
          )}
        </p>
      </div>
    </main>
  )
}
