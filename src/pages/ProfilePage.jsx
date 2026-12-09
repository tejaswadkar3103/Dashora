import { useState } from 'react'
import { ArrowLeft, Check, LogOut, Save, UserRound } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getInitials } from '../utils/getInitials'

const avatarOptions = [
  { id: 'lime', label: 'Lime green' },
  { id: 'coral', label: 'Coral' },
  { id: 'lavender', label: 'Lavender' },
  { id: 'sky', label: 'Sky blue' },
]

export default function ProfilePage() {
  const { user, updateProfile, signOut } = useAuth()
  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    avatarColor: user?.avatarColor || 'lime',
  }))
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  if (!user) return <Navigate to="/signin" replace state={{ from: { pathname: '/profile' } }} />

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setSaved(false)
  }

  function chooseAvatarColor(color) {
    setForm((current) => ({ ...current, avatarColor: color }))
    setSaved(false)
  }

  function save(event) {
    event.preventDefault()
    if (form.name.trim().length < 2) {
      setError('Enter your name (at least 2 characters).')
      return
    }
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone.replace(/\s+/g, ''))) {
      setError('Enter a valid 10-digit Indian mobile number.')
      return
    }

    try {
      updateProfile(form)
      setSaved(true)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save your profile.')
    }
  }

  function logout() {
    signOut()
  }

  return (
    <main className="profile-page">
      <div className="profile-topline"><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to Dashora</Link><button className="profile-logout" onClick={logout}><LogOut size={15} /> Sign out</button></div>
      <div className="profile-layout">
        <aside className="profile-sidebar">
          <div className={`profile-avatar avatar-${user.avatarColor || 'lime'}`}>{getInitials(user.name) || <UserRound size={25} />}</div>
          <span className="eyebrow">YOUR DASHORA</span>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
          <span className="profile-status"><span /> Demo account</span>
        </aside>
        <section className="profile-editor">
          <span className="eyebrow">MAKE YOURSELF AT HOME</span>
          <h2>Personal details</h2>
          <p className="profile-intro">Keep your delivery details up to date for your next dash.</p>
          <form onSubmit={save} className="profile-form" noValidate>
            <label className="form-field">Full name
              <input name="name" autoComplete="name" value={form.name} onChange={updateField} />
            </label>
            <label className="form-field">Email address
              <input value={user.email} disabled />
              <span className="field-hint">Email address is your sign-in ID and can’t be changed in this demo.</span>
            </label>
            <label className="form-field"><span>Mobile number <small className="optional-label">Optional</small></span>
              <input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={updateField} placeholder="98765 43210" maxLength={12} />
            </label>
            <label className="form-field"><span>Delivery address <small className="optional-label">Optional</small></span>
              <textarea name="address" autoComplete="street-address" rows="3" value={form.address} onChange={updateField} placeholder="House / flat, street, area, Bengaluru" />
            </label>
            <fieldset className="avatar-picker">
              <legend>Profile colour</legend>
              <div>{avatarOptions.map((option) => (
                <button key={option.id} className={`avatar-swatch avatar-swatch-${option.id}${form.avatarColor === option.id ? ' is-selected' : ''}`} type="button" onClick={() => chooseAvatarColor(option.id)} aria-label={option.label} aria-pressed={form.avatarColor === option.id}>
                  {form.avatarColor === option.id && <Check size={15} />}
                </button>
              ))}</div>
            </fieldset>
            {error && <p className="auth-message" role="alert">{error}</p>}
            {saved && <p className="profile-saved" role="status"><Check size={15} /> Profile updated.</p>}
            <button type="submit" className="button button-dark profile-save"><Save size={16} /> Save changes</button>
          </form>
          <p className="profile-demo-note">Your demo profile is saved only in this browser. Sign out to end this local session.</p>
        </section>
      </div>
    </main>
  )
}
