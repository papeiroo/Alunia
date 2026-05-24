import { getAllProducts, getCategoryBySlug, getAllCategories, getAllBrands } from '@/lib/products'
import { notFound } from 'next/navigation'
import ProductGrid from '@/components/ProductGrid'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cat = await getCategoryBySlug(params.slug)
  if (!cat) return {}
  return {
    title:       `${cat.name} — Kosmetyki`,
    description: `Przeglądaj ${cat.name} — profesjonalne kosmetyki najlepszych marek.`,
  }
}

// Handle special virtual categories
const VIRTUAL_CATEGORIES: Record<string, { name: string; tag?: string; isNew?: boolean; isOnSale?: boolean }> = {
  'nowosci':  { name: 'Nowości',  isNew: true },
  'promocje': { name: 'Promocje', isOnSale: true },
  'outlet':   { name: 'Outlet',   tag: 'outlet' },
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = params

  // Check virtual categories
  const virtual = VIRTUAL_CATEGORIES[slug]

  let categoryName = ''
  let products     = []
  let category     = null

  if (virtual) {
    categoryName = virtual.name
    const all = await getAllProducts()
    products = all.filter((p) => {
      if (virtual.isNew)    return p.isNew
      if (virtual.isOnSale) return p.isOnSale
      if (virtual.tag)      return p.tags.includes(virtual.tag)
      return false
    })
  } else {
    category = await getCategoryBySlug(slug)
    if (!category) notFound()
    categoryName = category.name
    products = await getAllProducts({ categories: [category.id] })
  }

  const [allCats, brands] = await Promise.all([getAllCategories(), getAllBrands()])

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-purple-500 mb-8">
        <Link href="/" className="hover:text-gold-400 transition-colors">Strona główna</Link>
        <ChevronRight size={12} />
        <span className="text-purple-300">{categoryName}</span>
      </nav>

      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display text-4xl text-purple-100 font-light">
          {categoryName.split(' ').slice(0, -1).join(' ')}{' '}
          <span className="text-gold-gradient">{categoryName.split(' ').slice(-1)}</span>
        </h1>
        <p className="text-purple-400 text-sm mt-2">{products.length} produktów</p>
      </div>

      <ProductGrid
        products={products}
        categories={allCats}
        brands={brands}
        currentFilters={{ categories: category ? [category.id] : [] }}
      />
    </div>
  )
}
