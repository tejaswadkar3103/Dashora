import { randomUUID } from 'node:crypto'
import { createServer as createHttpServer } from 'node:http'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { products as seedProducts } from '../src/data/products.js'

const backendDirectory = path.dirname(fileURLToPath(import.meta.url))
const defaultDataFile = path.join(backendDirectory, 'data', 'store.json')
const orderStatuses = ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled']
const categories = new Set([
  'fruits',
  'vegetables',
  'dairy',
  'snacks',
  'beverages',
  'bakery',
  'personal-care',
  'household',
])

function createInitialStore() {
  return {
    products: seedProducts.map((product) => ({ ...product, stock: 20, active: true })),
    orders: [],
  }
}

function sendJson(response, status, payload) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(payload))
}

function fail(status, message) {
  const error = new Error(message)
  error.status = status
  throw error
}

async function readJsonBody(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > 1024 * 1024) fail(413, 'Request body is too large.')
    chunks.push(chunk)
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    fail(400, 'Request body must be valid JSON.')
  }
}

function validateProduct(product) {
  if (typeof product.name !== 'string' || !product.name.trim()) fail(400, 'Product name is required.')
  if (typeof product.detail !== 'string' || !product.detail.trim()) fail(400, 'Product detail is required.')
  if (!categories.has(product.category)) fail(400, 'Choose a supported product category.')
  if (typeof product.emoji !== 'string' || !product.emoji.trim()) fail(400, 'Product emoji is required.')
  if (typeof product.image !== 'string') fail(400, 'Product image must be a URL.')
  if (!Number.isFinite(product.price) || product.price <= 0) fail(400, 'Price must be greater than zero.')
  if (!Number.isInteger(product.stock) || product.stock < 0) fail(400, 'Stock must be a non-negative whole number.')
  if (product.originalPrice != null && product.originalPrice !== '' &&
      (!Number.isFinite(product.originalPrice) || product.originalPrice <= 0)) {
    fail(400, 'Original price must be greater than zero.')
  }
}

function normalizeProduct(product) {
  const normalized = {
    ...product,
    name: product.name.trim(),
    detail: product.detail.trim(),
    image: product.image.trim(),
    emoji: product.emoji.trim(),
    tag: typeof product.tag === 'string' && product.tag.trim() ? product.tag.trim() : undefined,
  }
  if (normalized.originalPrice === '') delete normalized.originalPrice
  if (normalized.tag === undefined) delete normalized.tag
  return normalized
}

function getIdFromPath(pathname, prefix) {
  const value = pathname.slice(prefix.length)
  if (!value || value.includes('/')) return null
  try {
    return decodeURIComponent(value)
  } catch {
    fail(400, 'Resource ID is invalid.')
  }
}

function makeOrderId() {
  return `DA-${randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`
}

function validateCustomer(customer) {
  if (!customer || typeof customer !== 'object') fail(400, 'Customer details are required.')
  if (typeof customer.name !== 'string' || !customer.name.trim()) fail(400, 'Customer name is required.')
  if (typeof customer.phone !== 'string' || !/^[6-9]\d{9}$/.test(customer.phone.replace(/\s+/g, ''))) {
    fail(400, 'Enter a valid 10-digit Indian mobile number.')
  }
  if (typeof customer.address !== 'string' || customer.address.trim().length < 10) {
    fail(400, 'A complete delivery address is required.')
  }
}

