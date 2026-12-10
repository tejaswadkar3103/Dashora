import { Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../hooks/useCart'
import { formatCurrency } from '../utils/formatCurrency'

export default function ProductCard({ product, index = 0 }) {
  const { items, addItem } = useCart()
  const [added, setAdded] = useState(false)
  const quantity = items.find((item) => item.id === product.id)?.quantity || 0
  const outOfStock = product.stock === 0

  function handleAdd() {
    if (outOfStock) return
    addItem(product.id)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 700)
  }

  return (
    <article className="product-card" style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
      <div className={`product-image product-tone-${product.category}`}>
        <span className="product-fallback" aria-hidden="true">{product.emoji}</span>
        <img src={product.image} alt={product.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} />
        {product.tag && <span className="product-tag">{product.tag}</span>}
        {product.originalPrice && <span className="discount-tag">{Math.round((1 - product.price / product.originalPrice) * 100)}% off</span>}
        {quantity > 0 && <span className="in-cart-tag">{quantity} in bag</span>}
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p>{product.detail}</p>
        <div className="product-buy-row">
          <span className="product-price">{formatCurrency(product.price)}{product.originalPrice && <del>{formatCurrency(product.originalPrice)}</del>}</span>
          <button className={`add-button${added ? ' just-added' : ''}`} onClick={handleAdd} disabled={outOfStock} aria-label={outOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}>
            {outOfStock ? 'Sold out' : added ? <><Check size={17} />Added</> : <><Plus size={17} />Add</>}
          </button>
        </div>
      </div>
    </article>
  )
}
