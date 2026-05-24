'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { ShoppingBag, Heart, Eye, Star } from 'lucide-react'
import { useCartStore, useWishlistStore } from '@/lib/store'
import { formatPrice } from '@/lib/products'
import type { Product } from '@/lib/types'
import toast from 'react-hot-toast'

interface Props {
  product: Product
  priority?: boolean
}

export default function ProductCard({ product, priority = false }: Props) {
  const [hovered, setHovered] = useState(false)
  const [adding,  setAdding]  = useState(false)

  const addItem  = useCartStore((s) => s.addItem)
  const toggle   = useWishlistStore((s) => s.toggle)
  const inWish   = useWishlistStore((s) => s.has(product.id))

  const img        = product.images[0]
  const img2       = product.images[1]
  const discount   = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setAdding(true)
    addItem(product, 1)
    toast.success(`${product.name.slice(0, 40)}… dodano do koszyka`)
    setTimeout(() => setAdding(false), 600)
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggle(product.id)
    toast(inWish ? 'Usunięto z listy życzeń' : 'Dodano do listy życzeń', {
      icon: inWish ? '💔' : '❤️',
    })
  }

  return (
    <article
      className="group relative card-satin overflow-hidden rounded-sm animate-fade-up"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image area */}
      <Link href={`/products/${product.slug}`} className="block relative">
        <div className="product-img-wrap aspect-[3/4] bg-gradient-to-b from-purple-900/20 to-purple-950/40">
          {img ? (
            <Image
              src={hovered && img2 ? img2.url : img.url}
              alt={img.alt || product.name}
              fill
              className="object-contain p-4 transition-all duration-500"
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ShoppingBag size={48} className="text-purple-700/40" />
            </div>
          )}

          {/* Overlay on hover */}
          <div
            className={`absolute inset-0 bg-purple-950/40 flex items-end justify-center pb-4 transition-opacity duration-300 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Link
              href={`/products/${product.slug}`}
              className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest text-gold-300 border border-gold-500/40 px-3 py-1.5 hover:border-gold-400 transition-colors"
            >
              <Eye size={11} />
              PODGLĄD
            </Link>
          </div>
        </div>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isNew      && <span className="badge-new">NOWOŚĆ</span>}
          {discount > 0       && <span className="badge-sale">-{discount}%</span>}
          {product.isOutlet   && <span className="badge-sale">OUTLET</span>}
          {!product.inStock   && (
            <span className="bg-gray-800/80 text-gray-300 text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5">
              BRAK
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={handleWishlist}
          className={`absolute top-2 right-2 p-1.5 rounded-full transition-all duration-200 ${
            inWish
              ? 'bg-gold-500/20 text-gold-400'
              : 'bg-purple-950/60 text-purple-400 opacity-0 group-hover:opacity-100'
          }`}
          aria-label="Lista życzeń"
        >
          <Heart size={14} fill={inWish ? 'currentColor' : 'none'} />
        </button>
      </Link>

      {/* Content */}
      <div className="p-4">
        {/* Brand */}
        <Link
          href={`/brand/${product.brand.slug}`}
          className="text-[10px] font-semibold tracking-[0.15em] text-gold-500/70 hover:text-gold-400 uppercase mb-1 block"
        >
          {product.brand.name}
        </Link>

        {/* Name */}
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm text-purple-100 leading-snug line-clamp-2 hover:text-gold-300 transition-colors font-medium mb-3">
            {product.name}
          </h3>
        </Link>

        {/* Rating (if available) */}
        {product.rating && (
          <div className="flex items-center gap-1 mb-2">
            {[1,2,3,4,5].map((s) => (
              <Star
                key={s}
                size={10}
                className={s <= Math.round(product.rating!) ? 'text-gold-400 fill-gold-400' : 'text-purple-700'}
              />
            ))}
            <span className="text-[10px] text-purple-500 ml-1">({product.reviewCount})</span>
          </div>
        )}

        {/* Price row */}
        <div className="flex items-center justify-between mt-auto">
          <div>
            <div className="price-main text-xl leading-none">{formatPrice(product.price)}</div>
            {product.originalPrice && (
              <div className="price-original text-xs mt-0.5">{formatPrice(product.originalPrice)}</div>
            )}
          </div>

          {/* Add to cart */}
          <button
            onClick={handleAddToCart}
            disabled={!product.inStock || adding}
            className={`btn-gold p-2.5 rounded-sm transition-all duration-200 ${
              !product.inStock ? 'opacity-40 cursor-not-allowed' : ''
            } ${adding ? 'scale-90' : 'hover:scale-105'}`}
            aria-label="Dodaj do koszyka"
          >
            <ShoppingBag size={16} />
          </button>
        </div>
      </div>
    </article>
  )
}
