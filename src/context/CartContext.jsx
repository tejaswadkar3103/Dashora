import { useEffect, useMemo, useState } from 'react'
import { products } from '../data/products'
import { CartContext } from './cart-context'

const STORAGE_KEY = 'dashora-cart-v1'

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((item) =>
      products.some((product) => product.id === item.id) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    )
  } catch (error) {
    console.error('Unable to restore the saved cart.', error)
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo(() => {
    const count = items.reduce((total, item) => total + item.quantity, 0)
    const subtotal = items.reduce((total, item) => {
      const product = products.find((entry) => entry.id === item.id)
      return total + (product ? product.price * item.quantity : 0)
    }, 0)
    const deliveryFee = subtotal === 0 || subtotal >= 299 ? 0 : 25

    return {
      items,
      count,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      addItem(id) {
        setItems((current) => {
          const existing = current.find((item) => item.id === id)
          return existing
            ? current.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item)
            : [...current, { id, quantity: 1 }]
        })
      },
      updateQuantity(id, quantity) {
        setItems((current) => quantity < 1
          ? current.filter((item) => item.id !== id)
          : current.map((item) => item.id === id ? { ...item, quantity } : item))
      },
      removeItem(id) {
        setItems((current) => current.filter((item) => item.id !== id))
      },
      clearCart() {
        setItems([])
      },
    }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

