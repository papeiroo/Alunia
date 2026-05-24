import { getAllProducts, getAllCategories, getAllBrands } from '@/lib/products'
import ProductGrid from '@/components/ProductGrid'
import type { ProductFilters } from '@/lib/types'

interface SearchParams {
  search?:     string
  category?:   string
  brand?:      string
  minPrice?:   string
  maxPrice?:   string
  inStock?:    string
  sort?:       string
  tag?:        string
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const filters: ProductFilters = {
    search:     searchParams.search,
    categories: searchParams.category ? [searchParams.category] : undefined,
    brands:     searchParams.brand    ? [searchParams.brand]    : undefined,
    minPrice:   searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
    maxPrice:   searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
    inStock:    searchParams.inStock === 'true',
    tags:       searchParams.tag ? [searchParams.tag] : undefined,
    sortBy:     (searchParams.sort as ProductFilters['sortBy']) ?? 'newest',
  }

  const [products, categories, brands] = await Promise.all([
    getAllProducts(filters),
    getAllCategories(),
    getAllBrands(),
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Page header */}
      <div className="mb-10">
        <p className="text-xs font-semibold tracking-[0.25em] text-gold-500 uppercase mb-2">Sklep</p>
        <h1 className="font-display text-4xl text-purple-100 font-light">
          {searchParams.search
            ? <>Wyniki dla: <span className="text-gold-gradient">"{searchParams.search}"</span></>
            : <>Wszystkie <span className="text-gold-gradient">Produkty</span></>}
        </h1>
        <p className="text-purple-400 text-sm mt-2">{products.length} produktów</p>
      </div>

      <ProductGrid
        products={products}
        categories={categories}
        brands={brands}
        currentFilters={filters}
      />
    </div>
  )
}
