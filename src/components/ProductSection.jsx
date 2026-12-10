import { SearchX } from 'lucide-react'
import { categories } from '../data/categories'
import { useCatalog } from '../hooks/useCatalog'
import ProductCard from './ProductCard'
import './catalog.css'

export default function ProductSection({ search, selectedCategory, onClear }) {
  const { products, error } = useCatalog()
  const query = search.trim().toLowerCase()
  const filtered = products.filter((product) => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    const categoryName = categories.find((category) => category.id === product.category)?.name || product.category
    const matchesQuery = !query || product.name.toLowerCase().includes(query) || categoryName.toLowerCase().includes(query) || product.detail.toLowerCase().includes(query)
    return matchesCategory && matchesQuery
  })

  return (
    <section className="product-section section-wrap" id="shop">
      {error && <p className="catalog-error" role="status">Live catalogue unavailable: {error} Showing the demo catalogue.</p>}
      <div className="section-heading products-heading">
        <div>
          <span className="eyebrow">{search ? 'YOUR SEARCH, DELIVERED' : 'THE NEIGHBOURHOOD FAVOURITES'}</span>
          <h2>{search ? 'Search results' : selectedCategory === 'all' ? 'Popular near you' : selectedCategory.replace('-', ' & ')}</h2>
        </div>
        <span className="product-count">{filtered.length} lovely finds</span>
      </div>
      {filtered.length > 0 ? (
        <div className="product-grid">
          {filtered.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
        </div>
      ) : (
        <div className="empty-search">
          <span className="empty-search-icon"><SearchX size={27} /></span>
          <h3>No matching goodies just yet</h3>
          <p>Try another product or category — there’s plenty to discover.</p>
          <button className="button button-dark" onClick={onClear}>Clear filters</button>
        </div>
      )}
    </section>
  )
}
