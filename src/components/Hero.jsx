import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-grain" />
      <div className="hero-content">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="eyebrow hero-eyebrow"><span className="live-dot" /> YOUR NEIGHBOURHOOD, ON THE MOVE</span>
          <h1>Everything you need.<br /><span>Before you even wait.</span></h1>
          <p>Fresh groceries and everyday favourites, brought to your door in about 10 minutes.</p>
          <a className="button button-lime" href="#shop">Shop the good stuff <ArrowRight size={17} /></a>
          <div className="hero-proof"><span className="proof-avatars"><i>🥑</i><i>🍓</i><i>🥐</i></span><span><b>Good things, close by.</b><small>Fresh from your local favourites</small></span></div>
        </motion.div>
        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.75, delay: 0.1 }}>
          <div className="hero-blob" />
          <img className="hero-photo" src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=90" alt="A colourful selection of fresh market produce" />
          <div className="floating-note note-top"><Sparkles size={16} /><span><b>Picked today</b><small>Freshness, sorted</small></span></div>
          <div className="floating-note note-bottom"><span className="delivery-scooter">🛵</span><span><b>At your door in 10</b><small>That’s a Dashora promise</small></span></div>
          <div className="hero-sticker">FRESH<br />& FAST <span>✳</span></div>
        </motion.div>
      </div>
      <a className="hero-scroll" href="#shop"><ArrowDown size={14} /> SCROLL FOR THE GOOD STUFF</a>
    </section>
  )
}
