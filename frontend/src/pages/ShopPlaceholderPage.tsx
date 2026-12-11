import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  CheckCircle2,
  Factory,
  LogOut,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { ArtisanWorkshopAnimation } from '../components/ArtisanWorkshopAnimation'
import { createOrder } from '../services/orderStore'

interface Product {
  id: string
  name: string
  cluster: string
  category: string
  price: number
  mrp: number
  rating: number
  reviews: number
  badge?: string
  image: string
  stock: number
  delivery: string
}

interface CartItem {
  product: Product
  quantity: number
}

const CATEGORIES = [
  'All',
  'Coconut Shell',
  'Terracotta & Jewelry',
  'Home & Decor',
]

const PRODUCTS: Product[] = [
  {
    id: 'k-01',
    name: 'Kottravai Handmade Coconut Shell Nativity Set – Eco-Friendly Christmas Nativity Scene Decor',
    cluster: 'Mathalampaarai Hub, Tenkasi',
    category: 'Home & Decor',
    price: 600,
    mrp: 1200,
    rating: 4.9,
    reviews: 142,
    badge: '50% OFF',
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/rriij943th8-1772637703492.png',
    stock: 20,
    delivery: 'Free delivery by Tomorrow',
  },
  {
    id: 'k-02',
    name: 'Kottravai Handmade Coconut Shell Hanging Planter – Eco-Friendly Plant Holder for Home & Garden',
    cluster: 'Mathalampaarai Hub, Tenkasi',
    category: 'Home & Decor',
    price: 250,
    mrp: 500,
    rating: 4.8,
    reviews: 218,
    badge: 'Bestseller',
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/fmgdv3264zu-1772640046533.JPG',
    stock: 35,
    delivery: 'Free delivery in 2 days',
  },
  {
    id: 'k-03',
    name: 'Kottravai Handmade Coconut Shell Mobile Holder – Eco-Friendly Natural Phone Stand for Desk',
    cluster: 'Mathalampaarai Hub, Tenkasi',
    category: 'Coconut Shell',
    price: 225,
    mrp: 450,
    rating: 4.7,
    reviews: 310,
    badge: 'Eco Choice',
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/vnvvdjltl9h-1772631672712.png',
    stock: 48,
    delivery: 'Free delivery by Tomorrow',
  },
  {
    id: 'k-04',
    name: 'Kottravai Handmade Coconut Shell Bird House – Eco-Friendly Hanging Bird Nest for Garden & Balcony',
    cluster: 'Mathalampaarai Hub, Tenkasi',
    category: 'Home & Decor',
    price: 600,
    mrp: 1200,
    rating: 4.8,
    reviews: 164,
    badge: 'Kottravai Assured',
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/1mqdqflurgk-1772638733061.JPG',
    stock: 19,
    delivery: 'Free delivery in 2 days',
  },
  {
    id: 'k-05',
    name: 'Kottravai Handmade Coconut Shell Wine Cups (Pack of 2) – Eco-Friendly Natural Coconut Goblet Set',
    cluster: 'Mathalampaarai Hub, Tenkasi',
    category: 'Coconut Shell',
    price: 375,
    mrp: 750,
    rating: 4.9,
    reviews: 285,
    badge: 'Bestseller',
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/1l0xcb5i60n-1772640644719.png',
    stock: 26,
    delivery: 'Free delivery by Tomorrow',
  },
  {
    id: 'k-06',
    name: 'Elegant Red Stone Gold Plated Necklace Set with Earrings',
    cluster: 'Madurai Women Artisans',
    category: 'Terracotta & Jewelry',
    price: 200,
    mrp: 200,
    rating: 4.6,
    reviews: 195,
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/m34awxdhst-1778069567937-minimal_set_800.webp',
    stock: 30,
    delivery: 'Free delivery in 2 days',
  },
  {
    id: 'k-07',
    name: 'Kottravai Handmade Coconut Shell Tea Cup – Eco-Friendly Natural Coconut Cup for Tea & Coffee',
    cluster: 'Mathalampaarai Hub, Tenkasi',
    category: 'Coconut Shell',
    price: 174.5,
    mrp: 349,
    rating: 4.7,
    reviews: 412,
    badge: '50% OFF',
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/wv574b7bv6-1772613677461.png',
    stock: 65,
    delivery: 'Free delivery by Tomorrow',
  },
  {
    id: 'k-08',
    name: 'Blue Terracotta Pendant Necklace Set',
    cluster: 'Madurai Women Artisans',
    category: 'Terracotta & Jewelry',
    price: 572,
    mrp: 572,
    rating: 4.8,
    reviews: 178,
    badge: 'Handcrafted',
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/22jn2bddb92-1778154030619-output_2_1x1_800kb.webp',
    stock: 22,
    delivery: 'Free delivery by Tomorrow',
  },
  {
    id: 'k-09',
    name: 'The Quote Stand – Coconut Shell',
    cluster: 'Mathalampaarai Hub, Tenkasi',
    category: 'Coconut Shell',
    price: 250,
    mrp: 500,
    rating: 4.6,
    reviews: 134,
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/0h8u2jhsr4yd-1787649196647-ChatGPT%20Image%20Aug%2025,%202026,%2002_36_01%20PM.webp',
    stock: 40,
    delivery: 'Free delivery in 2 days',
  },
  {
    id: 'k-10',
    name: 'Kottravai Coconut Shell Boats – Handcrafted Eco-Friendly Serving Boats (Set of 10)',
    cluster: 'Mathalampaarai Hub, Tenkasi',
    category: 'Coconut Shell',
    price: 175,
    mrp: 350,
    rating: 4.9,
    reviews: 320,
    badge: 'Zero Waste',
    image: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/dcsom03wbwv-1774788083135-Gemini_Generated_Image_9hed9k9hed9k9hed.webp',
    stock: 55,
    delivery: 'Free delivery by Tomorrow',
  },
]

