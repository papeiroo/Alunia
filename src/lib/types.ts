// ──────────────────────────────────────────────────────────
//  Types – Beauty Store (gobli.pl integration)
// ──────────────────────────────────────────────────────────

export interface ProductAttribute {
  name: string
  value: string
}

export interface ProductVariant {
  id: string
  name: string
  price: number
  originalPrice?: number
  stock: number
  sku: string
  attributes: ProductAttribute[]
}

export interface ProductImage {
  url: string
  alt: string
  width?: number
  height?: number
}

export interface Category {
  id: string
  name: string
  slug: string
  parentId?: string
  children?: Category[]
  gobliUrl?: string
  productCount?: number
}

export interface Brand {
  id: string
  name: string
  slug: string
  logoUrl?: string
  gobliId?: string
}

export interface Product {
  id: string
  sku: string                   // gobli "Indeks"
  name: string
  slug: string
  description: string
  shortDescription: string
  price: number
  originalPrice?: number
  discount?: number
  currency: string
  images: ProductImage[]
  categories: string[]          // category IDs
  categoryNames: string[]
  brand: Brand
  attributes: ProductAttribute[] // Marka, Pojemność, Działanie, etc.
  ingredients?: string
  variants?: ProductVariant[]
  weight?: number               // kg
  inStock: boolean
  stockCount?: number
  tags: string[]                // ['nowy', 'promocja', 'outlet', 'gratis']
  gobliUrl: string
  producer?: {
    name: string
    country: string
    address: string
    email: string
    phone: string
  }
  rating?: number
  reviewCount?: number
  metaDescription?: string
  isNew?: boolean
  isOnSale?: boolean
  isOutlet?: boolean
  createdAt?: string
  updatedAt?: string
}

// ─── Shipping ─────────────────────────────────────────────

export interface ShippingOption {
  id: string
  name: string
  carrier: string
  description: string
  price: number
  codPrice?: number             // price with cash-on-delivery
  freeFrom?: number             // free shipping threshold in PLN
  codFreeFrom?: number
  estimatedDays: string
  maxWeight?: number            // kg
  maxDimensions?: string
  isCod: boolean               // cash on delivery option
  icon?: string
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: 'dpd-pickup-auto',
    name: 'Automat DPD Pickup (samoobsługowy)',
    carrier: 'DPD',
    description: 'Odbiór z automatu paczkowego DPD',
    price: 7.97,
    freeFrom: 147,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 18,
    isCod: false,
  },
  {
    id: 'dpd-pickup-point',
    name: 'Punkt DPD Pickup (z obsługą)',
    carrier: 'DPD',
    description: 'Odbiór z partnerskiego punktu DPD',
    price: 9.70,
    freeFrom: 297,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 18,
    isCod: false,
  },
  {
    id: 'inpost-paczkomat',
    name: 'InPost Paczkomat 24/7',
    carrier: 'InPost',
    description: 'Odbiór z paczkomatu o dowolnej porze',
    price: 12.47,
    freeFrom: 397,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 25,
    maxDimensions: '39×36×62 cm',
    isCod: false,
  },
  {
    id: 'inpost-kurier',
    name: 'Kurier InPost',
    carrier: 'InPost',
    description: 'Dostawa kurierska InPost',
    price: 12.47,
    freeFrom: 397,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 25,
    isCod: false,
  },
  {
    id: 'orlen-paczka',
    name: 'ORLEN Paczka',
    carrier: 'ORLEN',
    description: 'Automaty paczkowe i stacje paliw ORLEN',
    price: 11.20,
    freeFrom: 297,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 20,
    isCod: false,
  },
  {
    id: 'dhl-kurier',
    name: 'Kurier DHL',
    carrier: 'DHL',
    description: 'Szybka dostawa kurierska DHL',
    price: 15.97,
    freeFrom: 397,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 30,
    isCod: false,
  },
  {
    id: 'dhl-pop',
    name: 'Punkty i automaty DHL POP',
    carrier: 'DHL',
    description: 'Odbiór w sklepach i stacjach paliw DHL POP',
    price: 12.97,
    freeFrom: 297,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 25,
    isCod: false,
  },
  {
    id: 'pocztex-kurier',
    name: 'Kurier Pocztex',
    carrier: 'Poczta Polska',
    description: 'Kurier Poczty Polskiej Pocztex',
    price: 13.47,
    freeFrom: 297,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 30,
    isCod: false,
  },
  {
    id: 'poczta-punkty',
    name: 'Punkty Poczta Polska, Żabka i partnerzy',
    carrier: 'Poczta Polska',
    description: 'Odbiór w punktach Poczty Polskiej, Żabce i u partnerów',
    price: 13.47,
    freeFrom: 297,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 25,
    isCod: false,
  },
  {
    id: 'dpd-kurier',
    name: 'Kurier DPD Polska',
    carrier: 'DPD',
    description: 'Dostawa kurierska DPD',
    price: 16.97,
    freeFrom: 397,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 30,
    isCod: false,
  },
  // ─── COD options ─────────────────
  {
    id: 'inpost-paczkomat-cod',
    name: 'InPost Paczkomat 24/7 – płatność przy odbiorze',
    carrier: 'InPost',
    description: 'Paczkomat z możliwością płatności przy odbiorze',
    price: 16.97,
    freeFrom: 497,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 25,
    isCod: true,
  },
  {
    id: 'dpd-pickup-point-cod',
    name: 'Punkt DPD Pickup – płatność przy odbiorze',
    carrier: 'DPD',
    description: 'Punkt odbioru DPD z opcją pobrania',
    price: 15.70,
    freeFrom: 397,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 30,
    isCod: true,
  },
  {
    id: 'dpd-kurier-cod',
    name: 'Kurier DPD – płatność przy odbiorze',
    carrier: 'DPD',
    description: 'Kurier DPD z możliwością płatności przy odbiorze',
    price: 20.97,
    freeFrom: 497,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 30,
    isCod: true,
  },
  {
    id: 'inpost-kurier-cod',
    name: 'Kurier InPost – płatność przy odbiorze',
    carrier: 'InPost',
    description: 'Kurier InPost z opcją pobrania',
    price: 17.97,
    freeFrom: 497,
    estimatedDays: '1-2 dni robocze',
    maxWeight: 25,
    isCod: true,
  },
]

// ─── Cart ──────────────────────────────────────────────────

export interface CartItem {
  product: Product
  quantity: number
  selectedVariant?: ProductVariant
}

export interface Cart {
  items: CartItem[]
  shippingOption?: ShippingOption
  couponCode?: string
  discount?: number
}

// ─── Order ────────────────────────────────────────────────

export type PaymentMethod = 'przelewy24' | 'blik' | 'transfer' | 'cod'

export interface OrderAddress {
  firstName: string
  lastName: string
  email: string
  phone: string
  street: string
  city: string
  postalCode: string
  country: string
}

export interface Order {
  id: string
  items: CartItem[]
  address: OrderAddress
  shipping: ShippingOption
  paymentMethod: PaymentMethod
  subtotal: number
  shippingCost: number
  discount: number
  total: number
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled'
  createdAt: string
}

// ─── Filters ──────────────────────────────────────────────

export interface ProductFilters {
  categories?: string[]
  brands?: string[]
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  tags?: string[]
  search?: string
  sortBy?: 'price-asc' | 'price-desc' | 'name-asc' | 'newest' | 'discount'
}
