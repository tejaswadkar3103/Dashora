import { ArrowRight, Check, Clock3, ShoppingBag } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { products } from '../data/products'
import { formatCurrency } from '../utils/formatCurrency'

export default function OrderConfirmation() {
  const { state } = useLocation()
  const order = state?.order
  if (!order) return <Navigate to="/" replace />

  return (
    <main className="confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-check"><Check size={29} /></div>
        <span className="eyebrow">THAT WAS QUICK</span>
        <h1>Your demo order is in!</h1>
        <p className="confirmation-message">Thanks, {order.name}. Your good stuff is all lined up — in this demo, at least.</p>
        <div className="order-id"><span>DEMO ORDER ID</span><strong>{order.id}</strong></div>
        <div className="confirmation-delivery"><Clock3 size={20} /><span><b>Estimated delivery: 10 minutes</b><small>No real delivery has been scheduled.</small></span></div>
        <div className="confirmation-items"><h2><ShoppingBag size={17} /> Order summary</h2>{order.items.map((item) => {
          const product = products.find((entry) => entry.id === item.id)
          if (!product) return null
          return <div className="confirmation-item" key={item.id}><span>{product.emoji} {product.name} × {item.quantity}</span><b>{formatCurrency(product.price * item.quantity)}</b></div>
        })}<div className="confirmation-total"><span>Total</span><b>{formatCurrency(order.total)}</b></div></div>
        <Link to="/" className="button button-dark confirmation-home">Back to Dashora <ArrowRight size={17} /></Link>
        <p className="confirmation-disclaimer">Demo only · No actual payment or delivery was initiated.</p>
      </div>
    </main>
  )
}
