import { ArrowRight } from 'lucide-react'
import { categories } from '../data/categories'

export default function CategorySection({ selectedCategory, onSelectCategory }) {
  return (
    <section className="category-section section-wrap">
      <div className="section-heading category-heading">
        <div><span className="eyebrow">A LITTLE BIT OF EVERYTHING</span><h2>Shop by category</h2></div>
        <button className="text-button" onClick={() => onSelectCategory('all')}>View all <ArrowRight size={16} /></button>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <button
            className={`category-card${selectedCategory === category.id ? ' is-selected' : ''}`}
            key={category.id}
            onClick={() => onSelectCategory(selectedCategory === category.id ? 'all' : category.id)}
            aria-pressed={selectedCategory === category.id}
          >
            <span className="category-image" style={{ backgroundColor: category.tone }}>
              <span className="category-fallback" aria-hidden="true">{category.emoji}</span>
              <img src={category.image} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} />
            </span>
            <span className="category-name">{category.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
