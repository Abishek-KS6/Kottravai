import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  Search,
  Truck,
  XCircle,
} from 'lucide-react'
import {
  getOrders,
  NEXT_STATUS,
  updateOrderStatus,
  type CustomerOrder,
  type OrderStatus,
} from '../services/orderStore'

const STATUS_FILTERS: Array<'ALL' | OrderStatus> = [
  'ALL',
  'PLACED',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
]

const STATUS_BADGE: Record<OrderStatus, string> = {
  PLACED: 'bg-amber-100 text-amber-800',
  PACKED: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  OUT_FOR_DELIVERY: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-rose-100 text-rose-800',
}

export function OrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>(() => getOrders())
  const [filter, setFilter] = useState<'ALL' | OrderStatus>('ALL')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((o) => {
      const matchesStatus = filter === 'ALL' || o.status === filter
      const matchesQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerCity.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      return matchesStatus && matchesQuery
    })
  }, [orders, filter, search])

  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + o.totalAmount, 0)
  const pendingCount = orders.filter(
    (o) => o.status === 'PLACED' || o.status === 'PACKED',
  ).length
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length

  const handleAdvance = (order: CustomerOrder) => {
    const next = NEXT_STATUS[order.status]
    if (!next) return
    setOrders(updateOrderStatus(order.id, next))
  }

  const handleCancel = (orderId: string) => {
    setOrders(updateOrderStatus(orderId, 'CANCELLED'))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[#2D1B4E]">
            Customer Orders &amp; Fulfillment
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Real-time Flipkart-style order pipeline synced with the Kottravai storefront.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, buyer, craft..."
            className="w-full rounded-xl border border-slate-200 bg-[#FDF7FB] py-2 pl-9 pr-3 text-sm focus:border-[#B5128F] focus:outline-none"
          />
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B5128F]" />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Orders</span>
            <ClipboardList className="h-4 w-4 text-[#B5128F]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2D1B4E]">{orders.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Gross Revenue</span>
            <PackageCheck className="h-4 w-4 text-[#B5128F]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2D1B4E]">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Pending Dispatch</span>
            <Truck className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-700">{pendingCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Delivered</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">{deliveredCount}</p>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === st
                ? 'bg-[#B5128F] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-[#B5128F] hover:text-[#B5128F]'
            }`}
          >
            {st.replaceAll('_', ' ')}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No orders match your current filter.
          </div>
        ) : (
          filtered.map((order) => {
            const nextStatus = NEXT_STATUS[order.status]
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs md:flex-row md:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-extrabold text-[#2D1B4E]">{order.id}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[order.status]}`}
                    >
                      {order.status.replaceAll('_', ' ')}
                    </span>
                    <span className="rounded-full bg-[#FDF7FB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B5128F]">
                      {order.paymentMethod}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600">
                    Buyer: <span className="font-bold text-[#2D1B4E]">{order.customerName}</span> •{' '}
                    {order.customerCity}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {order.items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center gap-2 rounded-lg border border-slate-100 bg-[#FDF7FB] px-2.5 py-1.5 text-xs"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-7 w-7 rounded object-cover"
                        />
                        <span className="font-semibold text-[#2D1B4E]">
                          {item.name} × {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
                  <span className="text-lg font-extrabold text-[#2D1B4E]">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </span>
                  <div className="flex gap-2">
                    {nextStatus && (
                      <button
                        type="button"
                        onClick={() => handleAdvance(order)}
                        className="rounded-xl bg-[#B5128F] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#960e76]"
                      >
                        Mark {nextStatus.replaceAll('_', ' ')}
                      </button>
                    )}
                    {order.status === 'PLACED' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(order.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
