import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  Package,
  Play,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react'
import { ArtisanWorkshopAnimation } from '../components/ArtisanWorkshopAnimation'

interface ErpModuleCard {
  title: string
  description: string
  highlights: string[]
  icon: typeof Package
  to: string
}

const ERP_MODULES: ErpModuleCard[] = [
  {
    title: 'Order & Customer Management',
    description:
      'Sync direct-to-buyer e-commerce orders with village artisan clusters and track fulfillment in real time.',
    highlights: ['Unified storefront & B2B orders', 'Customer & dispatch tracking'],
    icon: ShoppingBag,
    to: '/shop',
  },
  {
    title: 'Raw Material & Inventory',
    description:
      'Procure raw materials from local suppliers, monitor stock levels, and trigger automated low-stock alerts.',
    highlights: ['Supplier & purchase logs', 'Real-time batch inventory'],
    icon: Package,
    to: '/raw-materials',
  },
  {
    title: 'Production Planning & Workflow',
    description:
      'Schedule manufacturing work orders, balance workshop capacity, and coordinate multi-village production.',
    highlights: ['Work order lifecycle', 'Cluster capacity planning'],
    icon: Factory,
    to: '/dashboard/production',
  },
  {
    title: 'Product Quality Monitoring',
    description:
      'Enforce standardized craft inspection checklists and Kottravai Assured quality gates before dispatch.',
    highlights: ['Batch defect tracking', 'Kottravai Assured grading'],
    icon: ClipboardCheck,
    to: '/dashboard/inventory',
  },
  {
    title: 'Artisan Attendance & Payments',
    description:
      'Track daily artisan attendance, piece-rate output, and transparent digital wage payouts.',
    highlights: ['Attendance & work logs', 'Automated wage settlement'],
    icon: Users,
    to: '/dashboard',
  },
  {
    title: 'AI/ML Demand & Yield Intelligence',
    description:
      'Powered by Python & Scikit-learn to forecast seasonal craft demand and optimize raw material reorders.',
    highlights: ['Demand forecasting', 'Smart reorder recommendations'],
    icon: BrainCircuit,
    to: '/dashboard/analytics',
  },
]

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FDF7FB] text-[#2D1B4E]">
      <style>{`
        @keyframes float3d {
          0%, 100% { transform: perspective(900px) rotateY(-8deg) rotateX(4deg) translateY(0px); }
          50% { transform: perspective(900px) rotateY(8deg) rotateX(-4deg) translateY(-10px); }
        }
        .card-3d-float {
          animation: float3d 6s ease-in-out infinite;
          transform-style: preserve-3d;
        }
      `}</style>

      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-pink-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex flex-col leading-none">
            <span className="font-display text-xl font-extrabold tracking-tight text-[#2D1B4E]">
              Kottravai
            </span>
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#B5128F]">
              Rural ERP &amp; 3D Studio
              <Sparkles className="h-2.5 w-2.5" />
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-bold text-[#2D1B4E] md:flex">
            <a href="#showcase-3d" className="hover:text-[#B5128F]">
              3D Studio
            </a>
            <a href="#modules" className="hover:text-[#B5128F]">
              ERP Modules
            </a>
            <Link to="/shop" className="hover:text-[#B5128F]">
              Marketplace
            </Link>
            <Link to="/dashboard" className="hover:text-[#B5128F]">
              Seller Hub
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-full border border-[#B5128F] px-4 py-1.5 text-xs font-bold text-[#B5128F] hover:bg-[#B5128F] hover:text-white"
            >
              Login
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#B5128F] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#960e76]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Shop Now
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-8">
        {/* 3D Animated Hero */}
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#2D1B4E] via-[#4A1C5A] to-[#B5128F] p-6 text-white shadow-xl sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-pink-100">
                Women-Led Rural Manufacturing &amp; 3D Commerce
              </span>
              <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Kottravai 3D Artisan Marketplace &amp; ERP
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-pink-100 sm:text-base">
                Experience handcrafted coconut shell, terracotta, and natural fiber crafts in interactive 3D—backed by AI demand forecasting and village cluster ERP.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-extrabold uppercase tracking-wide text-[#B5128F] shadow-md hover:bg-pink-50"
                >
                  Explore Marketplace
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="/kottravai-3d.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-pink-100 hover:text-white"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  3D Studio
                </a>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-pink-100 hover:text-white"
                >
                  Seller ERP
                </Link>
              </div>
            </div>

            {/* 3D Floating Product & Live API Card */}
            <div className="lg:col-span-5 space-y-4">
              <div className="card-3d-float rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md shadow-2xl">
                <div className="flex items-center justify-between text-xs font-bold text-pink-100 mb-3">
                  <span>INTERACTIVE 3D CRAFT PREVIEW</span>
                  <span className="rounded-full bg-[#B5128F] px-2 py-0.5 text-[10px]">LIVE WEBGL</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    {
                      name: 'Nativity Set',
                      price: '₹600',
                      img: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/rriij943th8-1772637703492.png',
                    },
                    {
                      name: 'Shell Planter',
                      price: '₹250',
                      img: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/fmgdv3264zu-1772640046533.JPG',
                    },
                    {
                      name: 'Blue Pendant',
                      price: '₹572',
                      img: 'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/22jn2bddb92-1778154030619-output_2_1x1_800kb.webp',
                    },
                  ].map((item) => (
                    <a
                      key={item.name}
                      href="/kottravai-3d.html"
                      target="_blank"
                      rel="noreferrer"
                      className="group rounded-xl bg-white p-2 text-center text-[#2D1B4E] shadow-md transition-transform hover:-translate-y-1.5"
                    >
                      <img
                        src={item.img}
                        alt={item.name}
                        className="h-20 w-full rounded-lg object-cover"
                      />
                      <p className="mt-1.5 truncate text-[11px] font-bold">{item.name}</p>
                      <p className="text-[11px] font-extrabold text-[#B5128F]">{item.price}</p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Animated Rural Woman Artisan Workshop */}
        <ArtisanWorkshopAnimation />

        {/* Embedded Live 3D Studio */}
        <section id="showcase-3d" className="overflow-hidden rounded-3xl border border-pink-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#2D1B4E]">
                Interactive 3D Product Studio
              </h2>
              <p className="text-xs text-slate-500">
                Drag to rotate the 3D craft object or switch between Kottravai collections
              </p>
            </div>
            <a
              href="/kottravai-3d.html"
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#B5128F] px-4 py-2 text-xs font-bold text-white hover:bg-[#960e76]"
            >
              Open Fullscreen 3D
            </a>
          </div>
          <iframe
            src="/kottravai-3d.html"
            title="Kottravai 3D Product Studio"
            className="h-[520px] w-full rounded-2xl border border-pink-100"
          />
        </section>

        {/* ERP Modules Grid */}
        <section id="modules">
          <div className="mb-4 flex items-center justify-between rounded-2xl border border-pink-100 bg-white px-5 py-4 shadow-xs">
            <div>
              <h2 className="font-display text-lg font-bold text-[#2D1B4E]">
                Complete Rural Manufacturing ERP Suite
              </h2>
              <p className="text-xs text-slate-500">
                Built for village-level artisan clusters, cooperatives, and direct-to-consumer brands
              </p>
            </div>
            <Link
              to="/register"
              className="hidden rounded-full bg-[#B5128F] px-4 py-2 text-xs font-bold text-white hover:bg-[#960e76] sm:inline-block"
            >
              Register Cluster
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {ERP_MODULES.map((mod) => {
              const Icon = mod.icon
              return (
                <Link
                  key={mod.title}
                  to={mod.to}
                  className="group flex flex-col justify-between rounded-2xl border border-pink-100 bg-white p-5 shadow-xs transition duration-300 hover:-translate-y-1 hover:border-[#B5128F] hover:shadow-md"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF7FB] text-[#B5128F]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#2D1B4E] group-hover:text-[#B5128F]">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {mod.description}
                    </p>
                    <ul className="mt-3 space-y-1">
                      {mod.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-1.5 text-xs text-slate-700">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#B5128F]">
                    Open Module
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      </main>
    </div>
  )
}
