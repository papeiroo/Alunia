import type { Product, Category, Brand, ProductFilters } from './types'

// ─── Load scraped data ─────────────────────────────────────
// In production this comes from your DB / API.
// During development it reads the JSON produced by scraper.py.

let _products: Product[] | null = null
let _categories: Category[] | null = null
let _brands: Brand[] | null = null

async function loadData() {
  if (_products) return

  try {
    const data = await import('../data/products.json')
    _products   = (data as any).products   ?? []
    _categories = (data as any).categories ?? []
    _brands     = (data as any).brands     ?? []
  } catch {
    // Fallback to empty arrays if no scraped data yet
    _products   = []
    _categories = []
    _brands     = []
  }
}

// ─── Public API ───────────────────────────────────────────

export async function getAllProducts(filters?: ProductFilters): Promise<Product[]> {
  await loadData()
  let items = [...(_products ?? [])]

  if (filters?.search) {
    const q = filters.search.toLowerCase()
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    )
  }

  if (filters?.categories?.length) {
    items = items.filter((p) =>
      p.categories.some((c) => filters.categories!.includes(c))
    )
  }

  if (filters?.brands?.length) {
    items = items.filter((p) => filters.brands!.includes(p.brand.id))
  }

  if (filters?.minPrice !== undefined) {
    items = items.filter((p) => p.price >= filters.minPrice!)
  }

  if (filters?.maxPrice !== undefined) {
    items = items.filter((p) => p.price <= filters.maxPrice!)
  }

  if (filters?.inStock) {
    items = items.filter((p) => p.inStock)
  }

  if (filters?.tags?.length) {
    items = items.filter((p) =>
      filters.tags!.some((t) => p.tags.includes(t))
    )
  }

  switch (filters?.sortBy) {
    case 'price-asc':
      items.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      items.sort((a, b) => b.price - a.price)
      break
    case 'name-asc':
      items.sort((a, b) => a.name.localeCompare(b.name, 'pl'))
      break
    case 'newest':
      items.sort((a, b) =>
        new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime()
      )
      break
    case 'discount':
      items.sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0))
      break
  }

  return items
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  await loadData()
  return _products?.find((p) => p.slug === slug)
}

export async function getProductById(id: string): Promise<Product | undefined> {
  await loadData()
  return _products?.find((p) => p.id === id)
}

export async function getRelatedProducts(product: Product, limit = 8): Promise<Product[]> {
  await loadData()
  return (
    _products
      ?.filter(
        (p) =>
          p.id !== product.id &&
          (p.brand.id === product.brand.id ||
            p.categories.some((c) => product.categories.includes(c)))
      )
      .slice(0, limit) ?? []
  )
}

export async function getAllCategories(): Promise<Category[]> {
  await loadData()
  return _categories ?? []
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  await loadData()
  return _categories?.find((c) => c.slug === slug)
}

export async function getAllBrands(): Promise<Brand[]> {
  await loadData()
  return _brands ?? []
}

export async function getBrandBySlug(slug: string): Promise<Brand | undefined> {
  await loadData()
  return _brands?.find((b) => b.slug === slug)
}

export async function getNewProducts(limit = 12): Promise<Product[]> {
  await loadData()
  return (
    _products
      ?.filter((p) => p.isNew)
      .slice(0, limit) ?? []
  )
}

export async function getSaleProducts(limit = 12): Promise<Product[]> {
  await loadData()
  return (
    _products
      ?.filter((p) => p.isOnSale)
      .sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0))
      .slice(0, limit) ?? []
  )
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    minimumFractionDigits: 2,
  }).format(price)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
