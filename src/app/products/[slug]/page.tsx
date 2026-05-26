import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  getProductBySlug, getRelatedProducts, formatPrice, getAllProducts
} from '@/lib/products'
import ProductActions from '@/components/ProductActions'
import ProductCard from '@/components/ProductCard'

export const dynamic = 'force-dynamic'
export const dynamicParams = true
import { SHIPPING_OPTIONS } from '@/lib/types'
import { Shield, Truck, RotateCcw, Star, ChevronRight, Package } from 'lucide-react'
import type { Metadata } from 'next'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug)
  if (!product) return {}
  return {
    title:       product.name,
    description: product.metaDescription ?? product.shortDescription,
    openGraph: {
      title:  product.name,
      images: product.images[0] ? [{ url: product.images[0].url }] : [],
    },
  }
}

export async function generateStaticParams() {
  const products = await getAllProducts()
  return products.map((p) => ({ slug: p.slug }))
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(params.slug)
  if (!product) notFound()

  const related = await getRelatedProducts(product, 4)

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-purple-500 mb-8">
        <Link href="/"         className="hover:text-gold-400 transition-colors">Strona główna</Link>
        <ChevronRight size={12} />
        <Link href="/products" className="hover:text-gold-400 transition-colors">Produkty</Link>
        {product.categoryNames[0] && (
          <>
            <ChevronRight size={12} />
            <span className="text-purple-400">{product.categoryNames[0]}</span>
          </>
        )}
        <ChevronRight size={12} />
        <span className="text-purple-300 truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-12 mb-16">

        {/* ─── Images ───────────────────────────────────── */}
        <ProductImages product={product} />

        {/* ─── Info ─────────────────────────────────────── */}
        <div>
          {/* Brand */}
          <Link
            href={`/brand/${product.brand.slug}`}
            className="text-xs font-semibold tracking-[0.2em] text-gold-500 hover:text-gold-300 uppercase mb-2 block"
          >
            {product.brand.name}
          </Link>

          {/* Name */}
          <h1 className="font-display text-3xl md:text-4xl text-purple-100 font-light leading-tight mb-4">
            {product.name}
          </h1>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {[1,2,3,4,5].map((s) => (
                  <Star
                    key={s}
                    size={14}
                    className={s <= Math.round(product.rating!) ? 'text-gold-400 fill-gold-400' : 'text-purple-700'}
                  />
                ))}
              </div>
              <span className="text-xs text-purple-400">{product.rating}/5 ({product.reviewCount} opinii)</span>
            </div>
          )}

          {/* Badges */}
          <div className="flex gap-2 mb-5">
            {product.isNew    && <span className="badge-new">NOWOŚĆ</span>}
            {discount > 0     && <span className="badge-sale">-{discount}%</span>}
            {!product.inStock && <span className="bg-gray-800/80 text-gray-400 text-[9px] font-bold tracking-wider uppercase px-2 py-0.5">CHWILOWO BRAK</span>}
          </div>

          {/* Short description */}
          <p className="text-purple-300 text-sm leading-relaxed mb-6">{product.shortDescription}</p>

          {/* Price */}
          <div className="flex items-end gap-4 mb-8">
            <div className="price-main text-4xl">{formatPrice(product.price)}</div>
            {product.originalPrice && (
              <div>
                <div className="price-original">{formatPrice(product.originalPrice)}</div>
                <div className="text-gold-400 text-xs font-semibold">Oszczędzasz {formatPrice(product.originalPrice - product.price)}</div>
              </div>
            )}
          </div>

          {/* Free shipping info */}
          <div className="card-satin p-3 mb-6 flex items-center gap-2 text-xs">
            <Truck size={14} className="text-gold-500 flex-shrink-0" />
            <span className="text-purple-300">
              Darmowa dostawa od <strong className="text-gold-400">147 zł</strong> — DPD Pickup Automat
            </span>
          </div>

          {/* Add to cart actions (client component) */}
          <ProductActions product={product} />

          {/* SKU */}
          <p className="text-[11px] text-purple-600 mt-4">
            Indeks: {product.sku}
          </p>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 mt-8 pt-8 border-t border-purple-800/30">
            {[
              { icon: Shield,     text: 'Bezpieczne zakupy' },
              { icon: RotateCcw,  text: 'Zwrot 30 dni' },
              { icon: Truck,      text: 'Wysyłka dziś' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="text-center">
                <Icon size={18} className="text-gold-500 mx-auto mb-1" />
                <span className="text-[10px] text-purple-400 tracking-wide">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Details tabs ─────────────────────────────────── */}
      <ProductDetails product={product} />

      {/* ─── Shipping table ───────────────────────────────── */}
      <section className="mb-16">
        <h2 className="font-display text-2xl text-gold-400 font-light mb-6 flex items-center gap-2">
          <Package size={20} />
          Dostawa i wysyłka
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gold-500/20">
                <th className="text-left py-3 px-4 text-xs font-semibold tracking-wider text-gold-500 uppercase">Metoda</th>
                <th className="text-center py-3 px-4 text-xs font-semibold tracking-wider text-gold-500 uppercase">Czas</th>
                <th className="text-center py-3 px-4 text-xs font-semibold tracking-wider text-gold-500 uppercase">Cena</th>
                <th className="text-center py-3 px-4 text-xs font-semibold tracking-wider text-gold-500 uppercase">Darmowa od</th>
              </tr>
            </thead>
            <tbody>
              {SHIPPING_OPTIONS.filter((o) => !o.isCod).map((opt, i) => (
                <tr
                  key={opt.id}
                  className={`border-b border-purple-800/20 hover:bg-purple-900/20 transition-colors ${
                    i === 0 ? 'bg-gold-500/5' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-purple-200">{opt.name}</td>
                  <td className="py-3 px-4 text-center text-purple-400">{opt.estimatedDays}</td>
                  <td className="py-3 px-4 text-center font-semibold text-gold-400">{formatPrice(opt.price)}</td>
                  <td className="py-3 px-4 text-center text-green-400 text-xs font-semibold">
                    {opt.freeFrom ? formatPrice(opt.freeFrom) : '—'}
                  </td>
                </tr>
              ))}
              {/* COD separator */}
              <tr className="border-b border-gold-500/10">
                <td colSpan={4} className="py-2 px-4 text-[10px] text-purple-500 tracking-widest uppercase font-semibold">
                  Płatność przy odbiorze (pobranie)
                </td>
              </tr>
              {SHIPPING_OPTIONS.filter((o) => o.isCod).map((opt) => (
                <tr
                  key={opt.id}
                  className="border-b border-purple-800/20 hover:bg-purple-900/20 transition-colors"
                >
                  <td className="py-3 px-4 text-purple-200">{opt.name}</td>
                  <td className="py-3 px-4 text-center text-purple-400">{opt.estimatedDays}</td>
                  <td className="py-3 px-4 text-center font-semibold text-gold-400">{formatPrice(opt.price)}</td>
                  <td className="py-3 px-4 text-center text-green-400 text-xs font-semibold">
                    {opt.freeFrom ? formatPrice(opt.freeFrom) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-purple-500 mt-3">
          Zamów i opłać do 15:00 (pon–pt) — wysyłamy tego samego dnia roboczego.
        </p>
      </section>

      {/* ─── Related products ─────────────────────────────── */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-2xl text-purple-100 font-light mb-8">
            Może Cię zainteresować
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

// ─── Sub-components ─────────────────────────────────────────

function ProductImages({ product }: { product: Awaited<ReturnType<typeof getProductBySlug>> }) {
  if (!product) return null
  const imgs = product.images
  return (
    <div className="space-y-3">
      <div className="aspect-square relative overflow-hidden card-satin rounded-sm">
        {imgs[0] ? (
          <Image
            src={imgs[0].url}
            alt={imgs[0].alt || product.name}
            fill
            className="object-contain p-8"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-purple-700">
            <Package size={64} />
          </div>
        )}
      </div>
      {imgs.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {imgs.slice(0, 4).map((img, i) => (
            <div key={i} className="aspect-square relative overflow-hidden card-satin rounded-sm cursor-pointer hover:border-gold-500/50">
              <Image
                src={img.url}
                alt={img.alt || `${product.name} ${i + 1}`}
                fill
                className="object-contain p-2"
                sizes="100px"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProductDetails({ product }: { product: Awaited<ReturnType<typeof getProductBySlug>> }) {
  if (!product) return null
  return (
    <section className="mb-16 grid lg:grid-cols-2 gap-8">
      {/* Description */}
      <div>
        <h2 className="font-display text-2xl text-gold-400 font-light mb-4">Opis produktu</h2>
        <div className="divider-gold" />
        <div
          className="text-purple-300 text-sm leading-relaxed space-y-3 prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: product.description.replace(/\n/g, '<br/>') }}
        />
      </div>

      {/* Attributes */}
      <div>
        <h2 className="font-display text-2xl text-gold-400 font-light mb-4">Szczegóły</h2>
        <div className="divider-gold" />
        <dl className="space-y-2">
          {product.attributes.map((attr) => (
            <div key={attr.name} className="flex gap-4 py-2 border-b border-purple-800/20">
              <dt className="text-xs font-semibold tracking-wider text-purple-400 uppercase w-32 flex-shrink-0">
                {attr.name}
              </dt>
              <dd className="text-sm text-purple-200">{attr.value}</dd>
            </div>
          ))}
        </dl>

        {/* Ingredients */}
        {product.ingredients && (
          <div className="mt-6">
            <h3 className="text-xs font-semibold tracking-[0.15em] text-gold-500 uppercase mb-2">Skład</h3>
            <p className="text-[11px] text-purple-500 leading-relaxed">{product.ingredients}</p>
          </div>
        )}

        {/* Producer */}
        {product.producer && (
          <div className="mt-6 card-satin p-4 text-xs space-y-1">
            <p className="text-gold-500 font-semibold tracking-wider uppercase mb-2">Producent</p>
            <p className="text-purple-300">{product.producer.name}</p>
            <p className="text-purple-400">{product.producer.address}, {product.producer.city}</p>
            <p className="text-purple-400">{product.producer.email}</p>
          </div>
        )}
      </div>
    </section>
  )
}
