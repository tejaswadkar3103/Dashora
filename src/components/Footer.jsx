import { Camera, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import BrandMark from './BrandMark'

const currentYear = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand"><Link to="/"><BrandMark light /></Link><p>Your neighbourhood, on the move.<br />Freshness meets speed.</p><span className="footer-local"><MapPin size={14} /> Made for Bengaluru</span></div>
        <div className="footer-column"><h3>Explore</h3><a href="/#shop">Shop all</a><a href="/#categories">Categories</a><a href="/#shop">Popular near you</a></div>
        <div className="footer-column"><h3>Say hello</h3><a href="mailto:hello@dashora.demo"><Mail size={14} /> hello@dashora.demo</a><a href="tel:+918000000010"><Phone size={14} /> +91 80000 00010</a><span>Demo contact details</span></div>
        <div className="footer-social"><h3>Good things, delivered.</h3><a className="social-link" href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Camera size={18} /></a></div>
      </div>
      <div className="footer-bottom"><span>© {currentYear} Dashora. Made for the everyday dash.</span><span>Demo experience · No real orders or payments</span></div>
    </footer>
  )
}
