import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api/client'
import { products as demoProducts } from '../data/products'
import { CatalogContext } from './catalog-context'

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(demoProducts)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshProducts = useCallback(async () => {
    try {
      const currentProducts = await apiRequest('/products')
      setProducts(currentProducts)
      setError('')
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load the live product catalogue.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    apiRequest('/products')
      .then((currentProducts) => {
        if (active) {
          setProducts(currentProducts)
          setError('')
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load the live product catalogue.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const value = useMemo(() => ({ products, loading, error, refreshProducts }), [products, loading, error, refreshProducts])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}
