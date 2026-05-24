'use client'

import { useState } from 'react'
import { useCartStore, useWishlistStore } from '@/lib/store'
import type { Product, ProductVariant } from '@/lib/types'
import { ShoppingBag, Heart, Minus, Plus, Check } from 'lucide-react'
import toast from 'react-hot-toast'

interface Props { product: Product }

export default function ProductActions({ product }: Props) {
  const [quantity,         setQuantity]        = useState(1)
  const [selectedVariant,  setSelectedVariant] = useState<ProductVariant | undefined>(
    product.variants?.[0]
  )
  const [adding, setAdding] = useState(false)

  const addItem  = useCartStore((s) => s.addItem)
  const toggle   = useWishlistStore((s) => s.toggle)
  const inWish   = useWishlistStore((s) => s.has(product.id))

  const handleAdd = () => {
    if (!product.inStock) return
    setAdding(true)
    addItem(product, quantity, selectedVariant)
    toast.success('Dodano do koszyka!')
    setTimeout(() => setAdding(false), 800)
  }

  return (
    <div className="space-y-5">
      {/* Variant selector */}
      {product.variants && product.variants.length > 1 && (
        <div>
          <p className="text-xs font-semibold tracking-[0.15em] text-purple-400 uppercase mb-2">
            Wariant: <span className="text-gold-400">{selectedVariant?.name}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVariant(v)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-all ${
                  selectedVariant?.id === v.id
                    ? 'border-gold-500 text-gold-400 bg-gold-500/10'
                    : 'border-purple-700/40 text-purple-400 hover:border-gold-500/40'
                } ${v.stock === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}
                disabled={v.stock === 0}
              >
                {v.name}
                {v.stock === 0 && <span className="ml-1 text-[9px]">(brak)</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity + Add to cart */}
      <div className="flex gap-3 items-stretch">
        {/* Quantity */}
        <div className="flex items-center border border-purple-700/40">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-3 text-purple-400 hover:text-gold-400 transition-colors"
          >
            <Minus size={14} />
          </button>
          <span className="px-4 text-sm text-purple-100 min-w-[3rem] text-center">{quantity}</span>
          <button
            onClick={() => setQuantity((q) => q + 1)}
            className="px-3 py-3 text-purple-400 hover:text-gold-400 transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Add to cart */}
        <button
          onClick={handleAdd}
          disabled={!product.inStock || adding}
          className={`btn-gold flex-1 py-3 flex items-center justify-center gap-2 text-xs font-bold tracking-widest ${
            !product.inStock ? 'opacity-40 cursor-not-allowed' : ''
          }`}
        >
          {adding ? (
            <>
              <Check size={16} />
              DODANO!
            </>
          ) : (
            <>
              <ShoppingBag size={16} />
              {product.inStock ? 'DODAJ DO KOSZYKA' : 'CHWILOWO BRAK'}
            </>
          )}
        </button>
      </div>

      {/* Wishlist */}
      <button
        onClick={() => {
          toggle(product.id)
          toast(inWish ? 'Usunięto z listy życzeń' : 'Dodano do listy życzeń', { icon: inWish ? '💔' : '❤️' })
        }}
        className={`w-full btn-outline-gold py-3 flex items-center justify-center gap-2 text-xs font-bold tracking-widest ${
          inWish ? 'border-gold-400 text-gold-400' : ''
        }`}
      >
        <Heart size={14} fill={inWish ? 'currentColor' : 'none'} />
        {inWish ? 'W LIŚCIE ŻYCZEŃ' : 'DODAJ DO LISTY ŻYCZEŃ'}
      </button>

      {/* Payment methods */}
      <div className="flex items-center gap-2 text-[11px] text-purple-500 pt-2">
        <span>Płatności:</span>
        {['Przelewy24', 'BLIK', 'Przelew', 'Pobranie'].map((p) => (
          <span key={p} className="border border-purple-700/30 px-1.5 py-0.5 rounded-sm">{p}</span>
        ))}
      </div>
    </div>
  )
}
