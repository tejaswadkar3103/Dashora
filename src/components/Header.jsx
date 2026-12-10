import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock3, MapPin, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { useAuth } from '../hooks/useAuth'
import { getInitials } from '../utils/getInitials'
import BrandMark from './BrandMark'

const locations = ['Indiranagar, Bengaluru', 'Koramangala, Bengaluru', 'HSR Layout, Bengaluru']

export default function Header({ onOpenCart, search, onSearch }) {
  const { count } = useCart()
  const { user, signOut } = useAuth()
  const [location, setLocation] = useState(locations[0])
  const [locationOpen, setLocationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()

  function changeSearch(value) {
    onSearch(value)
    if (value.trim()) navigate('/')
  }

  function handleSignOut() {
    signOut()
    setProfileOpen(false)
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-link" aria-label="Dashora home"><BrandMark /></Link>
        <div className="location-wrap">
          <button className="location-button" onClick={() => setLocationOpen(!locationOpen)} aria-expanded={locationOpen}>
            <span className="location-icon"><MapPin size={17} /></span>
            <span className="location-copy"><small>Delivering to</small><strong>{location}</strong></span>
            <span className="location-chevron">⌄</span>
          </button>
          {locationOpen && (
            <div className="header-popover location-menu">
              <strong>Choose your area</strong>
              {locations.map((place) => (
                <button key={place} onClick={() => { setLocation(place); setLocationOpen(false) }}>
                  <MapPin size={15} />{place}
                </button>
              ))}
              <small>Demo locations · Bengaluru</small>
            </div>
          )}
        </div>
        <label className="header-search">
          <Search size={19} />
          <input value={search} onChange={(event) => changeSearch(event.target.value)} placeholder="Search fruits, milk, snacks..." aria-label="Search products" />
          {search && <button className="clear-search" onClick={() => changeSearch('')} aria-label="Clear search"><X size={16} /></button>}
          <kbd>⌘ K</kbd>
        </label>
        <div className="header-actions">
          <div className="delivery-time"><Clock3 size={17} /><span><b>10 min</b><small>delivery</small></span></div>
          <div className="profile-wrap">
            <button className="icon-button profile-button" onClick={() => setProfileOpen(!profileOpen)} aria-label={user ? `Account menu for ${user.name}` : 'Open account menu'} aria-expanded={profileOpen}>
              {user ? <span className={`header-avatar avatar-${user.avatarColor || 'lime'}`}>{getInitials(user.name)}</span> : <UserRound size={20} />}
            </button>
            {profileOpen && (
              <div className="header-popover profile-popover">
                <strong>{user ? user.name : 'Welcome to Dashora'}</strong>
                {user ? (
                  <>
                    <span>{user.email}</span>
                    <Link to="/profile" onClick={() => setProfileOpen(false)}>My profile</Link>
                    <Link to="/admin" onClick={() => setProfileOpen(false)}>Admin dashboard</Link>
                    <button onClick={handleSignOut}>Sign out</button>
                  </>
                ) : (
                  <>
                    <span>Sign in or create an account to save your details.</span>
                    <Link to="/signin" onClick={() => setProfileOpen(false)}>Sign in</Link>
                    <Link to="/signup" onClick={() => setProfileOpen(false)}>Create account</Link>
                    <Link to="/admin" onClick={() => setProfileOpen(false)}>Admin dashboard</Link>
                  </>
                )}
              </div>
            )}
          </div>
          <button className="cart-button" onClick={onOpenCart} aria-label={`Open cart, ${count} items`}>
            <ShoppingBag size={19} /><span className="cart-button-label">Cart</span>
            {count > 0 && <span className="cart-count">{count}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}
