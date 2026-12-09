import { useState } from 'react'
import CategorySection from '../components/CategorySection'
import Hero from '../components/Hero'
import ProductSection from '../components/ProductSection'
import PromoBanner from '../components/PromoBanner'

export default function Home({ search, onSearch }) {
  const [selectedCategory, setSelectedCategory] = useState('all')

  function selectCategory(category) {
    setSelectedCategory(category)
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main>
      <Hero />
      <div id="categories"><CategorySection selectedCategory={selectedCategory} onSelectCategory={selectCategory} /></div>
      <PromoBanner />
      <ProductSection search={search} selectedCategory={selectedCategory} onClear={() => { onSearch(''); setSelectedCategory('all') }} />
    </main>
  )
}
