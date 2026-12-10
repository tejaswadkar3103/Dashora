import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { createServer } from '../server.js'

let server
let baseUrl
let temporaryDirectory

before(async () => {
  temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), 'dashora-api-'))
  server = createServer({ dataFile: path.join(temporaryDirectory, 'store.json') })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  await rm(temporaryDirectory, { recursive: true, force: true })
})

async function request(route, options) {
  const response = await fetch(`${baseUrl}${route}`, options)
  const body = await response.json()
  return { response, body }
}

test('health and product catalogue are served from the API', async () => {
  const health = await request('/api/health')
  assert.equal(health.response.status, 200)
  assert.deepEqual(health.body, { status: 'ok' })

  const catalogue = await request('/api/products')
  assert.equal(catalogue.response.status, 200)
  assert.equal(catalogue.body.length, 24)
  assert.equal(catalogue.body[0].stock, 20)
})

test('product APIs validate and persist catalogue and inventory changes', async () => {
  const added = await request('/api/products', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Pears',
      detail: '3 pcs · fresh',
      category: 'fruits',
      emoji: '🍐',
      image: '',
      price: 85,
      stock: 7,
    }),
  })
  assert.equal(added.response.status, 201)
  assert.equal(added.body.id, 'test-pears')

  const changed = await request(`/api/products/${added.body.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ price: 90 }),
  })
  assert.equal(changed.body.price, 90)

  const stock = await request(`/api/inventory/${added.body.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ stock: 5 }),
  })
  assert.equal(stock.body.stock, 5)

  const invalidStock = await request(`/api/inventory/${added.body.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ stock: -1 }),
  })
  assert.equal(invalidStock.response.status, 400)
})

test('orders use server prices, reserve inventory, and restock on cancellation', async () => {
  const before = await request('/api/inventory/bananas')
  const placed = await request('/api/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      customer: { name: 'Aanya Sharma', phone: '9876543210', address: '12 Main Road, Bengaluru' },
      items: [{ id: 'bananas', quantity: 2 }],
    }),
  })
  assert.equal(placed.response.status, 201)
  assert.equal(placed.body.subtotal, 84)
  assert.equal(placed.body.deliveryFee, 25)
  assert.equal(placed.body.total, 109)
  assert.equal(placed.body.status, 'pending')

  const afterOrder = await request('/api/inventory/bananas')
  assert.equal(afterOrder.body.stock, before.body.stock - 2)

  const cancelled = await request(`/api/orders/${placed.body.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ status: 'cancelled' }),
  })
  assert.equal(cancelled.body.status, 'cancelled')
  const afterCancellation = await request('/api/inventory/bananas')
  assert.equal(afterCancellation.body.stock, before.body.stock)
})

test('invalid orders and insufficient stock are rejected without changing inventory', async () => {
  const invalid = await request('/api/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ customer: {}, items: [] }),
  })
  assert.equal(invalid.response.status, 400)

  const stockBefore = await request('/api/inventory/apples')
  const unavailable = await request('/api/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      customer: { name: 'Aanya Sharma', phone: '9876543210', address: '12 Main Road, Bengaluru' },
      items: [{ id: 'apples', quantity: stockBefore.body.stock + 1 }],
    }),
  })
  assert.equal(unavailable.response.status, 409)
  const stockAfter = await request('/api/inventory/apples')
  assert.equal(stockAfter.body.stock, stockBefore.body.stock)
})
