import { NextRequest, NextResponse } from 'next/server'
import { getAllProducts } from '@/lib/products'
import type { ProductFilters } from '@/lib/types'

export async function GET(req: NextRequest) {
  const sp       = req.nextUrl.searchParams
  const filters: ProductFilters = {
    search:     sp.get('search')    ?? undefined,
    categories: sp.get('category') ? [sp.get('category')!] : undefined,
    brands:     sp.get('brand')    ? [sp.get('brand')!]    : undefined,
    minPrice:   sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined,
    maxPrice:   sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined,
    inStock:    sp.get('inStock') === 'true',
    sortBy:     (sp.get('sort') as ProductFilters['sortBy']) ?? 'newest',
  }

  const products = await getAllProducts(filters)

  return NextResponse.json({
    products,
    total: products.length,
  })
}
