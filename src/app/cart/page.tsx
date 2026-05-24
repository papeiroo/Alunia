'use client'

import { useCartStore } from '@/lib/store'
import { formatPrice } from '@/lib/products'
import { SHIPPING_OPTIONS } from '@/lib/types'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Truck } from 'lucide-react'

export default function CartPage() {
  const {
    items, removeItem, updateQuantity,
    subtotal, total, shippingCost,
    shippingOption, setShipping,
  } = useCartStore()

  const sub  = subtotal()
  const ship = shippingCost()
  const tot  = total()

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="text-purple-700 mx-auto mb-6" />
        <h1 className="font-display text-4xl text-purple-100 font-light mb-4">
          Koszyk jest <span className="text-gold-gradient">pusty</span>
        </h1>
        <p className="text-purple-400 mb-8">Dodaj produkty, aby kontynuować zakupy.</p>
        <Link href="/products" className="btn-gold px-10 py-4 text-sm font-bold tracking-widest">
          Przeglądaj produkty
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="font-display text-4xl text-purple-100 font-light mb-10">
        Koszyk <span className="text-gold-gradient">({items.reduce((s, i) => s + i.quantity, 0)} szt.)</span>
      </h1>

      <div className="grid lg:grid-cols-3 gap-10">

        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const price = item.selectedVariant?.price ?? item.product.price
            const img   = item.product.images[0]
            return (
              <div key={item.product.id} className="card-satin p-5 flex gap-4">
                {/* Image */}
                <div className="w-24 h-24 flex-shrink-0 relative bg-purple-900/30">
                  {img ? (
                    <Image src={img.url} alt={img.alt} fill className="object-contain p-2" sizes="96px" />
                  ) : (
                    <ShoppingBag size={32} className="absolute inset-0 m-auto text-purple-700" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gold-500 mb-0.5">{item.product.brand.name}</p>
                  <Link href={`/products/${item.product.slug}`} className="text-sm text-purple-100 hover:text-gold-300 font-medium leading-snug">
                    {item.product.name}
                  </Link>
                  {item.selectedVariant && (
                    <p className="text-xs text-purple-500 mt-1">{item.selectedVariant.name}</p>
                  )}

                  <div className="flex items-center justify-between mt-4">
                    {/* Qty */}
                    <div className="flex items-center border border-purple-700/30">
                      <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="px-3 py-2 text-purple-400 hover:text-gold-400 transition-colors">
                        <Minus size={12} />
                      </button>
                      <span className="px-4 text-sm text-purple-100 min-w-[2.5rem] text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="px-3 py-2 text-purple-400 hover:text-gold-400 transition-colors">
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-display text-xl text-gold-400">{formatPrice(price * item.quantity)}</span>
                      <button onClick={() => removeItem(item.product.id)} className="text-purple-600 hover:text-red-400 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Summary */}
        <div className="space-y-4">
          {/* Free shipping progress */}
          <div className="card-satin p-5">
            <div className="flex items-center gap-2 mb-3">
              <Truck size={16} className="text-gold-500" />
              <span className="text-xs font-semibold text-purple-200">Darmowa dostawa</span>
            </div>
            {sub >= 297 ? (
              <p className="text-green-400 text-xs">🎉 Masz darmową dostawę!</p>
            ) : (
              <>
                <p className="text-xs text-purple-400 mb-2">
                  Brakuje <strong className="text-gold-400">{formatPrice(297 - sub)}</strong> do darmowej dostawy
                </p>
                <div className="h-1.5 bg-purple-800/40 rounded-full overflow-hidden">
                  <div className="h-full bg-gold-gradient rounded-full transition-all" style={{ width: `${Math.min((sub / 297) * 100, 100)}%` }} />
                </div>
              </>
            )}
          </div>

          {/* Shipping selector */}
          <div className="card-satin p-5">
            <h3 className="text-xs font-semibold tracking-[0.15em] text-gold-500 uppercase mb-3">Dostawa</h3>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {SHIPPING_OPTIONS.filter((o) => !o.isCod).slice(0, 6).map((opt) => {
                const isFree = opt.freeFrom && sub >= opt.freeFrom
                return (
                  <label key={opt.id} className={`flex items-center justify-between gap-2 p-2.5 border cursor-pointer transition-all text-xs rounded-sm ${
                    shippingOption?.id === opt.id
                      ? 'border-gold-500 bg-gold-500/10 text-purple-200'
                      : 'border-purple-800/30 text-purple-400 hover:border-purple-600/40'
                  }`}>
                    <div className="flex items-center gap-2">
                      <input type="radio" name="shipping" checked={shippingOption?.id === opt.id} onChange={() => setShipping(opt)} className="accent-gold-500" />
                      <span className="leading-snug">{opt.name}</span>
                    </div>
                    <span className={`font-semibold flex-shrink-0 ${isFree ? 'text-green-400' : 'text-gold-400'}`}>
                      {isFree ? 'Gratis' : formatPrice(opt.price)}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>

          {/* Totals */}
          <div className="card-satin p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-purple-300">
                <dt>Produkty:</dt>
                <dd>{formatPrice(sub)}</dd>
              </div>
              {shippingOption && (
                <div className="flex justify-between text-purple-300">
                  <dt>Dostawa:</dt>
                  <dd>{ship === 0 ? <span className="text-green-400">Gratis</span> : formatPrice(ship)}</dd>
                </div>
              )}
              <div className="flex justify-between text-base font-bold border-t border-purple-800/30 pt-3">
                <dt className="text-purple-100">Razem:</dt>
                <dd className="text-gold-400 font-display text-2xl">{formatPrice(tot)}</dd>
              </div>
            </dl>

            <Link href="/checkout" className="btn-gold w-full py-4 text-sm font-bold tracking-widest mt-5 text-center flex items-center justify-center gap-2">
              Przejdź do kasy <ArrowRight size={16} />
            </Link>
            <Link href="/products" className="block text-center text-xs text-purple-400 hover:text-gold-400 transition-colors mt-3">
              Kontynuuj zakupy
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
