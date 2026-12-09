import { ArrowRight, Leaf, Timer } from 'lucide-react'

export default function PromoBanner() {
  return (
    <section className="promo-wrap section-wrap">
      <div className="promo-banner">
        <div className="promo-copy">
          <span className="eyebrow">A BETTER KIND OF LAST-MINUTE</span>
          <h2>Fresh picks.<br /><em>Crazy quick</em> delivery.</h2>
          <a href="#shop" className="promo-link">Find your favourites <ArrowRight size={16} /></a>
        </div>
        <div className="promo-art" aria-hidden="true">
          <span className="promo-leaf"><Leaf size={29} /></span>
          <img src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=500&q=85" alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} />
          <span className="promo-time"><Timer size={15} /> 10 MIN, PROMISE</span>
        </div>
      </div>
    </section>
  )
}
