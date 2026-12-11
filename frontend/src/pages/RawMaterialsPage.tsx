import { useCallback, useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  History,
  Layers,
  Plus,
  ShoppingCart,
  Trash2,
  Truck,
} from 'lucide-react'
import {
  adjustRawMaterialStock,
  createPurchase,
  createRawMaterial,
  createSupplier,
  deactivateRawMaterial,
  deactivateSupplier,
  fetchPurchases,
  fetchRawMaterials,
  fetchStockTransactions,
  fetchSuppliers,
} from '../services/rawMaterialService'
import type {
  MaterialPurchase,
  PurchaseItemInput,
  RawMaterial,
  StockTransaction,
  Supplier,
} from '../types/rawMaterial'

type TabKey = 'materials' | 'suppliers' | 'purchases' | 'transactions'

function extractErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail
    if (typeof detail === 'string') {
      return detail
    }
  }
  return fallback
}

export function RawMaterialsPage({
  initialTab = 'materials',
}: {
  initialTab?: TabKey
}) {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab)
  const [materials, setMaterials] = useState<RawMaterial[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [purchases, setPurchases] = useState<MaterialPurchase[]>([])
  const [transactions, setTransactions] = useState<StockTransaction[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState<boolean>(false)

  // Material Form
  const [matName, setMatName] = useState('')
  const [matCode, setMatCode] = useState('')
  const [matCategory, setMatCategory] = useState('')
  const [matUnit, setMatUnit] = useState('kg')
  const [matQty, setMatQty] = useState('0')
  const [matReorder, setMatReorder] = useState('10')
  const [matCost, setMatCost] = useState('0')

  // Stock Adjustment Form
  const [adjustTargetId, setAdjustTargetId] = useState<number | ''>('')
  const [adjustQty, setAdjustQty] = useState('')
  const [adjustNotes, setAdjustNotes] = useState('')

  // Supplier Form
  const [supName, setSupName] = useState('')
  const [supContact, setSupContact] = useState('')
  const [supEmail, setSupEmail] = useState('')
  const [supPhone, setSupPhone] = useState('')
  const [supAddress, setSupAddress] = useState('')

  // Purchase Form
  const [purSupplierId, setPurSupplierId] = useState<number | ''>('')
  const [purRef, setPurRef] = useState('')
  const [purDate, setPurDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  )
  const [purNotes, setPurNotes] = useState('')
  const [purItems, setPurItems] = useState<PurchaseItemInput[]>([
    { raw_material_id: 0, quantity: 1, unit_cost: 0 },
  ])

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [mats, sups, purs, txs] = await Promise.all([
        fetchRawMaterials(),
        fetchSuppliers(),
        fetchPurchases(),
        fetchStockTransactions(),
      ])
      setMaterials(mats)
      setSuppliers(sups)
      setPurchases(purs)
      setTransactions(txs)
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to load raw material data.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      fetchRawMaterials(),
      fetchSuppliers(),
      fetchPurchases(),
      fetchStockTransactions(),
    ])
      .then(([mats, sups, purs, txs]) => {
        if (active) {
          setMaterials(mats)
          setSuppliers(sups)
          setPurchases(purs)
          setTransactions(txs)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractErrorMessage(err, 'Failed to load raw material data.'))
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const handleCreateMaterial = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await createRawMaterial({
        material_name: matName.trim(),
        material_code: matCode.trim(),
        category: matCategory.trim(),
        unit: matUnit.trim(),
        current_quantity: Number(matQty) || 0,
        reorder_level: Number(matReorder) || 0,
        unit_cost: Number(matCost) || 0,
      })
      setMatName('')
      setMatCode('')
      setMatCategory('')
      setMatQty('0')
      setMatReorder('10')
      setMatCost('0')
      await loadAll()
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Unable to add raw material.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleAdjustStock = async (e: FormEvent) => {
    e.preventDefault()
    if (!adjustTargetId) return
    setSubmitting(true)
    setError(null)
    try {
      await adjustRawMaterialStock(Number(adjustTargetId), {
        quantity: Number(adjustQty),
        notes: adjustNotes.trim() || null,
      })
      setAdjustTargetId('')
      setAdjustQty('')
      setAdjustNotes('')
      await loadAll()
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Unable to adjust stock.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreateSupplier = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await createSupplier({
        supplier_name: supName.trim(),
        contact_person: supContact.trim() || null,
        email: supEmail.trim() || null,
        phone_number: supPhone.trim() || null,
        address: supAddress.trim() || null,
      })
      setSupName('')
      setSupContact('')
      setSupEmail('')
      setSupPhone('')
      setSupAddress('')
      await loadAll()
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Unable to add supplier.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreatePurchase = async (e: FormEvent) => {
    e.preventDefault()
    if (!purSupplierId) {
      setError('Please select a supplier for the purchase.')
      return
    }
    const validItems = purItems.filter(
      (item) => item.raw_material_id > 0 && item.quantity > 0,
    )
    if (validItems.length === 0) {
      setError('Please select at least one raw material with quantity > 0.')
      return
    }

    setSubmitting(true)
    setError(null)
    try {
      await createPurchase({
        supplier_id: Number(purSupplierId),
        purchase_reference: purRef.trim(),
        purchase_date: purDate,
        notes: purNotes.trim() || null,
        items: validItems,
      })
      setPurSupplierId('')
      setPurRef('')
      setPurNotes('')
      setPurItems([{ raw_material_id: 0, quantity: 1, unit_cost: 0 }])
      await loadAll()
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Unable to record purchase.'))
    } finally {
      setSubmitting(false)
    }
  }

  const lowStockMaterials = materials.filter((m) => m.is_low_stock)
  const purchaseTotalPreview = purItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unit_cost) || 0),
    0,
  )

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[#2D1B4E]">
            {activeTab === 'suppliers'
              ? 'Supplier Management'
              : activeTab === 'purchases'
                ? 'Purchase Management'
                : activeTab === 'transactions'
                  ? 'Stock Transactions'
                  : 'Raw Material Management'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {activeTab === 'suppliers'
              ? 'Manage raw material suppliers, contact details, and rural cluster addresses.'
              : activeTab === 'purchases'
                ? 'Record raw material purchases and sync incoming stock.'
                : activeTab === 'transactions'
                  ? 'Audit log of all material receipts and manual stock adjustments.'
                  : 'Manage raw materials, supplier records, purchases, and stock audit transactions.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'materials', label: 'Materials', icon: Layers },
              { key: 'suppliers', label: 'Suppliers', icon: Truck },
              { key: 'purchases', label: 'Purchases', icon: ShoppingCart },
              { key: 'transactions', label: 'Transactions', icon: History },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#B5128F] text-white shadow-xs'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-[#FDF7FB]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {lowStockMaterials.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <span className="font-semibold">
              {lowStockMaterials.length} low-stock material(s):
            </span>{' '}
            {lowStockMaterials.map((m) => m.material_name).join(', ')}
          </div>
        </div>
      )}

      {/* TAB: RAW MATERIALS */}
      {activeTab === 'materials' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <form
              onSubmit={handleCreateMaterial}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#2D1B4E]">
                <Plus className="h-4 w-4 text-[#B5128F]" />
                Add Raw Material
              </h3>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Material Name <span className="text-[#B5128F]">*</span>
                </label>
                <input
                  required
                  value={matName}
                  onChange={(e) => setMatName(e.target.value)}
                  placeholder="e.g., Organic Cotton Yarn"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Material Code <span className="text-[#B5128F]">*</span>
                  </label>
                  <input
                    required
                    value={matCode}
                    onChange={(e) => setMatCode(e.target.value)}
                    placeholder="e.g., MAT-01"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Category <span className="text-[#B5128F]">*</span>
                  </label>
                  <input
                    required
                    value={matCategory}
                    onChange={(e) => setMatCategory(e.target.value)}
                    placeholder="e.g., Fiber"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Unit <span className="text-[#B5128F]">*</span>
                  </label>
                  <input
                    required
                    value={matUnit}
                    onChange={(e) => setMatUnit(e.target.value)}
                    placeholder="kg, meter, pcs"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Opening Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    value={matQty}
                    onChange={(e) => setMatQty(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Reorder Alert Level
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    value={matReorder}
                    onChange={(e) => setMatReorder(e.target.value)}
                    placeholder="10"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Unit Cost (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={matCost}
                    onChange={(e) => setMatCost(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#B5128F] py-2.5 text-xs font-semibold text-white hover:bg-[#960e76] disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Save Raw Material'}
              </button>
            </form>

            <form
              onSubmit={handleAdjustStock}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#2D1B4E]">
                <ArrowUpDown className="h-4 w-4 text-[#B5128F]" />
                Manual Stock Adjustment
              </h3>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Material <span className="text-[#B5128F]">*</span>
                </label>
                <select
                  required
                  value={adjustTargetId}
                  onChange={(e) =>
                    setAdjustTargetId(e.target.value ? Number(e.target.value) : '')
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                >
                  <option value="">Select material...</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      [{m.material_code}] {m.material_name} ({m.current_quantity} {m.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Quantity (+add stock / -deduct stock) <span className="text-[#B5128F]">*</span>
                </label>
                <input
                  type="number"
                  step="0.001"
                  required
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  placeholder="e.g., +25 or -5"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Reason / Notes
                </label>
                <input
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                  placeholder="e.g., Workshop issue or stock count"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl border border-[#B5128F] bg-[#FDF7FB] py-2 text-xs font-semibold text-[#B5128F] hover:bg-pink-100 disabled:opacity-60"
              >
                Apply Adjustment
              </button>
            </form>
          </div>

          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-200 px-5 py-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Active Raw Materials ({materials.length})
                </h3>
              </div>
              {loading ? (
                <p className="p-6 text-sm text-slate-500">Loading materials...</p>
              ) : materials.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm font-bold text-[#2D1B4E]">No raw materials added yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Use the <span className="font-semibold text-[#B5128F]">Add Raw Material</span> form on the left to add your first material and start tracking stock, reorder alerts, and supplier purchases.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Material</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">Unit Cost</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {materials.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">
                              {m.material_name}
                            </p>
                            <p className="text-xs font-mono text-slate-500">
                              {m.material_code}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {m.category}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {m.current_quantity} {m.unit}
                            <span className="block text-xs text-slate-400">
                              Reorder: {m.reorder_level}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {m.unit_cost}
                          </td>
                          <td className="px-4 py-3">
                            {m.is_low_stock ? (
                              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                                Low Stock
                              </span>
                            ) : (
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                In Stock
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                void deactivateRawMaterial(m.id).then(loadAll)
                              }
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                              title="Deactivate material"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Deactivate
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: SUPPLIERS */}
      {activeTab === 'suppliers' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateSupplier}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 lg:col-span-4"
          >
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Plus className="h-4 w-4 text-[#B5128F]" />
              Add Supplier
            </h3>
            <input
              required
              value={supName}
              onChange={(e) => setSupName(e.target.value)}
              placeholder="Supplier name"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
            <input
              value={supContact}
              onChange={(e) => setSupContact(e.target.value)}
              placeholder="Contact person"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
            <input
              type="email"
              value={supEmail}
              onChange={(e) => setSupEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
            <input
              value={supPhone}
              onChange={(e) => setSupPhone(e.target.value)}
              placeholder="Phone number"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
            <textarea
              rows={2}
              value={supAddress}
              onChange={(e) => setSupAddress(e.target.value)}
              placeholder="Address"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#B5128F] py-2.5 text-xs font-semibold text-white hover:bg-[#960e76] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Supplier'}
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-bold text-slate-900">
                Active Suppliers ({suppliers.length})
              </h3>
            </div>
            {suppliers.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No suppliers added yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {suppliers.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between px-5 py-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {s.supplier_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {[s.contact_person, s.phone_number, s.email]
                          .filter(Boolean)
                          .join(' · ') || 'No contact details'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deactivateSupplier(s.id).then(loadAll)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Deactivate
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: PURCHASES */}
      {activeTab === 'purchases' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreatePurchase}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4 lg:col-span-5"
          >
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShoppingCart className="h-4 w-4 text-[#B5128F]" />
              Record Material Purchase
            </h3>
            <select
              required
              value={purSupplierId}
              onChange={(e) =>
                setPurSupplierId(e.target.value ? Number(e.target.value) : '')
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            >
              <option value="">Select supplier...</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.supplier_name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                required
                value={purRef}
                onChange={(e) => setPurRef(e.target.value)}
                placeholder="Reference (e.g. PO-101)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
              />
              <input
                type="date"
                required
                value={purDate}
                onChange={(e) => setPurDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">
                  Purchase Items
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPurItems((prev) => [
                      ...prev,
                      { raw_material_id: 0, quantity: 1, unit_cost: 0 },
                    ])
                  }
                  className="text-xs font-semibold text-[#B5128F] hover:underline"
                >
                  + Add Line Item
                </button>
              </div>
              {purItems.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <select
                    value={item.raw_material_id}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      setPurItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, raw_material_id: val } : row,
                        ),
                      )
                    }}
                    className="col-span-6 rounded-xl border border-slate-200 px-2 py-2 text-xs"
                  >
                    <option value={0}>Material...</option>
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.material_name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0.001"
                    step="0.001"
                    value={item.quantity}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      setPurItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, quantity: val } : row,
                        ),
                      )
                    }}
                    placeholder="Qty"
                    className="col-span-3 rounded-xl border border-slate-200 px-2 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unit_cost}
                    onChange={(e) => {
                      const val = Number(e.target.value)
                      setPurItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, unit_cost: val } : row,
                        ),
                      )
                    }}
                    placeholder="Cost"
                    className="col-span-3 rounded-xl border border-slate-200 px-2 py-2 text-xs"
                  />
                </div>
              ))}
            </div>

            <input
              value={purNotes}
              onChange={(e) => setPurNotes(e.target.value)}
              placeholder="Purchase notes (optional)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />

            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
              <span>Estimated Total</span>
              <span>{purchaseTotalPreview.toFixed(2)}</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#B5128F] py-2.5 text-xs font-semibold text-white hover:bg-[#960e76] disabled:opacity-60"
            >
              {submitting ? 'Recording...' : 'Record Purchase & Update Stock'}
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-7">
            <div className="border-b border-slate-200 px-5 py-4">
              <h3 className="text-sm font-bold text-slate-900">
                Purchase History ({purchases.length})
              </h3>
            </div>
            {purchases.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No material purchases recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {purchases.map((p) => (
                  <div key={p.id} className="px-5 py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {p.purchase_reference} · {p.supplier_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          Date: {p.purchase_date} · {p.items.length} item(s)
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#B5128F]">
                        Total: {p.total_amount}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: TRANSACTIONS */}
      {activeTab === 'transactions' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-sm font-bold text-slate-900">
              Stock Transaction Audit Log ({transactions.length})
            </h3>
          </div>
          {transactions.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              No stock transactions recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Material</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            tx.transaction_type === 'PURCHASE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {tx.transaction_type}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {tx.raw_material_name ?? tx.raw_material_id}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-800">
                        {tx.quantity}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {tx.reference ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {tx.notes ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
