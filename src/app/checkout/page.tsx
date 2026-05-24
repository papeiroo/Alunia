'use client'

import { useState } from 'react'
import { useCartStore } from '@/lib/store'
import { formatPrice } from '@/lib/products'
import { SHIPPING_OPTIONS } from '@/lib/types'
import type { ShippingOption, PaymentMethod, OrderAddress } from '@/lib/types'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, ChevronRight, CreditCard, Truck, CheckCircle, ArrowLeft } from 'lucide-react'

type Step = 'address' | 'shipping' | 'payment' | 'confirm'

const STEPS: { key: Step; label: string }[] = [
  { key: 'address',  label: 'Adres' },
  { key: 'shipping', label: 'Dostawa' },
  { key: 'payment',  label: 'Płatność' },
  { key: 'confirm',  label: 'Podsumowanie' },
]

const PAYMENT_METHODS: { id: PaymentMethod; label: string; desc: string }[] = [
  { id: 'przelewy24', label: 'Przelewy24',    desc: 'BLIK, karty, szybki przelew — Visa, Mastercard, wszystkie polskie banki' },
  { id: 'blik',       label: 'BLIK Płacę Później', desc: 'Kup teraz, zapłać w ciągu 30 dni' },
  { id: 'transfer',   label: 'Przelew bankowy', desc: 'Prześlij nam pieniądze — wyślemy po zaksięgowaniu' },
  { id: 'cod',        label: 'Pobranie',       desc: 'Zapłać gotówką lub kartą kurierowi / w punkcie odbioru' },
]

