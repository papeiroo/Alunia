import Link from 'next/link'
import Image from 'next/image'
import { getAllProducts, getNewProducts, getSaleProducts, formatPrice } from '@/lib/products'
import ProductCard from '@/components/ProductCard'
import { ArrowRight, Sparkles, Shield, Truck, RotateCcw, Star } from 'lucide-react'

// ─── Category cards for hero grid ───────────────────────────

const HERO_CATEGORIES = [
  { name: 'Włosy',     href: '/category/wlosy',     emoji: '✦', desc: 'Szampony, maski, koloryzacja' },
  { name: 'Twarz',     href: '/category/twarz',     emoji: '✧', desc: 'Kremy, serum, oczyszczanie' },
  { name: 'Ciało',     href: '/category/cialo',     emoji: '◈', desc: 'Balsamy, olejki, pielęgnacja' },
  { name: 'Makijaż',   href: '/category/makijaz',   emoji: '◇', desc: 'Podkłady, tusze, palety' },
  { name: 'Mężczyzna', href: '/category/mezczyzna', emoji: '◉', desc: 'Broda, stylizacja, golenie' },
  { name: 'Paznokcie', href: '/category/paznokcie', emoji: '◆', desc: 'Hybrydy, żele, akcesoria' },
]

const BRANDS_FEATURED = [
  'Wella', 'Goldwell', 'Schwarzkopf', 'Olaplex', 'Fanola', 'Montibello',
  'Milk Shake', 'Echosline', 'American Crew', 'MoroccanOil', 'K18', 'Artego',
]

const FEATURES = [
  {
    icon: Truck,
    title: 'Darmowa dostawa od 147 zł',
    desc: 'InPost, DPD, DHL, Poczta Polska — 14 metod dostawy do wyboru.',
  },
  {
    icon: Shield,
    title: 'Bezpieczne zakupy',
    desc: 'Przelewy24, BLIK, przelew lub płatność przy odbiorze.',
  },
  {
    icon: RotateCcw,
    title: 'Zwrot do 30 dni',
    desc: 'Niesatysfakcjonujący produkt? Zwróć bez pytania.',
  },
  {
    icon: Sparkles,
    title: 'Wysyłka tego samego dnia',
    desc: 'Zamów do 15:00 i ciesz się produktem już jutro.',
  },
]