export function ShopPlaceholderPage() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc'>('popular')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = PRODUCTS.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.cluster.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      return matchesCat && matchesQuery
    })

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price)
    }
    return [...list].sort((a, b) => b.reviews - a.reviews)
  }, [searchQuery, selectedCategory, sortBy])

  const addToCart = (product: Product) => {
    setOrderPlaced(false)
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item,
        )
      }
      return [...prev, { product, quantity: 1 }]
    })
  }

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const cartMrpTotal = cart.reduce((sum, item) => sum + item.product.mrp * item.quantity, 0)
  const cartSavings = Math.max(0, cartMrpTotal - cartTotal)

  const handleCheckout = () => {
    createOrder({
      customerName: user?.full_name || 'Guest Customer',
      customerCity: 'Tamil Nadu, IN',
      paymentMethod: 'UPI',
      items: cart.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        cluster: product.cluster,
        price: product.price,
        quantity,
        image: product.image,
      })),
      totalAmount: cartTotal,
      savings: cartSavings,
    })
    setOrderPlaced(true)
    setCart([])
  }

  return (
    <div className="min-h-screen bg-white text-[#2D1B4E]">
      {/* Kottravai Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-pink-100 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
          <Link to="/" className="flex shrink-0 flex-col leading-none">
            <span className="font-display text-xl font-extrabold tracking-tight text-[#2D1B4E] sm:text-2xl">
              Kottravai
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-[#B5128F]">
              Rural Artisan Store
            </span>
          </Link>

          <div className="relative flex-1 max-w-2xl">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search coconut shell bowls, terracotta jewelry, planters..."
              className="w-full rounded-full border border-slate-200 bg-[#FDF7FB] py-2 pl-4 pr-10 text-sm text-[#2D1B4E] placeholder:text-slate-400 focus:border-[#B5128F] focus:outline-none"
            />
            <Search className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B5128F]" />
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <span className="hidden text-xs font-semibold text-[#2D1B4E] md:inline">
                  {user.full_name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#2D1B4E] hover:border-[#B5128F] hover:text-[#B5128F]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="rounded-full border border-[#B5128F] px-4 py-1.5 text-xs font-bold text-[#B5128F] hover:bg-[#B5128F] hover:text-white"
              >
                Login
              </Link>
            )}

            <Link
              to="/dashboard"
              className="hidden items-center gap-1.5 text-xs font-semibold text-[#2D1B4E] hover:text-[#B5128F] sm:inline-flex"
            >
              <Factory className="h-4 w-4" />
              ERP Hub
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-full bg-[#2D1B4E] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#B5128F]"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B5128F] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Category Strip */}
      <div className="border-b border-slate-100 bg-[#FDF7FB]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#B5128F] text-white shadow-xs'
                    : 'bg-white text-[#2D1B4E] border border-slate-200 hover:border-[#B5128F] hover:text-[#B5128F]'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Kottravai Hero Banner */}
        <section className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-[#2D1B4E] via-[#4A1C5A] to-[#B5128F] p-6 text-white shadow-md sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-pink-100">
                Women-Led Rural Skill Hubs • Tenkasi &amp; Madurai
              </span>
              <h1 className="font-display mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
                Handcrafted by Rural Women, Loved Everywhere
              </h1>
              <p className="mt-2 text-sm text-pink-100">
                Shop authentic coconut shell crafts, terracotta jewelry, and eco-friendly home decor directly from Kottravai artisan clusters.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href="/kottravai-3d.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-[#B5128F] shadow-sm hover:bg-pink-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Launch 3D Product Showcase
                </a>
              </div>
            </div>

            {/* 3-Product 3D Rotating Preview */}
            <div className="flex items-center gap-3">
              {PRODUCTS.slice(0, 3).map((item, idx) => (
                <div
                  key={item.id}
                  className="flex h-24 w-24 flex-col items-center justify-center overflow-hidden rounded-xl border border-white/25 bg-white p-1.5 shadow-lg transition-transform duration-500 hover:scale-110"
                  style={{
                    transform: `perspective(600px) rotateY(${(idx - 1) * 14}deg)`,
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full rounded-lg object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="mb-6">
          <ArtisanWorkshopAnimation />
        </div>

        {/* Toolbar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="text-sm font-semibold text-[#2D1B4E]">
            Showing <span className="text-[#B5128F]">{filteredProducts.length}</span> handcrafted products
            {selectedCategory !== 'All' && (
              <span className="ml-1 text-slate-500">in {selectedCategory}</span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-semibold text-slate-500">Sort By:</span>
            {(
              [
                { id: 'popular', label: 'Popularity' },
                { id: 'price_asc', label: 'Price -- Low to High' },
                { id: 'price_desc', label: 'Price -- High to Low' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`rounded-full px-3 py-1 font-semibold transition ${
                  sortBy === opt.id
                    ? 'bg-[#2D1B4E] text-white'
                    : 'text-slate-600 hover:text-[#B5128F]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-slate-100 bg-[#FDF7FB] p-12 text-center">
            <p className="text-base font-bold text-[#2D1B4E]">No products matched your search</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search or selecting another craft category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('All')
              }}
              className="mt-4 rounded-full bg-[#B5128F] px-5 py-2 text-xs font-bold text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const discount =
                product.mrp > product.price
                  ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
                  : 0
              return (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-100 bg-white p-3.5 shadow-xs transition hover:border-pink-200 hover:shadow-md"
                >
                  <div>
                    <div className="relative h-52 overflow-hidden rounded-lg bg-[#FDF7FB]">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {product.badge && (
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-[#B5128F] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[#B5128F]">
                      {product.cluster}
                    </p>
                    <h2 className="mt-0.5 line-clamp-2 text-sm font-bold text-[#2D1B4E] group-hover:text-[#B5128F]">
                      {product.name}
                    </h2>

                    <div className="mt-2 flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        {product.rating}
                        <Star className="h-2.5 w-2.5 fill-white" />
                      </span>
                      <span className="text-xs text-slate-500">({product.reviews})</span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#2D1B4E]">
                        <BadgeCheck className="h-3.5 w-3.5 text-[#B5128F]" />
                        Assured
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-[#2D1B4E]">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      {discount > 0 && (
                        <>
                          <span className="text-xs text-slate-400 line-through">
                            ₹{product.mrp.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs font-bold text-emerald-600">
                            {discount}% off
                          </span>
                        </>
                      )}
                    </div>

                    <p className="mt-1 text-[11px] font-medium text-slate-500">{product.delivery}</p>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="flex-1 rounded-lg bg-[#B5128F] py-2 text-xs font-bold uppercase text-white transition hover:bg-[#960e76]"
                    >
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product)
                        setCartOpen(true)
                      }}
                      className="flex-1 rounded-lg bg-black py-2 text-xs font-bold uppercase text-white transition hover:bg-neutral-800"
                    >
                      Buy Now
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
          <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#2D1B4E] px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                <h2 className="text-base font-bold">My Cart ({cartCount})</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-sm p-1 hover:bg-white/15"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {orderPlaced ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <h3 className="mt-3 text-base font-bold text-[#2D1B4E]">
                    Order Placed Successfully!
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Your order has been synced with the Kottravai artisan cluster ERP for dispatch.
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingCart className="mx-auto h-12 w-12 text-slate-300" />
                  <p className="mt-3 text-sm font-bold text-[#2D1B4E]">Your cart is empty!</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add handcrafted items from our rural artisan clusters.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex gap-3 rounded-xl border border-slate-200 p-3"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-16 w-16 shrink-0 rounded-lg object-cover bg-[#FDF7FB]"
                      />
                      <div className="flex-1">
                        <p className="line-clamp-1 text-xs font-bold text-[#2D1B4E]">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-slate-500">{product.cluster}</p>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-sm font-bold text-[#2D1B4E]">
                            ₹{(product.price * quantity).toLocaleString('en-IN')}
                          </span>
                          {product.mrp > product.price && (
                            <span className="text-[11px] text-slate-400 line-through">
                              ₹{(product.mrp * quantity).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, -1)}
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-xs font-bold">{quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, 1)}
                              aria-label={`Increase quantity of ${product.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-slate-700 hover:bg-slate-100"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => updateQty(product.id, -quantity)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-slate-200 bg-[#FDF7FB] p-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Price ({cartCount} {cartCount === 1 ? 'item' : 'items'})</span>
                    <span>₹{cartMrpTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-emerald-600">
                    <span>Discount</span>
                    <span>-₹{cartSavings.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#2D1B4E]">
                    <span>Total Amount</span>
                    <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="mt-4 w-full rounded-lg bg-[#B5128F] py-3 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm hover:bg-[#960e76]"
                >
                  Place Order
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