export function createServer({ dataFile = process.env.DASHORA_DATA_FILE || defaultDataFile } = {}) {
  let operationQueue = Promise.resolve()

  async function loadStore() {
    try {
      return JSON.parse(await readFile(dataFile, 'utf8'))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      return createInitialStore()
    }
  }

  async function saveStore(store) {
    await mkdir(path.dirname(dataFile), { recursive: true })
    const temporaryFile = `${dataFile}.${process.pid}.tmp`
    await writeFile(temporaryFile, JSON.stringify(store, null, 2), 'utf8')
    await rename(temporaryFile, dataFile)
  }

  function withStoreLock(operation) {
    const next = operationQueue.then(operation, operation)
    operationQueue = next.catch(() => {})
    return next
  }

  async function handleRequest(request, response) {
    const url = new URL(request.url, 'http://127.0.0.1')
    const { pathname } = url
    const method = request.method

    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(response, 200, { status: 'ok' })
    }
    if (!pathname.startsWith('/api/')) return sendJson(response, 404, { error: 'API route not found.' })

    const store = await loadStore()
    const productsPath = '/api/products'
    const inventoryPath = '/api/inventory'
    const ordersPath = '/api/orders'

    if (pathname === productsPath && method === 'GET') {
      return sendJson(response, 200, store.products.filter((product) => product.active !== false))
    }

    if (pathname === productsPath && method === 'POST') {
      const payload = await readJsonBody(request)
      const product = normalizeProduct({ ...payload, id: '', active: true })
      validateProduct(product)
      const baseId = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product'
      let id = baseId
      let suffix = 2
      while (store.products.some((entry) => entry.id === id)) id = `${baseId}-${suffix++}`
      product.id = id
      store.products.push(product)
      await saveStore(store)
      return sendJson(response, 201, product)
    }

    if (pathname.startsWith(`${productsPath}/`)) {
      const id = getIdFromPath(pathname, `${productsPath}/`)
      const index = store.products.findIndex((product) => product.id === id)
      if (index < 0) return sendJson(response, 404, { error: 'Product not found.' })
      if (method === 'GET') return sendJson(response, 200, store.products[index])
      if (method === 'PATCH') {
        const payload = await readJsonBody(request)
        const updated = normalizeProduct({ ...store.products[index], ...payload, id })
        validateProduct(updated)
        store.products[index] = updated
        await saveStore(store)
        return sendJson(response, 200, updated)
      }
      if (method === 'DELETE') {
        const referencedByOpenOrder = store.orders.some((order) =>
          order.status !== 'cancelled' &&
          order.status !== 'delivered' &&
          order.items.some((item) => item.id === id)
        )
        if (referencedByOpenOrder) return sendJson(response, 409, { error: 'This product is part of an active order.' })
        store.products.splice(index, 1)
        await saveStore(store)
        return sendJson(response, 200, { id })
      }
    }

    if (pathname === inventoryPath && method === 'GET') {
      return sendJson(response, 200, store.products.map(({ id, name, stock, active }) => ({ id, name, stock, active })))
    }

    if (pathname.startsWith(`${inventoryPath}/`)) {
      const id = getIdFromPath(pathname, `${inventoryPath}/`)
      const product = store.products.find((entry) => entry.id === id)
      if (!product) return sendJson(response, 404, { error: 'Product not found.' })
      if (method === 'GET') return sendJson(response, 200, { id, name: product.name, stock: product.stock, active: product.active })
      if (method === 'PATCH') {
        const payload = await readJsonBody(request)
        if (!Number.isInteger(payload.stock) || payload.stock < 0) fail(400, 'Stock must be a non-negative whole number.')
        product.stock = payload.stock
        await saveStore(store)
        return sendJson(response, 200, { id, name: product.name, stock: product.stock, active: product.active })
      }
    }

    if (pathname === ordersPath && method === 'GET') {
      return sendJson(response, 200, [...store.orders].sort((a, b) => b.placedAt.localeCompare(a.placedAt)))
    }

    if (pathname === ordersPath && method === 'POST') {
      const payload = await readJsonBody(request)
      validateCustomer(payload.customer)
      if (!Array.isArray(payload.items) || payload.items.length === 0) fail(400, 'An order must contain at least one product.')
      const requestedItems = new Map()
      for (const item of payload.items) {
        if (!item || typeof item.id !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1) {
          fail(400, 'Each order item needs a product ID and positive whole-number quantity.')
        }
        requestedItems.set(item.id, (requestedItems.get(item.id) || 0) + item.quantity)
      }

      const orderItems = []
      for (const [id, quantity] of requestedItems) {
        const product = store.products.find((entry) => entry.id === id && entry.active !== false)
        if (!product) fail(404, `Product "${id}" is unavailable.`)
        if (quantity > product.stock) fail(409, `${product.name} has only ${product.stock} in stock.`)
        orderItems.push({
          id: product.id,
          name: product.name,
          emoji: product.emoji,
          price: product.price,
          quantity,
          lineTotal: product.price * quantity,
        })
      }

      const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0)
      const deliveryFee = subtotal === 0 || subtotal >= 299 ? 0 : 25
      const order = {
        id: makeOrderId(),
        customer: {
          name: payload.customer.name.trim(),
          phone: payload.customer.phone.replace(/\s+/g, ''),
          address: payload.customer.address.trim(),
        },
        items: orderItems,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        status: 'pending',
        placedAt: new Date().toISOString(),
      }

      for (const item of orderItems) {
        const product = store.products.find((entry) => entry.id === item.id)
        product.stock -= item.quantity
      }
      store.orders.push(order)
      await saveStore(store)
      return sendJson(response, 201, order)
    }

    if (pathname.startsWith(`${ordersPath}/`)) {
      const id = getIdFromPath(pathname, `${ordersPath}/`)
      const order = store.orders.find((entry) => entry.id === id)
      if (!order) return sendJson(response, 404, { error: 'Order not found.' })
      if (method === 'GET') return sendJson(response, 200, order)
      if (method === 'PATCH') {
        const payload = await readJsonBody(request)
        if (!orderStatuses.includes(payload.status)) fail(400, 'Choose a supported order status.')
        if (order.status === 'cancelled') fail(409, 'A cancelled order cannot be changed.')
        if (payload.status === 'cancelled') {
          if (order.status === 'out-for-delivery' || order.status === 'delivered') {
            fail(409, 'An order cannot be cancelled after dispatch.')
          }
          for (const item of order.items) {
            const product = store.products.find((entry) => entry.id === item.id)
            if (product) product.stock += item.quantity
          }
        }
        order.status = payload.status
        await saveStore(store)
        return sendJson(response, 200, order)
      }
    }

    return sendJson(response, 405, { error: 'Method not allowed.' })
  }

  return createHttpServer((request, response) => {
    withStoreLock(() => handleRequest(request, response)).catch((error) => {
      if (response.headersSent) {
        response.destroy(error)
        return
      }
      const status = Number.isInteger(error.status) ? error.status : 500
      if (status === 500) console.error('Dashora API request failed.', error)
      sendJson(response, status, { error: status === 500 ? 'The API could not complete the request.' : error.message })
    })
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.API_PORT || 4174)
  const server = createServer()
  server.listen(port, '127.0.0.1', () => {
    console.log(`Dashora API listening on http://127.0.0.1:${port}`)
  })
}
