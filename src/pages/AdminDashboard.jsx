import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Boxes, ClipboardList, PackagePlus, Pencil, RefreshCw, Save, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { apiRequest, sendJson } from '../api/client'
import { useCatalog } from '../hooks/useCatalog'
import { categories } from '../data/categories'
import { formatCurrency } from '../utils/formatCurrency'
import './AdminDashboard.css'

const orderStatuses = ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled']
const emptyForm = {
  name: '',
  detail: '',
  category: 'fruits',
  emoji: '🍎',
  image: '',
  price: '',
  originalPrice: '',
  tag: '',
  stock: '20',
}

function messageFrom(error) {
  return error instanceof Error ? error.message : 'The request could not be completed.'
}

export default function AdminDashboard() {
  const { refreshProducts } = useCatalog()
  const [products, setProducts] = useState([])
  const [inventory, setInventory] = useState([])
  const [orders, setOrders] = useState([])
  const [stockDrafts, setStockDrafts] = useState({})
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      const [catalogue, stock, orderList] = await Promise.all([
        apiRequest('/products'),
        apiRequest('/inventory'),
        apiRequest('/orders'),
      ])
      setProducts(catalogue)
      setInventory(stock)
      setOrders(orderList)
      setStockDrafts(Object.fromEntries(stock.map((item) => [item.id, String(item.stock)])))
      await refreshProducts()
    } catch (loadError) {
      setError(messageFrom(loadError))
    } finally {
      setLoading(false)
    }
  }, [refreshProducts])

  useEffect(() => {
    Promise.resolve().then(loadDashboard)
  }, [loadDashboard])

  function refreshDashboard() {
    setLoading(true)
    setError('')
    loadDashboard()
  }

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setNotice('')
  }

  function beginEdit(product) {
    setEditingId(product.id)
    setForm({
      name: product.name,
      detail: product.detail,
      category: product.category,
      emoji: product.emoji,
      image: product.image,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      tag: product.tag || '',
      stock: String(product.stock),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId('')
    setForm(emptyForm)
  }

  async function saveProduct(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSaving(true)
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
    }

    try {
      await apiRequest(editingId ? `/products/${encodeURIComponent(editingId)}` : '/products', sendJson(editingId ? 'PATCH' : 'POST', payload))
      await loadDashboard()
      resetForm()
      setNotice(editingId ? 'Product updated.' : 'Product added to the catalogue.')
    } catch (saveError) {
      setError(messageFrom(saveError))
    } finally {
      setSaving(false)
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Remove ${product.name} from the catalogue?`)) return
    setError('')
    setNotice('')
    try {
      await apiRequest(`/products/${encodeURIComponent(product.id)}`, { method: 'DELETE' })
      if (editingId === product.id) resetForm()
      await loadDashboard()
      setNotice('Product removed.')
    } catch (deleteError) {
      setError(messageFrom(deleteError))
    }
  }

  async function saveStock(item) {
    const stock = Number(stockDrafts[item.id])
    if (!Number.isInteger(stock) || stock < 0) {
      setError('Inventory must be a non-negative whole number.')
      return
    }
    setError('')
    setNotice('')
    try {
      await apiRequest(`/inventory/${encodeURIComponent(item.id)}`, sendJson('PATCH', { stock }))
      await loadDashboard()
      setNotice(`${item.name} inventory updated.`)
    } catch (stockError) {
      setError(messageFrom(stockError))
    }
  }

  async function updateOrderStatus(order, status) {
    setError('')
    setNotice('')
    try {
      await apiRequest(`/orders/${encodeURIComponent(order.id)}`, sendJson('PATCH', { status }))
      await loadDashboard()
      setNotice(`Order ${order.id} updated.`)
    } catch (orderError) {
      setError(messageFrom(orderError))
      await loadDashboard()
    }
  }

  const lowStockCount = inventory.filter((item) => item.stock < 5).length
  const openOrderCount = orders.filter((order) => !['cancelled', 'delivered'].includes(order.status)).length

  return (
    <main className="admin-page">
      <div className="admin-topline">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to Dashora</Link>
        <span className="admin-demo-badge">DEMO ADMIN · LOCAL DATA ONLY</span>
      </div>
      <div className="admin-heading">
        <div><span className="eyebrow">DASHORA OPERATIONS</span><h1>Catalogue &amp; orders</h1><p>Manage products, inventory, and demo orders in one place.</p></div>
        <button className="admin-refresh" onClick={refreshDashboard} disabled={loading}><RefreshCw size={15} /> Refresh</button>
      </div>
      <div className="admin-metrics">
        <article><span><Boxes size={17} /> Products</span><strong>{products.length}</strong><small>Active catalogue items</small></article>
        <article><span><PackagePlus size={17} /> Low stock</span><strong>{lowStockCount}</strong><small>Items with fewer than 5 units</small></article>
        <article><span><ClipboardList size={17} /> Open orders</span><strong>{openOrderCount}</strong><small>Orders not yet completed</small></article>
      </div>

      {error && <p className="admin-message admin-message-error" role="alert">{error}</p>}
      {notice && <p className="admin-message admin-message-success" role="status">{notice}</p>}
      {loading && <p className="admin-loading">Loading operations data…</p>}

      <section className="admin-panel">
        <div className="admin-section-heading"><div><span className="eyebrow">CATALOGUE</span><h2>{editingId ? 'Edit product' : 'Add a product'}</h2></div></div>
        <form className="admin-product-form" onSubmit={saveProduct}>
          <label className="form-field">Product name<input name="name" value={form.name} onChange={updateForm} required maxLength={100} /></label>
          <label className="form-field">Description<input name="detail" value={form.detail} onChange={updateForm} required maxLength={160} /></label>
          <label className="form-field">Category<select name="category" value={form.category} onChange={updateForm}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label className="form-field">Emoji<input name="emoji" value={form.emoji} onChange={updateForm} required maxLength={8} /></label>
          <label className="form-field">Price (₹)<input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={updateForm} required /></label>
          <label className="form-field">Original price (₹)<input name="originalPrice" type="number" min="0.01" step="0.01" value={form.originalPrice} onChange={updateForm} /></label>
          <label className="form-field">{editingId ? 'Stock' : 'Initial stock'}<input name="stock" type="number" min="0" step="1" value={form.stock} onChange={updateForm} required /></label>
          <label className="form-field">Product tag<input name="tag" value={form.tag} onChange={updateForm} maxLength={30} placeholder="Optional" /></label>
          <label className="form-field admin-form-wide">Image URL<input name="image" type="url" value={form.image} onChange={updateForm} placeholder="https://…" /></label>
          <div className="admin-form-actions">
            <button className="button button-dark" type="submit" disabled={saving}>{saving ? 'Saving…' : <><Save size={15} /> {editingId ? 'Save product' : 'Add product'}</>}</button>
            {editingId && <button className="admin-cancel" type="button" onClick={resetForm}><X size={15} /> Cancel edit</button>}
          </div>
        </form>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
            <tbody>{products.map((product) => (
              <tr key={product.id}>
                <td><span className="admin-product-name">{product.emoji} {product.name}</span><small>{product.detail}</small></td>
                <td>{categories.find((category) => category.id === product.category)?.name || product.category}</td>
                <td>{formatCurrency(product.price)}</td>
                <td><span className={product.stock < 5 ? 'admin-stock-low' : ''}>{product.stock}</span></td>
                <td><div className="admin-row-actions"><button onClick={() => beginEdit(product)} aria-label={`Edit ${product.name}`}><Pencil size={15} /></button><button onClick={() => deleteProduct(product)} aria-label={`Delete ${product.name}`}><Trash2 size={15} /></button></div></td>
              </tr>
            ))}</tbody>
          </table>
          {!products.length && !loading && <p className="admin-empty">No products in the catalogue yet.</p>}
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-section-heading"><div><span className="eyebrow">INVENTORY</span><h2>Stock levels</h2></div></div>
        <div className="admin-inventory-grid">
          {inventory.map((item) => (
            <div className="admin-inventory-item" key={item.id}>
              <span><b>{item.name}</b><small>{item.stock < 5 ? 'Low stock' : 'In stock'}</small></span>
              <input aria-label={`${item.name} stock`} type="number" min="0" step="1" value={stockDrafts[item.id] ?? item.stock} onChange={(event) => setStockDrafts((current) => ({ ...current, [item.id]: event.target.value }))} />
              <button onClick={() => saveStock(item)}>Save</button>
            </div>
          ))}
          {!inventory.length && !loading && <p className="admin-empty">Inventory is empty.</p>}
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-section-heading"><div><span className="eyebrow">FULFILMENT</span><h2>Order management</h2></div><span className="admin-order-count">{orders.length} total</span></div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-orders-table">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Placed</th><th>Status</th></tr></thead>
            <tbody>{orders.map((order) => (
              <tr key={order.id}>
                <td><b>{order.id}</b></td>
                <td>{order.customer.name}<small>{order.customer.phone}</small></td>
                <td>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</td>
                <td>{formatCurrency(order.total)}</td>
                <td>{new Date(order.placedAt).toLocaleString()}</td>
                <td><select aria-label={`Status for order ${order.id}`} value={order.status} onChange={(event) => updateOrderStatus(order, event.target.value)}>{orderStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('-', ' ')}</option>)}</select></td>
              </tr>
            ))}</tbody>
          </table>
          {!orders.length && !loading && <p className="admin-empty">No demo orders have been placed yet.</p>}
        </div>
      </section>
      <p className="admin-footnote">Local demo only. This dashboard and API have no production admin authentication, payment processing, or delivery integration.</p>
    </main>
  )
}
