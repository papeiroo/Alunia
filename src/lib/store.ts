import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Product, ProductVariant, ShippingOption } from './types'

// ─── Cart Store ───────────────────────────────────────────

interface CartStore {
  items: CartItem[]
  shippingOption?: ShippingOption
  couponCode?: string
  discount: number

  addItem: (product: Product, quantity?: number, variant?: ProductVariant) => void
  removeItem: (productId: string, variantId?: string) => void
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void
  clearCart: () => void
  setShipping: (option: ShippingOption) => void
  applyCoupon: (code: string) => void
  removeCoupon: () => void

  // Computed
  itemCount: () => number
  subtotal: () => number
  shippingCost: () => number
  total: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      discount: 0,

      addItem: (product, quantity = 1, variant) => {
        set((state) => {
          const key = variant ? `${product.id}-${variant.id}` : product.id
          const existing = state.items.find(
            (i) => (variant ? i.product.id === product.id && i.selectedVariant?.id === variant.id : i.product.id === product.id && !i.selectedVariant)
          )
          if (existing) {
            return {
              items: state.items.map((i) =>
                i === existing ? { ...i, quantity: i.quantity + quantity } : i
              ),
            }
          }
          return { items: [...state.items, { product, quantity, selectedVariant: variant }] }
        })
      },

      removeItem: (productId, variantId) => {
        set((state) => ({
          items: state.items.filter((i) =>
            variantId
              ? !(i.product.id === productId && i.selectedVariant?.id === variantId)
              : i.product.id !== productId
          ),
        }))
      },

      updateQuantity: (productId, quantity, variantId) => {
        if (quantity <= 0) {
          get().removeItem(productId, variantId)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            variantId
              ? i.product.id === productId && i.selectedVariant?.id === variantId
                ? { ...i, quantity }
                : i
              : i.product.id === productId && !i.selectedVariant
              ? { ...i, quantity }
              : i
          ),
        }))
      },

      clearCart: () => set({ items: [], shippingOption: undefined, discount: 0, couponCode: undefined }),

      setShipping: (option) => set({ shippingOption: option }),

      applyCoupon: (code) => {
        // Demo: 10% off for code BEAUTY10
        if (code.toUpperCase() === 'BEAUTY10') {
          set({ couponCode: code, discount: get().subtotal() * 0.10 })
        }
      },

      removeCoupon: () => set({ couponCode: undefined, discount: 0 }),

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => {
          const price = i.selectedVariant?.price ?? i.product.price
          return sum + price * i.quantity
        }, 0),

      shippingCost: () => {
        const option = get().shippingOption
        if (!option) return 0
        const sub = get().subtotal()
        if (option.freeFrom && sub >= option.freeFrom) return 0
        return option.price
      },

      total: () => get().subtotal() + get().shippingCost() - get().discount,
    }),
    {
      name: 'alunia-cart',
      partialize: (state) => ({ items: state.items, shippingOption: state.shippingOption }),
    }
  )
)

// ─── Wishlist Store ───────────────────────────────────────

interface WishlistStore {
  ids: string[]
  toggle: (id: string) => void
  has: (id: string) => boolean
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({
          ids: state.ids.includes(id) ? state.ids.filter((i) => i !== id) : [...state.ids, id],
        })),
      has: (id) => get().ids.includes(id),
    }),
    { name: 'alunia-wishlist' }
  )
)
