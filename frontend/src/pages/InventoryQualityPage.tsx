import { useState } from 'react'
import { Boxes, CheckCircle2, ClipboardCheck } from 'lucide-react'

interface QualityBatch {
  id: string
  product: string
  cluster: string
  stock: number
  grade: 'A+' | 'A' | 'REWORK'
  defectRate: string
  assured: boolean
}

const INITIAL_BATCHES: QualityBatch[] = [
  { id: 'QC-101', product: 'Coconut Shell Nativity Set', cluster: 'Mathalampaarai, Tenkasi', stock: 20, grade: 'A+', defectRate: '0.8%', assured: true },
  { id: 'QC-102', product: 'Coconut Shell Wine Cups (Pack of 2)', cluster: 'Mathalampaarai, Tenkasi', stock: 26, grade: 'A+', defectRate: '1.1%', assured: true },
  { id: 'QC-103', product: 'Blue Terracotta Pendant Set', cluster: 'Madurai Women Hub', stock: 22, grade: 'A', defectRate: '2.4%', assured: true },
  { id: 'QC-104', product: 'Coconut Shell Tea Cup', cluster: 'Mathalampaarai, Tenkasi', stock: 65, grade: 'REWORK', defectRate: '4.5%', assured: false },
]

export function InventoryQualityPage() {
  const [batches, setBatches] = useState<QualityBatch[]>(INITIAL_BATCHES)

  const approveBatch = (id: string) => {
    setBatches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, grade: 'A+', defectRate: '1.0%', assured: true } : b)),
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-bold text-[#2D1B4E]">
          Product Quality Monitoring &amp; Finished Inventory
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Inspect finished artisan batches, track defect rates, and certify goods with the Kottravai Assured seal.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#2D1B4E]">
            <Boxes className="h-4 w-4 text-[#B5128F]" />
            Finished Goods &amp; Quality Batches ({batches.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FDF7FB] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Batch / Product</th>
                <th className="px-4 py-3">Finished Stock</th>
                <th className="px-4 py-3">Quality Grade</th>
                <th className="px-4 py-3">Defect Rate</th>
                <th className="px-4 py-3 text-right">Certification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {batches.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#2D1B4E]">{b.product}</p>
                    <p className="text-xs text-slate-500">{b.id} • {b.cluster}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold">{b.stock} units</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        b.grade === 'REWORK'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      Grade {b.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{b.defectRate}</td>
                  <td className="px-4 py-3 text-right">
                    {b.assured ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF7FB] px-3 py-1 text-xs font-bold text-[#B5128F]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Kottravai Assured
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => approveBatch(b.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#B5128F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#960e76]"
                      >
                        <ClipboardCheck className="h-3.5 w-3.5" />
                        Certify Batch
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
