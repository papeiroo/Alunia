'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useCartStore } from '@/lib/store'
import { ShoppingBag, Search, Heart, Menu, X, ChevronDown, Sparkles } from 'lucide-react'
import CartDrawer from './CartDrawer'

const NAV = [
  {
    label: 'WŁOSY',
    href: '/category/wlosy',
    children: [
      { label: 'Szampony',           href: '/category/szampony-do-wlosow' },
      { label: 'Odżywki',            href: '/category/odzywki-do-wlosow' },
      { label: 'Maski',              href: '/category/maski-do-wlosow' },
      { label: 'Olejki i Serum',     href: '/category/olejki-i-serum-do-wlosow' },
      { label: 'Keratyna',           href: '/category/prostowanie-i-keratyna-do-wlosow' },
      { label: 'Stylizacja',         href: '/category/stylizacja' },
      { label: 'Koloryzacja',        href: '/category/koloryzacja' },
      { label: 'Sprzęt Fryzjerski',  href: '/category/sprzet-fryzjerski' },
    ],
  },
  {
    label: 'TWARZ',
    href: '/category/twarz',
    children: [
      { label: 'Kremy i Żele',       href: '/category/kremy-i-zele' },
      { label: 'Olejki i Serum',     href: '/category/olejki-i-serum' },
      { label: 'Oczyszczanie',       href: '/category/oczyszczanie' },
      { label: 'Maseczki',           href: '/category/maseczki-i-peelingi' },
      { label: 'Pod Oczy',           href: '/category/pod-oczy' },
    ],
  },
  {
    label: 'CIAŁO',
    href: '/category/cialo',
    children: [
      { label: 'Balsamy i Kremy',    href: '/category/kremy-balsamy-i-zele' },
      { label: 'Olejki',             href: '/category/olejki-do-ciala' },
      { label: 'Mycie i Kąpiel',     href: '/category/mycie-i-kapiel' },
      { label: 'Dłonie i Stopy',     href: '/category/do-rak' },
    ],
  },
  {
    label: 'MAKIJAŻ',
    href: '/category/makijaz',
    children: [
      { label: 'Twarz',              href: '/category/twarz-makijaz' },
      { label: 'Oczy i Brwi',        href: '/category/oczy-i-brwi' },
      { label: 'Paznokcie',          href: '/category/paznokcie' },
      { label: 'Akcesoria',          href: '/category/akcesoria-do-makijazu' },
    ],
  },
  {
    label: 'MĘŻCZYZNA',
    href: '/category/mezczyzna',
    children: [
      { label: 'Pielęgnacja',        href: '/category/pielegnacja-wlosow-mezczyzna' },
      { label: 'Broda i Wąsy',       href: '/category/broda-i-wasy' },
      { label: 'Do i Po Goleniu',    href: '/category/do-i-po-goleniu' },
    ],
  },
  { label: 'PROMOCJE', href: '/category/promocje' },
  { label: 'NOWOŚCI',  href: '/category/nowosci' },
]

export default function Header() {
  const [scrolled,      setScrolled]      = useState(false)
  const [mobileOpen,    setMobileOpen]    = useState(false)
  const [searchOpen,    setSearchOpen]    = useState(false)
  const [cartOpen,      setCartOpen]      = useState(false)
  const [activeMenu,    setActiveMenu]    = useState<string | null>(null)
  const [searchQuery,   setSearchQuery]   = useState('')

  const itemCount = useCartStore((s) => s.itemCount())

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`
    }
  }

  return (
    <>
      {/* Top bar */}
      <div className="bg-satin-dark border-b border-gold-500/10 text-xs text-purple-300 py-2 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <span className="flex items-center gap-2">
            <Sparkles size={10} className="text-gold-500" />
            Kup i opłać do 15:00 — wysyłamy jeszcze dziś!
          </span>
          <div className="flex items-center gap-6">
            <span>Darmowa dostawa od <strong className="text-gold-500">147 zł</strong> (DPD Pickup)</span>
            <span>☎ 81 822 86 87</span>
            <Link href="/info/dostawa" className="hover:text-gold-400 transition-colors">Dostawa i koszty</Link>
            <Link href="/info/zwroty"  className="hover:text-gold-400 transition-colors">Zwroty 30 dni</Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? 'header-blur shadow-card' : 'bg-satin-dark/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 rounded-full bg-gold-gradient flex items-center justify-center shadow-gold">
                <span className="text-purple-950 font-bold text-sm font-display">A</span>
              </div>
              <div>
                <span className="font-display text-2xl font-light tracking-[0.15em] text-gold-gradient">
                  ALUNIA
                </span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV.map((item) => (
                <div
                  key={item.label}
                  className="relative group"
                  onMouseEnter={() => setActiveMenu(item.label)}
                  onMouseLeave={() => setActiveMenu(null)}
                >
                  <Link
                    href={item.href}
                    className={`flex items-center gap-1 px-3 py-2 text-xs font-semibold tracking-[0.1em] transition-colors duration-200 ${
                      item.label === 'PROMOCJE'
                        ? 'text-gold-400 hover:text-gold-300'
                        : item.label === 'NOWOŚCI'
                        ? 'text-purple-300 hover:text-gold-400'
                        : 'text-purple-200 hover:text-gold-400'
                    }`}
                  >
                    {item.label}
                    {item.children && <ChevronDown size={12} className="transition-transform group-hover:rotate-180" />}
                  </Link>

                  {/* Mega dropdown */}
                  {item.children && activeMenu === item.label && (
                    <div className="absolute top-full left-0 w-52 mt-1 card-satin rounded-sm shadow-luxury py-2 z-50">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="block px-4 py-2 text-xs text-purple-200 hover:text-gold-400 hover:bg-purple-900/30 transition-colors"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Icons */}
            <div className="flex items-center gap-2">
              {/* Search */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-purple-300 hover:text-gold-400 transition-colors"
                aria-label="Szukaj"
              >
                <Search size={20} />
              </button>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                className="p-2 text-purple-300 hover:text-gold-400 transition-colors hidden sm:flex"
                aria-label="Lista życzeń"
              >
                <Heart size={20} />
              </Link>

              {/* Cart */}
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 text-purple-300 hover:text-gold-400 transition-colors"
                aria-label="Koszyk"
              >
                <ShoppingBag size={20} />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-gold-500 text-purple-950 text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 text-purple-300 hover:text-gold-400 transition-colors ml-1"
                aria-label="Menu"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Search bar */}
          {searchOpen && (
            <div className="pb-4 border-t border-purple-800/30 pt-4">
              <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-3">
                <input
                  type="text"
                  placeholder="Szukaj kosmetyków, marek, kategorii..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-luxury flex-1 rounded-none text-sm"
                  autoFocus
                />
                <button type="submit" className="btn-gold px-6 py-3">
                  Szukaj
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-purple-800/30 bg-satin-dark pb-4 max-h-[70vh] overflow-y-auto">
            {NAV.map((item) => (
              <div key={item.label}>
                <Link
                  href={item.href}
                  className="block px-6 py-3 text-sm font-semibold tracking-wider text-purple-200 hover:text-gold-400 border-b border-purple-800/20"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
                {item.children?.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    className="block px-10 py-2 text-xs text-purple-400 hover:text-gold-400"
                    onClick={() => setMobileOpen(false)}
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Cart drawer */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
                                                                                                                                                          