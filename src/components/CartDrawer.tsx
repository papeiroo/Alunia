'use client'

import { useCartStore } from '@/lib/store'
import { formatPrice } from '@/lib/products'
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useEffect } from 'react'

interface Props {
  open: boolean
  onClose: () => void
}

export default function CartDrawer({ open, onClose }: Props) {
  const { items, removeItem, updateQuantity, subtotal, total, shippingCost, shippingOption } =
    useCartStore()

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const sub  = subtotal()
  const ship = shippingCost()
  const tot  = total()

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-md z-[70] transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ background: 'linear-gradient(180deg, #1a0530 0%, #2d0a52 100%)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gold-500/20">
          <div className="flex items-center gap-3">
            <ShoppingBag className="text-gold-500" size={20} />
            <span className="font-display text-lg text-gold-400 tracking-widest">KOSZYK</span>
            {items.length > 0 && (
              <span className="badge-sale">{items.reduce((s, i) => s + i.quantity, 0)} szt.</span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-purple-400 hover:text-gold-400 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4" style={{ maxHeight: 'calc(100vh - 280px)' }}>
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <ShoppingBag size={48} className="text-purple-700" />
              <p className="text-purple-400 text-sm">Twój koszyk jest pusty</p>
              <Link
                href="/products"
                onClick={onClose}
                className="btn-gold px-6 py-2 text-xs"
              >
                Przeglądaj produkty
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const key   = item.selectedVariant ? `${item.product.id}-${item.selectedVariant.id}` : item.product.id
              const price = item.selectedVariant?.price ?? item.product.price
              const img   = item.product.images[0]

              return (
                <div key={key} className="flex gap-3 py-3 border-b border-purple-800/30">
                  {/* Image */}
                  <div className="w-16 h-16 flex-shrink-0 overflow-hidden rounded-sm bg-purple-900/30">
                    {img ? (
                      <Image
                        src={img.url}
                        alt={img.alt}
                        width={64}
                        height={64}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-purple-800/20 flex items-center justify-center">
                        <ShoppingBag size={20} className="text-purple-600" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-purple-300 mb-0.5 truncate">{item.product.brand.name}</p>
                    <p className="text-sm text-purple-100 font-medium leading-tight line-clamp-2">
                      {item.product.name}
                    </p>
                    {item.selectedVariant && (
                      <p className="text-xs text-purple-400 mt-0.5">{item.selectedVariant.name}</p>
                    )}

                    <div className="flex items-center justify-between mt-2">
                      {/* Quantity */}
                      <div className="flex items-center gap-2 border border-purple-700/40 rounded-sm">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity - 1,
                              item.selectedVariant?.id
                            )
                          }
                          className="p-1 text-purple-400 hover:text-gold-400 transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-xs text-purple-200 w-5 text-center">{item.quantity}</span>
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity + 1,
                              item.selectedVariant?.id
                            )
                          }
                          className="p-1 text-purple-400 hover:text-gold-400 transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Price */}
                      <span className="text-sm font-semibold text-gold-400">
                        {formatPrice(price * item.quantity)}
                      </span>

                      {/* Remove */}
                      <button
                        onClick={() => removeItem(item.product.id, item.selectedVariant?.id)}
                        className="p-1 text-purple-600 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-gold-500/20 space-y-3">
            {/* Free shipping progress */}
            {sub < 297 && (
              <div className="text-xs text-purple-400 mb-2">
                <div className="flex justify-between mb-1">
                  <span>Do darmowej dostawy brakuje:</span>
                  <span className="text-gold-400 font-semibold">{formatPrice(297 - sub)}</span>
                </div>
                <div className="h-1 bg-purple-800/40 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gold-gradient rounded-full transition-all"
                    style={{ width: `${Math.min((sub / 297) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Totals */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-purple-300">
                <span>Wartość produktów:</span>
                <span>{formatPrice(sub)}</span>
              </div>
              {shippingOption && (
                <div className="flex justify-between text-purple-300">
                  <span>Dostawa:</span>
                  <span>{ship === 0 ? <span className="text-green-400">Gratis</span> : formatPrice(ship)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-purple-800/30">
                <span className="text-purple-100">Razem:</span>
                <span className="text-gold-400 font-display text-lg">{formatPrice(tot)}</span>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col gap-2 pt-1">
              <Link
                href="/checkout"
                onClick={onClose}
                className="btn-gold w-full py-3 text-center flex items-center justify-center gap-2 text-xs font-bold"
              >
                Przejdź do kasy
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/cart"
                onClick={onClose}
                className="btn-outline-gold w-full py-2.5 text-center text-xs"
              >
                Zobacz koszyk
              </Link>
            </div>

            {/* Payment icons */}
            <p className="text-center text-[10px] text-purple-500 mt-1">
              Płatności: Przelewy24 · BLIK · Przelew · Pobranie
            </p>
          </div>
        )}
      </div>
    </>
  )
}
