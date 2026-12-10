import { useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, ShieldCheck, ShoppingBag } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { useCatalog } from '../hooks/useCatalog'
import { apiRequest, sendJson } from '../api/client'
import { formatCurrency } from '../utils/formatCurrency'

export default function Checkout() {
  const { items, subtotal, deliveryFee, total, clearCart } = useCart()
  const { products } = useCatalog()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  if (items.length === 0) {
    return (
      <main className="checkout-page">
        <div className="empty-search">
          <span className="empty-search-icon"><ShoppingBag size={27} /></span>
          <h3>Your bag is taking a breather</h3>
          <p>Pick something lovely before heading to checkout.</p>
          <Link className="button button-dark" to="/">Explore the shop <ArrowRight size={16} /></Link>
        </div>
      </main>
    )
  }

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setErrors({ ...errors, [event.target.name]: '' })
  }

  async function placeOrder(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s+/g, ''))) nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.'
    if (form.address.trim().length < 10) nextErrors.address = 'Please enter a complete delivery address.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    setSubmitError('')
    try {
      const order = await apiRequest('/orders', sendJson('POST', {
        customer: { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() },
        items,
      }))
      clearCart()
      navigate('/order-confirmation', { state: { order } })
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to place your demo order.')
      setSubmitting(false)
    }
  }

  return (
    <main className="checkout-page">
      <div className="checkout-top"><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to the good stuff</Link><span className="checkout-secure"><ShieldCheck size={15} /> Demo checkout · no payment</span></div>
      <div className="checkout-layout">
        <section className="checkout-form-panel">
          <span className="eyebrow">JUST A FEW DETAILS</span><h1>Where should we dash?</h1><p className="checkout-intro">Tell us where to bring the good stuff. This demo won’t place a real order.</p>
          <form onSubmit={placeOrder} noValidate>
            <label className="form-field">Your name<input name="name" value={form.name} onChange={updateField} autoComplete="name" placeholder="e.g. Aanya Sharma" />{errors.name && <span className="field-error">{errors.name}</span>}</label>
            <label className="form-field">Mobile number<div className={`phone-input${errors.phone ? ' has-error' : ''}`}><span>🇮🇳 +91</span><input name="phone" type="tel" inputMode="numeric" value={form.phone} onChange={updateField} autoComplete="tel-national" placeholder="98765 43210" maxLength={12} /></div>{errors.phone && <span className="field-error">{errors.phone}</span>}</label>
            <label className="form-field">Delivery address<textarea name="address" value={form.address} onChange={updateField} autoComplete="street-address" rows="3" placeholder="House / flat, street, area, Bengaluru" />{errors.address && <span className="field-error">{errors.address}</span>}</label>
            <div className="demo-callout"><CheckCircle2 size={17} /><span><b>Demo experience</b><small>No payment will be taken and nothing will be delivered.</small></span></div>
            {submitError && <p className="auth-message" role="alert">{submitError}</p>}
            <button className="button button-dark place-order-button" type="submit" disabled={submitting}>{submitting ? 'Preparing your demo order…' : <>Place demo order <ArrowRight size={17} /></>}</button>
          </form>
        </section>
        <aside className="checkout-summary">
          <div className="summary-title"><span className="eyebrow">THE GOOD STUFF</span><h2>Your order</h2></div>
          <div className="summary-items">{items.map((item) => {
            const product = products.find((entry) => entry.id === item.id)
            if (!product) return null
            return <div className="summary-item" key={item.id}><span className="summary-emoji">{product.emoji}</span><span className="summary-item-copy"><b>{product.name}</b><small>{item.quantity} × {formatCurrency(product.price)}</small></span><strong>{formatCurrency(product.price * item.quantity)}</strong></div>
          })}</div>
          <div className="summary-totals"><p><span>Subtotal</span><b>{formatCurrency(subtotal)}</b></p><p><span>Delivery</span><b>{deliveryFee ? formatCurrency(deliveryFee) : 'FREE'}</b></p><p className="summary-grand-total"><span>Total to pay</span><b>{formatCurrency(total)}</b></p></div>
          <div className="delivery-estimate"><Clock3 size={18} /><span><b>At your door in about 10 minutes</b><small>Our demo delivery promise</small></span></div>
        </aside>
      </div>
    </main>
  )
}
