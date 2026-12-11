import { Link } from 'react-router-dom'
import { ArrowLeft, BrainCircuit, Construction, Layers, Truck } from 'lucide-react'

interface ModulePlaceholderPageProps {
  title: string
  phase: string
  description: string
}

export function ModulePlaceholderPage({
  title,
  phase,
  description,
}: ModulePlaceholderPageProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FDF7FB] text-[#B5128F]">
          <Construction className="h-6 w-6" />
        </div>
        <span className="mt-4 inline-flex rounded-full bg-[#FDF7FB] px-3 py-1 text-xs font-semibold text-[#B5128F]">
          Coming in a future phase ({phase})
        </span>
        <h2 className="mt-3 text-xl font-bold text-[#2D1B4E]">{title}</h2>
        <p className="mt-2 text-sm text-slate-600">{description}</p>

        {/* Data Readiness Preview */}
        <div className="mt-6 rounded-xl border border-pink-100 bg-[#FDF7FB] p-4 text-left">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#B5128F]">
            <BrainCircuit className="h-4 w-4" />
            Phase 3 Data Readiness Preview
          </div>
          <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
            <li>
              • <span className="font-semibold">Raw material stock &amp; reorder velocity</span> (
              <Link to="/raw-materials" className="font-semibold text-[#B5128F] hover:underline">
                /raw-materials
              </Link>
              )
            </li>
            <li>
              • <span className="font-semibold">Supplier lead times &amp; sourcing history</span> (
              <Link to="/suppliers" className="font-semibold text-[#B5128F] hover:underline">
                /suppliers
              </Link>{' '}
              &amp;{' '}
              <Link to="/purchases" className="font-semibold text-[#B5128F] hover:underline">
                /purchases
              </Link>
              )
            </li>
            <li>
              • <span className="font-semibold">Production output &amp; order demand</span> (
              <Link to="/dashboard/production" className="font-semibold text-[#B5128F] hover:underline">
                /dashboard/production
              </Link>{' '}
              &amp;{' '}
              <Link to="/dashboard/orders" className="font-semibold text-[#B5128F] hover:underline">
                /dashboard/orders
              </Link>
              )
            </li>
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-[#B5128F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#960e76]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard Overview
          </Link>
          <Link
            to="/raw-materials"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#2D1B4E] hover:border-[#B5128F] hover:text-[#B5128F]"
          >
            <Layers className="h-3.5 w-3.5" />
            Raw Materials
          </Link>
          <Link
            to="/suppliers"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#2D1B4E] hover:border-[#B5128F] hover:text-[#B5128F]"
          >
            <Truck className="h-3.5 w-3.5" />
            Suppliers
          </Link>
        </div>
      </div>
    </div>
  )
}
