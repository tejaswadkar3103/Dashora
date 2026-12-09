import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import { CartProvider } from './context/CartContext'
import './index.css'

function Storefront() {
  const [cartOpen, setCartOpen] = useState(false)
  const [search, setSearch] = useState('')

  return (
    <CartProvider>
      <Header onOpenCart={() => setCartOpen(true)} search={search} onSearch={setSearch} />
      <Routes>
        <Route path="/" element={<Home search={search} onSearch={setSearch} />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="*" element={<Home search={search} onSearch={setSearch} />} />
      </Routes>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </CartProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Storefront />
    </BrowserRouter>
  )
}
