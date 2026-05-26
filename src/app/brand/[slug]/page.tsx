import { getAllProducts, getBrandBySlug, getAllBrands } from '@/lib/products'
import { notFound } from 'next/navigation'
import ProductCard from '@/components/ProductCard'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
export const dynamicParams = true

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = await getBrandBySlug(params.slug)
  if (!brand) return {}
  return { title: `${brand.name} — Kosmetyki`, description: `Produkty marki ${brand.name}.` }
}

export async function generateStaticParams() {
  const brands = await getAllBrands()
  return brands.map((b) => ({ slug: b.slug }))
}

export default async function BrandPage({ params }: Props) {
  const brand = await getBrandBySlug(params.slug)
  if (!brand) notFound()

  const allProducts = await getAllProducts()
  const products    = allProducts.filter((p) => p.brand.id === brand.id)

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <nav className="flex items-center gap-2 text-xs text-purple-500 mb-8">
        <Link href="/"         className="hover:text-gold-400 transition-colors">Strona główna</Link>
        <ChevronRight size={12} />
        <Link href="/products" className="hover:text-gold-400 transition-colors">Produkty</Link>
        <ChevronRight size={12} />
        <span className="text-purple-300">{brand.name}</span>
      </nav>

      <div className="flex items-start gap-6 mb-10">
        {brand.logoUrl && (
          <img src={brand.logoUrl} alt={brand.name} className="h-16 object-contain filter brightness-0 invert opacity-60" />
        )}
        <div>
          <h1 className="font-display text-4xl text-purple-100 font-light">
            <span className="text-gold-gradient">{brand.name}</span>
          </h1>
          <p className="text-purple-400 text-sm mt-2">{products.length} produktów</p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-purple-400">Brak produktów dla tej marki.</p>
          <p className="text-purple-500 text-xs mt-2">Uruchom scraper, aby pobrać produkty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 8} />
          ))}
        </div>
      )}
    </div>
  )
}