export default async function HomePage() {
  const [newProducts, saleProducts, allProducts] = await Promise.all([
    getNewProducts(8),
    getSaleProducts(8),
    getAllProducts({ sortBy: 'newest' }),
  ])

  const featuredProducts = allProducts.slice(0, 12)

  return (
    <div className="min-h-screen">

      {/* ─── HERO SECTION ─────────────────────────────────── */}
      <section className="relative overflow-hidden min-h-[85vh] flex items-center">
        {/* Luxury background */}
        <div className="absolute inset-0 bg-luxury-hero" />
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-purple-600/10 blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-gold-500/5 blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>

        {/* Gold decorative lines */}
        <div className="absolute top-0 left-0 w-full h-px bg-gold-gradient opacity-30" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-gold-gradient opacity-30" />

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-32 grid lg:grid-cols-2 gap-16 items-center">
          {/* Text */}
          <div className="text-center lg:text-left">
            <p className="text-xs font-semibold tracking-[0.3em] text-gold-500 mb-6 uppercase animate-fade-up">
              Ekskluzywna Drogeria Beauty
            </p>
            <h1 className="font-display text-5xl md:text-7xl font-light leading-tight mb-6 animate-fade-up">
              <span className="text-purple-100">Odkryj</span>
              <br />
              <span className="text-gold-gradient">Luksusową</span>
              <br />
              <span className="text-purple-100">Pielęgnację</span>
            </h1>
            <p className="text-purple-300 text-lg leading-relaxed mb-10 max-w-lg mx-auto lg:mx-0 animate-fade-up">
              Profesjonalne kosmetyki najlepszych światowych marek — Wella, Goldwell,
              Schwarzkopf, Olaplex i setki innych. Wysyłka już od 7,97 zł.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-fade-up">
              <Link
                href="/products"
                className="btn-gold px-10 py-4 text-sm font-bold tracking-widest inline-flex items-center gap-2"
              >
                Odkryj kolekcję
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/category/promocje"
                className="btn-outline-gold px-10 py-4 text-sm font-bold tracking-widest inline-flex items-center gap-2"
              >
                <Sparkles size={14} />
                Promocje
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-6 mt-10 justify-center lg:justify-start">
              <div className="text-center">
                <div className="font-display text-3xl text-gold-400">10 000+</div>
                <div className="text-xs text-purple-400 tracking-wider">PRODUKTÓW</div>
              </div>
              <div className="w-px h-10 bg-purple-700" />
              <div className="text-center">
                <div className="font-display text-3xl text-gold-400">100+</div>
                <div className="text-xs text-purple-400 tracking-wider">MAREK</div>
              </div>
              <div className="w-px h-10 bg-purple-700" />
              <div className="text-center">
                <div className="flex">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} size={14} className="text-gold-400 fill-gold-400" />
                  ))}
                </div>
                <div className="text-xs text-purple-400 tracking-wider">4,9/5</div>
              </div>
            </div>
          </div>

          {/* Category grid */}
          <div className="grid grid-cols-2 gap-3 stagger-children">
            {HERO_CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="card-satin p-5 text-center group animate-fade-up rounded-sm hover:border-gold-500/50"
              >
                <div className="text-2xl text-gold-400/60 group-hover:text-gold-400 transition-colors mb-2 font-display">
                  {cat.emoji}
                </div>
                <div className="font-display text-base font-medium text-purple-100 group-hover:text-gold-300 transition-colors tracking-wide">
                  {cat.name}
                </div>
                <div className="text-[11px] text-purple-400 mt-1 leading-snug">{cat.desc}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES BAR ─────────────────────────────────── */}
      <section className="border-y border-gold-500/10 bg-satin-mid/30 py-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full border border-gold-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon size={16} className="text-gold-500" />
              </div>
              <div>
                <div className="text-xs font-semibold text-purple-100 mb-0.5 tracking-wide">{title}</div>
                <div className="text-[11px] text-purple-400 leading-snug">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── SALE PRODUCTS ────────────────────────────────── */}
      {saleProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-gold-500 mb-2 uppercase">Oferty specjalne</p>
              <h2 className="font-display text-4xl text-purple-100 font-light">Aktualne <span className="text-gold-gradient">Promocje</span></h2>
            </div>
            <Link href="/category/promocje" className="text-xs text-gold-500 hover:text-gold-300 flex items-center gap-1 transition-colors">
              Wszystkie promocje <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 stagger-children">
            {saleProducts.slice(0, 8).map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        </section>
      )}

      {/* ─── FEATURED BRANDS ──────────────────────────────── */}
      <section className="py-12 border-y border-purple-800/30 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 mb-8 text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-gold-500 uppercase mb-2">Strefa marek</p>
          <h2 className="font-display text-3xl text-purple-100 font-light">Popularne <span className="text-gold-gradient">Marki</span></h2>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-2 px-4 scrollbar-hide justify-center flex-wrap max-w-7xl mx-auto">
          {BRANDS_FEATURED.map((brand) => (
            <Link
              key={brand}
              href={`/brand/${brand.toLowerCase().replace(/\s+/g, '-')}`}
              className="flex-shrink-0 px-6 py-3 border border-purple-700/30 text-xs font-semibold tracking-[0.15em] text-purple-300 hover:text-gold-400 hover:border-gold-500/40 transition-all whitespace-nowrap rounded-sm"
            >
              {brand}
            </Link>
          ))}
        </div>
      </section>

      {/* ─── NEW ARRIVALS ─────────────────────────────────── */}
      {newProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-gold-500 mb-2 uppercase">Świeże dostawy</p>
              <h2 className="font-display text-4xl text-purple-100 font-light">Nowe <span className="text-gold-gradient">Produkty</span></h2>
            </div>
            <Link href="/category/nowosci" className="text-xs text-gold-500 hover:text-gold-300 flex items-center gap-1 transition-colors">
              Wszystkie nowości <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 stagger-children">
            {newProducts.slice(0, 8).map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        </section>
      )}

      {/* ─── ALL PRODUCTS (fallback when no scrape yet) ────── */}
      {featuredProducts.length > 0 && newProducts.length === 0 && saleProducts.length === 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-gold-500 mb-2 uppercase">Kolekcja</p>
              <h2 className="font-display text-4xl text-purple-100 font-light">Nasze <span className="text-gold-gradient">Produkty</span></h2>
            </div>
            <Link href="/products" className="text-xs text-gold-500 hover:text-gold-300 flex items-center gap-1 transition-colors">
              Wszystkie produkty <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 stagger-children">
            {featuredProducts.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        </section>
      )}

      {/* ─── NEWSLETTER ───────────────────────────────────── */}
      <section className="relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-satin-gradient opacity-80" />
        <div className="absolute inset-0 bg-purple-radial opacity-50" />
        <div className="relative max-w-2xl mx-auto px-4 text-center">
          <Sparkles className="text-gold-500 mx-auto mb-4" size={24} />
          <h2 className="font-display text-4xl text-purple-100 font-light mb-3">
            Bądź na <span className="text-gold-gradient">bieżąco</span>
          </h2>
          <p className="text-purple-300 mb-8">
            Zapisz się i otrzymaj <strong className="text-gold-400">15 zł rabatu</strong> na pierwsze zamówienie od 97 zł.
            Ekskluzywne oferty i nowości tylko dla subskrybentów.
          </p>
          <form
            action="/api/newsletter"
            method="POST"
            className="flex gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              name="email"
              placeholder="Twój adres e-mail"
              required
              className="input-luxury flex-1 text-sm"
            />
            <button type="submit" className="btn-gold px-6 py-3 whitespace-nowrap text-xs font-bold">
              Zapisz się
            </button>
          </form>
          <p className="text-[11px] text-purple-500 mt-4">
            Bez spamu. Możesz wypisać się w dowolnym momencie.
          </p>
        </div>
      </section>

    </div>
  )
}
