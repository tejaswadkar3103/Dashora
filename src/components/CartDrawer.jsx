import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { useCatalog } from '../hooks/useCatalog'
import { formatCurrency } from '../utils/formatCurrency'

export default function CartDrawer({ open, onClose }) {
  const { items, subtotal, deliveryFee, total, updateQuantity, removeItem } = useCart()
  const { products } = useCatalog()

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button className="drawer-backdrop" aria-label="Close cart" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your shopping bag" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.28 }}>
            <div className="drawer-header">
              <div><span className="eyebrow">YOUR GOOD STUFF</span><h2>Your bag <span>{items.length}</span></h2></div>
              <button className="drawer-close" onClick={onClose} aria-label="Close cart"><X size={20} /></button>
            </div>
            {items.length === 0 ? (
              <div className="empty-cart">
                <span className="empty-bag-art"><ShoppingBag size={38} /><i>✳</i></span>
                <h3>Your bag is taking a breather</h3><p>Fill it with something lovely from the neighbourhood.</p>
                <button className="button button-dark" onClick={onClose}>Explore the shop <ArrowRight size={16} /></button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {items.map((item) => {
                    const product = products.find((entry) => entry.id === item.id)
                    if (!product) return null
                    return (
                      <article className="cart-item" key={item.id}>
                        <div className={`cart-item-image product-tone-${product.category}`}><span>{product.emoji}</span><img src={product.image} alt="" onError={(event) => { event.currentTarget.style.display = 'none' }} /></div>
                        <div className="cart-item-copy"><h3>{product.name}</h3><p>{product.detail}</p><strong>{formatCurrency(product.price * item.quantity)}</strong></div>
                        <div className="quantity-control">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={`Decrease ${product.name} quantity`}><Minus size={13} /></button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${product.name} quantity`}><Plus size={13} /></button>
                        </div>
                        <button className="remove-item" onClick={() => removeItem(item.id)} aria-label={`Remove ${product.name}`}><Trash2 size={15} /></button>
                      </article>
                    )
                  })}
                </div>
                <div className="drawer-bottom">
                  <div className="delivery-progress"><span>{subtotal >= 299 ? 'You unlocked free delivery!' : `Add ${formatCurrency(299 - subtotal)} for free delivery`}</span><div><i style={{ width: `${Math.min(subtotal / 299 * 100, 100)}%` }} /></div></div>
                  <div className="cart-totals"><p><span>Subtotal</span><b>{formatCurrency(subtotal)}</b></p><p><span>Delivery</span><b>{deliveryFee ? formatCurrency(deliveryFee) : 'FREE'}</b></p><p className="cart-total"><span>Total</span><b>{formatCurrency(total)}</b></p></div>
                  <Link to="/checkout" className="button button-lime checkout-button" onClick={onClose}>Continue to checkout <ArrowRight size={17} /></Link>
                  <small className="demo-note">Demo checkout · no payment collected</small>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