export default function CheckoutPage() {
  const { items, subtotal, total, shippingCost, setShipping, shippingOption, clearCart } = useCartStore()
  const [step,    setStep]    = useState<Step>('address')
  const [ordered, setOrdered] = useState(false)

  const [address, setAddress] = useState<Partial<OrderAddress>>({
    country: 'Polska',
  })
  const [payment, setPayment] = useState<PaymentMethod>('przelewy24')

  const sub  = subtotal()
  const ship = shippingCost()
  const tot  = total()

  const currentStepIndex = STEPS.findIndex((s) => s.key === step)

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setStep('shipping')
    window.scrollTo(0, 0)
  }

  const handleShippingSubmit = () => {
    if (!shippingOption) return
    setStep('payment')
    window.scrollTo(0, 0)
  }

  const handlePaymentSubmit = () => {
    setStep('confirm')
    window.scrollTo(0, 0)
  }

  const handlePlaceOrder = async () => {
    // In production: call your API /api/orders, then redirect to Przelewy24
    clearCart()
    setOrdered(true)
  }

  if (items.length === 0 && !ordered) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="text-purple-700 mx-auto mb-4" />
        <h1 className="font-display text-3xl text-purple-100 mb-4">Koszyk jest pusty</h1>
        <Link href="/products" className="btn-gold px-8 py-3 text-sm">
          Wróć do zakupów
        </Link>
      </div>
    )
  }

  if (ordered) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-gold-500" />
        </div>
        <h1 className="font-display text-4xl text-gold-400 font-light mb-4">Dziękujemy!</h1>
        <p className="text-purple-300 mb-2">Twoje zamówienie zostało złożone.</p>
        <p className="text-purple-400 text-sm mb-8">Potwierdzenie wysłaliśmy na Twój adres e-mail.</p>
        <Link href="/" className="btn-gold px-10 py-3 text-sm">
          Wróć na stronę główną
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-10">
        <Link href="/cart" className="text-xs text-purple-400 hover:text-gold-400 flex items-center gap-1 mb-4 transition-colors">
          <ArrowLeft size={12} /> Wróć do koszyka
        </Link>
        <h1 className="font-display text-4xl text-purple-100 font-light">
          Realizacja <span className="text-gold-gradient">zamówienia</span>
        </h1>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center gap-2">
            <div className={`flex items-center gap-2 text-xs font-semibold tracking-wider ${
              i <= currentStepIndex ? 'text-gold-400' : 'text-purple-600'
            }`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                i < currentStepIndex
                  ? 'bg-gold-500 border-gold-500 text-purple-950'
                  : i === currentStepIndex
                  ? 'border-gold-500 text-gold-400'
                  : 'border-purple-700 text-purple-600'
              }`}>
                {i < currentStepIndex ? '✓' : i + 1}
              </div>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <ChevronRight size={12} className={i < currentStepIndex ? 'text-gold-500' : 'text-purple-700'} />
            )}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">

        {/* ─── Main form area ──────────────────────────────── */}
        <div className="lg:col-span-2">

          {/* STEP 1: Address */}
          {step === 'address' && (
            <form onSubmit={handleAddressSubmit} className="space-y-6">
              <div className="card-satin p-6">
                <h2 className="font-display text-xl text-gold-400 mb-6">Dane do wysyłki</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-purple-400 tracking-wider uppercase mb-1 block">Imię *</label>
                    <input
                      required
                      className="input-luxury"
                      value={address.firstName ?? ''}
                      onChange={(e) => setAddress({ ...address, firstName: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-400 tracking-wider uppercase mb-1 block">Nazwisko *</label>
                    <input
                      required
                      className="input-luxury"
                      value={address.lastName ?? ''}
                      onChange={(e) => setAddress({ ...address, lastName: e.target.value })}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs text-purple-400 tracking-wider uppercase mb-1 block">Adres e-mail *</label>
                    <input
                      required
                      type="email"
                      className="input-luxury"
                      value={address.email ?? ''}
                      onChange={(e) => setAddress({ ...address, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-400 tracking-wider uppercase mb-1 block">Telefon *</label>
                    <input
                      required
                      type="tel"
                      className="input-luxury"
                      value={address.phone ?? ''}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-400 tracking-wider uppercase mb-1 block">Kod pocztowy *</label>
                    <input
                      required
                      className="input-luxury"
                      placeholder="00-000"
                      value={address.postalCode ?? ''}
                      onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs text-purple-400 tracking-wider uppercase mb-1 block">Ulica i numer *</label>
                    <input
                      required
                      className="input-luxury"
                      value={address.street ?? ''}
                      onChange={(e) => setAddress({ ...address, street: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-400 tracking-wider uppercase mb-1 block">Miasto *</label>
                    <input
                      required
                      className="input-luxury"
                      value={address.city ?? ''}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-purple-400 tracking-wider uppercase mb-1 block">Kraj</label>
                    <input
                      readOnly
                      className="input-luxury opacity-60"
                      value="Polska"
                    />
                  </div>
                </div>
              </div>
              <button type="submit" className="btn-gold w-full py-4 text-sm font-bold tracking-widest flex items-center justify-center gap-2">
                Dalej — Wybierz dostawę <ChevronRight size={14} />
              </button>
            </form>
          )}

          {/* STEP 2: Shipping */}
          {step === 'shipping' && (
            <div className="space-y-4">
              <div className="card-satin p-6">
                <h2 className="font-display text-xl text-gold-400 mb-6 flex items-center gap-2">
                  <Truck size={18} /> Metoda dostawy
                </h2>
                <p className="text-xs text-purple-400 mb-4">
                  Wartość zamówienia: <strong className="text-gold-400">{formatPrice(sub)}</strong>
                </p>
                <div className="space-y-2">
                  {SHIPPING_OPTIONS.map((opt) => {
                    const isFree = opt.freeFrom && sub >= opt.freeFrom
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-3 p-3 border cursor-pointer transition-all rounded-sm ${
                          shippingOption?.id === opt.id
                            ? 'border-gold-500 bg-gold-500/10'
                            : 'border-purple-800/30 hover:border-purple-600/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="shipping"
                          checked={shippingOption?.id === opt.id}
                          onChange={() => setShipping(opt)}
                          className="mt-1 accent-gold-500"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-sm text-purple-200 font-medium">{opt.name}</span>
                              {opt.isCod && (
                                <span className="ml-2 text-[9px] font-bold uppercase tracking-wider text-purple-400 border border-purple-700/40 px-1.5 py-0.5">Pobranie</span>
                              )}
                            </div>
                            <span className={`text-sm font-bold ml-3 flex-shrink-0 ${isFree ? 'text-green-400' : 'text-gold-400'}`}>
                              {isFree ? 'GRATIS' : formatPrice(opt.price)}
                            </span>
                          </div>
                          <p className="text-xs text-purple-500 mt-0.5">{opt.estimatedDays}</p>
                          {opt.freeFrom && (
                            <p className="text-[10px] text-purple-600 mt-0.5">
                              Darmowa od {formatPrice(opt.freeFrom)}
                            </p>
                          )}
                        </div>
                      </label>
                    )
                  })}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep('address')} className="btn-outline-gold px-6 py-3 text-xs flex items-center gap-1">
                  <ArrowLeft size={12} /> Wstecz
                </button>
                <button
                  onClick={handleShippingSubmit}
                  disabled={!shippingOption}
                  className="btn-gold flex-1 py-3 text-xs font-bold tracking-widest flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  Dalej — Płatność <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Payment */}
          {step === 'payment' && (
            <div className="space-y-4">
              <div className="card-satin p-6">
                <h2 className="font-display text-xl text-gold-400 mb-6 flex items-center gap-2">
                  <CreditCard size={18} /> Metoda płatności
                </h2>
                <div className="space-y-3">
                  {PAYMENT_METHODS.map((pm) => (
                    <label
                      key={pm.id}
                      className={`flex items-start gap-3 p-4 border cursor-pointer transition-all rounded-sm ${
                        payment === pm.id
                          ? 'border-gold-500 bg-gold-500/10'
                          : 'border-purple-800/30 hover:border-purple-600/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={payment === pm.id}
                        onChange={() => setPayment(pm.id)}
                        className="mt-1 accent-gold-500"
                      />
                      <div>
                        <div className="text-sm text-purple-200 font-semibold">{pm.label}</div>
                        <div className="text-xs text-purple-400 mt-0.5">{pm.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep('shipping')} className="btn-outline-gold px-6 py-3 text-xs flex items-center gap-1">
                  <ArrowLeft size={12} /> Wstecz
                </button>
                <button onClick={handlePaymentSubmit} className="btn-gold flex-1 py-3 text-xs font-bold tracking-widest flex items-center justify-center gap-2">
                  Podsumowanie <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Confirm */}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="card-satin p-6">
                <h2 className="font-display text-xl text-gold-400 mb-6">Podsumowanie zamówienia</h2>

                <div className="space-y-3 mb-6">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex items-center gap-3">
                      <div className="w-12 h-12 relative bg-purple-900/30 flex-shrink-0">
                        {item.product.images[0] && (
                          <Image
                            src={item.product.images[0].url}
                            alt={item.product.name}
                            fill
                            className="object-contain p-1"
                          />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-purple-200 truncate">{item.product.name}</p>
                        <p className="text-xs text-purple-500">× {item.quantity}</p>
                      </div>
                      <p className="text-sm font-semibold text-gold-400">
                        {formatPrice(item.product.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="divider-gold" />

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-purple-300">
                    <dt>Produkty</dt>
                    <dd>{formatPrice(sub)}</dd>
                  </div>
                  <div className="flex justify-between text-purple-300">
                    <dt>Dostawa ({shippingOption?.name})</dt>
                    <dd>{ship === 0 ? <span className="text-green-400">Gratis</span> : formatPrice(ship)}</dd>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-purple-800/30">
                    <dt className="text-purple-100">Łącznie</dt>
                    <dd className="text-gold-400 font-display text-xl">{formatPrice(tot)}</dd>
                  </div>
                </dl>

                <div className="mt-4 text-xs text-purple-500 space-y-1">
                  <p>Płatność: {PAYMENT_METHODS.find((p) => p.id === payment)?.label}</p>
                  <p>Dostawa: {address.street}, {address.postalCode} {address.city}</p>
                </div>
              </div>

              <p className="text-[11px] text-purple-500 text-center">
                Klikając "Złóż zamówienie" akceptujesz nasz{' '}
                <Link href="/regulamin" className="text-gold-500 hover:text-gold-300">Regulamin</Link> i{' '}
                <Link href="/polityka-prywatnosci" className="text-gold-500 hover:text-gold-300">Politykę Prywatności</Link>.
              </p>

              <div className="flex gap-3">
                <button onClick={() => setStep('payment')} className="btn-outline-gold px-6 py-3 text-xs flex items-center gap-1">
                  <ArrowLeft size={12} /> Wstecz
                </button>
                <button onClick={handlePlaceOrder} className="btn-gold flex-1 py-4 text-sm font-bold tracking-widest flex items-center justify-center gap-2">
                  <CheckCircle size={16} />
                  Złóż zamówienie
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ─── Order summary sidebar ────────────────────────── */}
        <div className="card-satin p-6 h-fit sticky top-24">
          <h3 className="font-display text-lg text-gold-400 mb-4">
            Twój koszyk ({items.reduce((s, i) => s + i.quantity, 0)} szt.)
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.product.id} className="flex gap-2">
                <div className="w-10 h-10 relative bg-purple-900/30 flex-shrink-0">
                  {item.product.images[0] && (
                    <Image
                      src={item.product.images[0].url}
                      alt={item.product.name}
                      fill
                      className="object-contain p-1"
                      sizes="40px"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-purple-300 truncate">{item.product.name}</p>
                  <p className="text-xs text-purple-500">× {item.quantity}</p>
                </div>
                <p className="text-xs font-semibold text-gold-400 flex-shrink-0">
                  {formatPrice(item.product.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="divider-gold" />

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between text-purple-400">
              <dt>Produkty</dt>
              <dd>{formatPrice(sub)}</dd>
            </div>
            {shippingOption && (
              <div className="flex justify-between text-purple-400">
                <dt>Dostawa</dt>
                <dd>{ship === 0 ? <span className="text-green-400">Gratis</span> : formatPrice(ship)}</dd>
              </div>
            )}
            <div className="flex justify-between font-bold text-base pt-2 border-t border-purple-800/30">
              <dt className="text-purple-100">Razem</dt>
              <dd className="text-gold-400 font-display text-xl">{formatPrice(tot)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
