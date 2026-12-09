import { useState } from 'react'
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import BrandMark from '../components/BrandMark'
import { useAuth } from '../hooks/useAuth'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AuthPage({ mode }) {
  const isRegistration = mode === 'register'
  const { user, register, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/profile" replace />

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setErrors((current) => ({ ...current, [event.target.name]: '' }))
    setMessage('')
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (isRegistration && form.name.trim().length < 2) nextErrors.name = 'Enter your name (at least 2 characters).'
    if (!emailPattern.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (isRegistration && form.phone && !/^[6-9]\d{9}$/.test(form.phone.replace(/\s+/g, ''))) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.'
    }
    if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (isRegistration && form.confirmPassword !== form.password) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    setMessage('')
    try {
      if (isRegistration) {
        await register(form)
      } else {
        await signIn(form)
      }
      navigate(location.state?.from?.pathname || '/profile', { replace: true })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-brand"><BrandMark /></Link>
      <div className="auth-card">
        <Link to="/" className="auth-back"><ArrowLeft size={15} /> Back to Dashora</Link>
        <div className="auth-heading">
          <span className="auth-icon"><LockKeyhole size={21} /></span>
          <span className="eyebrow">{isRegistration ? 'A FRESH START' : 'GOOD TO SEE YOU'}</span>
          <h1>{isRegistration ? 'Create your account' : 'Sign in to Dashora'}</h1>
          <p>{isRegistration ? 'Save your details and make every dash a little easier.' : 'Your neighbourhood favourites are waiting.'}</p>
        </div>
        <form className="auth-form" onSubmit={submit} noValidate>
          {isRegistration && (
            <label className="form-field">Full name
              <input name="name" autoComplete="name" value={form.name} onChange={updateField} placeholder="e.g. Aanya Sharma" />
              {errors.name && <span className="field-error" role="alert">{errors.name}</span>}
            </label>
          )}
          <label className="form-field">Email address
            <input name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} placeholder="you@example.com" />
            {errors.email && <span className="field-error" role="alert">{errors.email}</span>}
          </label>
          {isRegistration && (
            <label className="form-field"><span>Mobile number <small className="optional-label">Optional</small></span>
              <input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={updateField} placeholder="98765 43210" maxLength={12} />
              {errors.phone && <span className="field-error" role="alert">{errors.phone}</span>}
            </label>
          )}
          <label className="form-field">Password
            <input name="password" type="password" autoComplete={isRegistration ? 'new-password' : 'current-password'} value={form.password} onChange={updateField} placeholder="At least 8 characters" />
            {errors.password && <span className="field-error" role="alert">{errors.password}</span>}
          </label>
          {isRegistration && (
            <label className="form-field">Confirm password
              <input name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={updateField} placeholder="Enter your password again" />
              {errors.confirmPassword && <span className="field-error" role="alert">{errors.confirmPassword}</span>}
            </label>
          )}
          {message && <p className="auth-message" role="alert">{message}</p>}
          <button className="button button-dark auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'One moment…' : isRegistration ? 'Create account' : 'Sign in'}
            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>
        <div className="auth-switch">
          {isRegistration ? 'Already have a Dashora account?' : 'New to Dashora?'}
          <Link to={isRegistration ? '/signin' : '/signup'}>{isRegistration ? 'Sign in' : 'Create account'}</Link>
        </div>
        <div className="auth-demo-notice"><ShieldCheck size={16} /><span><b>Local demo account</b><small>Your account is stored in this browser only. Don’t use a real password; this is not production authentication.</small></span></div>
      </div>
      <p className="auth-footnote">Freshness meets speed. Your details stay on this device.</p>
    </main>
  )
}
