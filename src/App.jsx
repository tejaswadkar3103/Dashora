import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Checkout from './pages/Checkout'
import OrderConfirmation from './pages/OrderConfirmation'
import { CartProvider } from './context/CartContext'
import AuthPage from './pages/AuthPage'
import ProfilePage from './pages/ProfilePage'
import { AuthProvider } from './context/AuthContext'
import AdminDashboard from './pages/AdminDashboard'
import { CatalogProvider } from './context/CatalogContext'
import './index.css'

function Storefront() {
  const [cartOpen, setCartOpen] = useState(false)
  const [search, setSearch] = useState('')

  return (
    <AuthProvider>
      <CatalogProvider>
        <CartProvider>
          <Header onOpenCart={() => setCartOpen(true)} search={search} onSearch={setSearch} />
          <Routes>
            <Route path="/" element={<Home search={search} onSearch={setSearch} />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation" element={<OrderConfirmation />} />
            <Route path="/signin" element={<AuthPage mode="signin" />} />
            <Route path="/signup" element={<AuthPage mode="register" />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<Home search={search} onSearch={setSearch} />} />
          </Routes>
          <Footer />
          <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        </CartProvider>
      </CatalogProvider>
    </AuthProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Storefront />
    </BrowserRouter>
  )
}
