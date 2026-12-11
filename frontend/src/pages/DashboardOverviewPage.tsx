import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Clock,
  Factory,
  Layers,
  Package,
  PieChart as PieChartIcon,
  RefreshCw,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'
import { fetchDashboardSummary } from '../services/dashboardService'
import type { DashboardSummaryResponse } from '../types/dashboard'

const METRIC_ICONS: Record<string, typeof Package> = {
  total_products: Package,
  raw_material_stock: Layers,
  active_production_orders: Factory,
  completed_orders: CheckCircle2,
}

export function DashboardOverviewPage() {
  const [summary, setSummary] = useState<DashboardSummaryResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadSummary = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchDashboardSummary()
      setSummary(data)
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail
        setError(
          typeof detail === 'string'
            ? detail
            : 'Unable to load dashboard summary from /api/dashboard/summary.',
        )
      } else {
        setError('An unexpected error occurred while loading the dashboard.')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchDashboardSummary()
      .then((data) => {
        if (active) {
          setSummary(data)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          if (axios.isAxiosError(err)) {
            const detail = err.response?.data?.detail
            setError(
              typeof detail === 'string'
                ? detail
                : 'Unable to load dashboard summary from /api/dashboard/summary.',
            )
          } else {
            setError('An unexpected error occurred while loading the dashboard.')
          }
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      </div>
    )
  }

  if (error || !summary) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-6 shadow-xs">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Dashboard Summary Unavailable
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {error ?? 'Could not retrieve manufacturer dashboard data.'}
            </p>
            <button
              type="button"
              onClick={() => void loadSummary()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#B5128F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#960e76]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-pink-100 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#FDF7FB] px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            Active Manufacturer Account
          </span>
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            Welcome, {summary.manufacturer.full_name}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Your workspace is authenticated and ready. Operational metrics will
            populate automatically as inventory, production, and order modules are
            enabled.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSummary()}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-[#FDF7FB]"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#B5128F]" />
          Refresh Summary
        </button>
      </section>

      {/* Summary KPI Cards */}
      <section aria-label="Dashboard Summary Cards">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summary.metrics.map((metric) => {
            const Icon = METRIC_ICONS[metric.key] ?? ClipboardList
            return (
              <article
                key={metric.key}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {metric.label}
                    </p>
                    <p className="mt-2 text-lg font-bold text-slate-800">
                      {metric.value !== null ? metric.value : 'Not configured yet'}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF7FB] text-[#B5128F]">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                    {metric.available_in_phase}
                  </span>
                  <span className="text-slate-500">{metric.note}</span>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Production Analytics Section */}
      <section aria-label="Production Analytics" className="grid gap-6 lg:grid-cols-2">
        {/* Production Trend Chart Placeholder */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FDF7FB] text-[#B5128F]">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Production Trend
                </h3>
                <p className="text-xs text-slate-500">
                  Batch output over time
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              Phase 5
            </span>
          </div>

          <div className="relative mt-5 h-56 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Area
                  type="monotone"
                  dataKey="output"
                  stroke="#047857"
                  fill="#d1fae5"
                />
              </AreaChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <Factory className="h-7 w-7 text-[#B5128F]/70" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                No production records yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Production tracking and output trend charts will be available after
                Phase 5 is implemented.
              </p>
            </div>
          </div>
        </div>

        {/* Production Status Distribution Placeholder */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FDF7FB] text-[#B5128F]">
                <PieChartIcon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Production Status Distribution
                </h3>
                <p className="text-xs text-slate-500">
                  Work orders by stage
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              Phase 5
            </span>
          </div>

          <div className="relative mt-5 h-56 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <PieChartIcon className="h-7 w-7 text-[#B5128F]/70" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                Status breakdown unavailable
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Production status distribution will appear once work order models
                are added in Phase 5.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Inventory Overview Section */}
      <section
        aria-label="Inventory Overview"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Inventory Overview
            </h3>
            <p className="text-xs text-slate-500">
              Inventory management tables and stock tracking will be implemented in
              Phase 4.
            </p>
          </div>
          <span className="inline-flex w-fit rounded-full bg-[#FDF7FB] px-3 py-1 text-xs font-semibold text-emerald-800">
            Scheduled for Phase 4
          </span>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Layers className="h-4 w-4 text-[#B5128F]" />
              Raw Materials
            </div>
            <p className="mt-2 text-xs text-slate-500">
              No raw material records configured yet. Phase 4 will enable supplier
              batches and unit tracking.
            </p>
          </div>

          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Low-Stock Alerts
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Threshold alerts are not active yet. Alerts will trigger once
              inventory thresholds are configured in Phase 4.
            </p>
          </div>

          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Boxes className="h-4 w-4 text-[#B5128F]" />
              Finished Goods
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Finished product stock levels will appear here after Phase 4 catalog
              and warehouse setup.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Activity Section */}
      <section
        aria-label="Recent Activity"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Recent Activity
              </h3>
              <p className="text-xs text-slate-500">
                Latest verified workspace events
              </p>
            </div>
          </div>
        </div>

        {summary.recent_activity.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No operational activity recorded yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Activity logs will appear here as inventory movements, production
              runs, and customer orders are recorded in upcoming phases.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {summary.recent_activity.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-3 text-sm"
              >
                <span className="font-medium text-slate-800">{item.title}</span>
                <span className="text-xs text-slate-500">{item.timestamp}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
