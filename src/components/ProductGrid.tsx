'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import ProductCard from './ProductCard'
import type { Product, Category, Brand, ProductFilters } from '@/lib/types'
import { SlidersHorizontal, ChevronDown, X } from 'lucide-react'

interface Props {
  products:       Product[]
  categories:     Category[]
  brands:         Brand[]
  currentFilters: ProductFilters
}

const SORT_OPTIONS = [
  { value: 'newest',    label: 'Najnowsze' },
  { value: 'price-asc', label: 'Cena rosnąco' },
  { value: 'price-desc', label: 'Cena malejąco' },
  { value: 'discount',  label: 'Największa zniżka' },
  { value: 'name-asc',  label: 'Nazwa A-Z' },
]

export default function ProductGrid({ products, categories, brands, currentFilters }: Props) {
  const router        = useRouter()
  const searchParams  = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [priceMin, setPriceMin] = useState(currentFilters.minPrice?.toString() ?? '')
  const [priceMax, setPriceMax] = useState(currentFilters.maxPrice?.toString() ?? '')

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else        params.delete(key)
    startTransition(() => router.push(`/products?${params.toString()}`))
  }

  const applyPrice = () => {
    const params = new URLSearchParams(searchParams.toString())
    if (priceMin) params.set('minPrice', priceMin)
    else          params.delete('minPrice')
    if (priceMax) params.set('maxPrice', priceMax)
    else          params.delete('maxPrice')
    startTransition(() => router.push(`/products?${params.toString()}`))
  }

  const clearAll = () => {
    startTransition(() => router.push('/products'))
  }

  const hasFilters = searchParams.toString().length > 0

  return (
    <div className="flex gap-8">

      {/* Sidebar */}
      <aside
        className={`
          w-64 flex-shrink-0
          fixed lg:static inset-y-0 left-0 z-50
          lg:translate-x-0 transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          bg-satin-dark lg:bg-transparent
          overflow-y-auto lg:overflow-visible
          p-6 lg:p-0
        `}
      >
        <div className="space-y-8">
          {/* Clear filters */}
          {hasFilters && (
            <button
              onClick={clearAll}
              className="text-xs text-gold-500 hover:text-gold-300 flex items-center gap-1 transition-colors"
            >
              <X size={12} /> Wyczyść filtry
            </button>
          )}

          {/* Sort (mobile) */}
          <div className="lg:hidden">
            <h3 className="text-xs font-semibold tracking-[0.15em] text-gold-500 uppercase mb-3">Sortuj</h3>
            <select
              value={searchParams.get('sort') ?? 'newest'}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="input-luxury text-sm"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Categories */}
          {categories.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold tracking-[0.15em] text-gold-500 uppercase mb-3">
                Kategorie
              </h3>
              <div className="space-y-1">
                {categories.slice(0, 20).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => updateParam('category', cat.id)}
                    className={`block w-full text-left text-sm px-2 py-1.5 rounded-sm transition-colors ${
                      searchParams.get('category') === cat.id
                        ? 'text-gold-400 bg-purple-900/40'
                        : 'text-purple-300 hover:text-gold-300 hover:bg-purple-900/20'
                    }`}
                  >
                    {cat.name}
                    {cat.productCount !== undefined && (
                      <span className="ml-1 text-purple-500 text-xs">({cat.productCount})</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Price range */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.15em] text-gold-500 uppercase mb-3">
              Cena (PLN)
            </h3>
            <div className="flex gap-2 items-center mb-2">
              <input
                type="number"
                placeholder="Od"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="input-luxury text-sm w-full"
                min={0}
              />
              <span className="text-purple-500 text-xs">—</span>
              <input
                type="number"
                placeholder="Do"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="input-luxury text-sm w-full"
                min={0}
              />
            </div>
            <button
              onClick={applyPrice}
              className="btn-outline-gold w-full py-2 text-xs"
            >
              Zastosuj
            </button>
          </div>

          {/* Brands */}
          {brands.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold tracking-[0.15em] text-gold-500 uppercase mb-3">
                Marki
              </h3>
              <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
                {brands.map((brand) => (
                  <button
                    key={brand.id}
                    onClick={() => updateParam('brand', brand.id)}
                    className={`block w-full text-left text-sm px-2 py-1 rounded-sm transition-colors ${
                      searchParams.get('brand') === brand.id
                        ? 'text-gold-400 bg-purple-900/40'
                        : 'text-purple-300 hover:text-gold-300 hover:bg-purple-900/20'
                    }`}
                  >
                    {brand.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* In stock */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={searchParams.get('inStock') === 'true'}
                onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : null)}
                className="accent-gold-500 w-4 h-4"
              />
              <span className="text-sm text-purple-300">Tylko dostępne</span>
            </label>
          </div>

          {/* Tags */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.15em] text-gold-500 uppercase mb-3">
              Filtry
            </h3>
            <div className="flex flex-wrap gap-2">
              {['nowy', 'promocja', 'outlet'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => updateParam('tag', tag)}
                  className={`text-[10px] font-semibold uppercase tracking-wider px-3 py-1.5 border transition-all ${
                    searchParams.get('tag') === tag
                      ? 'border-gold-500 text-gold-400 bg-gold-500/10'
                      : 'border-purple-700/40 text-purple-400 hover:border-gold-500/40 hover:text-gold-400'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile close */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden mt-8 btn-outline-gold w-full py-2 text-xs"
        >
          Zamknij filtry
        </button>
      </aside>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          {/* Mobile filter toggle */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden btn-outline-gold px-4 py-2 text-xs flex items-center gap-2"
          >
            <SlidersHorizontal size={14} />
            Filtry
          </button>

          {/* Sort */}
          <div className="hidden lg:flex items-center gap-3 ml-auto">
            <span className="text-xs text-purple-400">Sortuj:</span>
            <select
              value={searchParams.get('sort') ?? 'newest'}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="input-luxury text-xs py-2 pr-8"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Grid */}
        {products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-purple-400 text-lg font-display">Brak produktów spełniających kryteria.</p>
            <button onClick={clearAll} className="btn-outline-gold mt-4 px-6 py-2 text-xs">
              Wyczyść filtry
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 transition-opacity ${
              isPending ? 'opacity-50' : 'opacity-100'
            }`}
          >
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 8} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
