import { useEffect, useMemo, useState } from 'react'
import { useCatalog } from '../hooks/useCatalog'
import { CartContext } from './cart-context'

const STORAGE_KEY = 'dashora-cart-v1'

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((item) => typeof item.id === 'string' && Number.isInteger(item.quantity) && item.quantity > 0)
  } catch (error) {
    console.error('Unable to restore the saved cart.', error)
    return []
  }
}

export function CartProvider({ children }) {
  const { products } = useCatalog()
  const [items, setItems] = useState(readCart)
  const currentItems = useMemo(() => items.filter((item) => products.some((product) => product.id === item.id)), [items, products])
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentItems))
  }, [currentItems])

  const value = useMemo(() => {
    const count = currentItems.reduce((total, item) => total + item.quantity, 0)
    const subtotal = currentItems.reduce((total, item) => {
      const product = products.find((entry) => entry.id === item.id)
      return total + (product ? product.price * item.quantity : 0)
    }, 0)
    const deliveryFee = subtotal === 0 || subtotal >= 299 ? 0 : 25

    return {
      items: currentItems,
      count,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      addItem(id) {
        setItems((current) => {
          const validItems = current.filter((item) => products.some((product) => product.id === item.id))
          const existing = validItems.find((item) => item.id === id)
          return existing
            ? validItems.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item)
            : [...validItems, { id, quantity: 1 }]
        })
      },
      updateQuantity(id, quantity) {
        setItems((current) => current.filter((item) => products.some((product) => product.id === item.id)).flatMap((item) =>
          item.id !== id ? [item] : quantity < 1 ? [] : [{ ...item, quantity }]
        ))
      },
      removeItem(id) {
        setItems((current) => current.filter((item) => item.id !== id && products.some((product) => product.id === item.id)))
      },
      clearCart() {
        setItems([])
      },
    }
  }, [currentItems, products])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

