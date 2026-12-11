import { useState } from 'react'
import { Factory, Plus } from 'lucide-react'

type Stage = 'PLANNED' | 'IN_PROGRESS' | 'QUALITY_CHECK' | 'COMPLETED'

interface WorkOrder {
  id: string
  product: string
  cluster: string
  targetQty: number
  completedQty: number
  stage: Stage
}

const INITIAL_ORDERS: WorkOrder[] = [
  { id: 'WO-401', product: 'Coconut Shell Tea Cup', cluster: 'Mathalampaarai, Tenkasi', targetQty: 120, completedQty: 95, stage: 'IN_PROGRESS' },
  { id: 'WO-402', product: 'Blue Terracotta Pendant Set', cluster: 'Madurai Women Hub', targetQty: 60, completedQty: 60, stage: 'QUALITY_CHECK' },
  { id: 'WO-403', product: 'Coconut Shell Wine Cups (Pack of 2)', cluster: 'Mathalampaarai, Tenkasi', targetQty: 80, completedQty: 80, stage: 'COMPLETED' },
]

const NEXT_STAGE: Record<Stage, Stage | null> = {
  PLANNED: 'IN_PROGRESS',
  IN_PROGRESS: 'QUALITY_CHECK',
  QUALITY_CHECK: 'COMPLETED',
  COMPLETED: null,
}

export function ProductionPage() {
  const [orders, setOrders] = useState<WorkOrder[]>(INITIAL_ORDERS)
  const [product, setProduct] = useState('')
  const [cluster, setCluster] = useState('Mathalampaarai, Tenkasi')
  const [qty, setQty] = useState('50')

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!product.trim()) return
    setOrders((prev) => [
      {
        id: `WO-${404 + prev.length}`,
        product: product.trim(),
        cluster,
        targetQty: Number(qty) || 50,
        completedQty: 0,
        stage: 'PLANNED',
      },
      ...prev,
    ])
    setProduct('')
  }

  const advance = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o
        const next = NEXT_STAGE[o.stage]
        if (!next) return o
        return {
          ...o,
          stage: next,
          completedQty: next === 'COMPLETED' || next === 'QUALITY_CHECK' ? o.targetQty : Math.round(o.targetQty * 0.5),
        }
      }),
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-bold text-[#2D1B4E]">Production Planning &amp; Workflow</h2>
        <p className="mt-1 text-sm text-slate-600">
          Schedule village cluster work orders, monitor batch progress, and route batches to quality inspection.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAdd}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#2D1B4E]">
            <Plus className="h-4 w-4 text-[#B5128F]" />
            Create Work Order
          </h3>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Craft Product *</label>
            <input
              required
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="e.g., Coconut Shell Hanging Planter"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Assigned Cluster</label>
            <input
              value={cluster}
              onChange={(e) => setCluster(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Target Batch Qty</label>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#B5128F] py-2.5 text-xs font-bold text-white hover:bg-[#960e76]"
          >
            Schedule Work Order
          </button>
        </form>

        <div className="space-y-3 lg:col-span-8">
          {orders.map((o) => {
            const next = NEXT_STAGE[o.stage]
            const pct = Math.round((o.completedQty / o.targetQty) * 100)
            return (
              <div
                key={o.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Factory className="h-4 w-4 text-[#B5128F]" />
                    <span className="text-xs font-bold text-slate-500">{o.id}</span>
                    <span className="rounded-full bg-[#FDF7FB] px-2.5 py-0.5 text-[11px] font-bold text-[#B5128F]">
                      {o.stage.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#2D1B4E]">{o.product}</p>
                  <p className="text-xs text-slate-500">{o.cluster}</p>
                  <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full bg-[#B5128F]" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600">
                    {o.completedQty} / {o.targetQty} units ({pct}%)
                  </p>
                </div>
                {next && (
                  <button
                    type="button"
                    onClick={() => advance(o.id)}
                    className="shrink-0 rounded-xl bg-[#B5128F] px-4 py-2 text-xs font-bold text-white hover:bg-[#960e76]"
                  >
                    Move to {next.replace('_', ' ')}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
