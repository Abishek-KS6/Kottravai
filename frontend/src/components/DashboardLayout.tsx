import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Boxes,
  ClipboardList,
  Factory,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Settings,
  ShoppingCart,
  Sprout,
  Truck,
  UserCheck,
  X,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'

interface NavItem {
  label: string
  to: string
  icon: typeof LayoutDashboard
  end?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'Raw Materials', to: '/raw-materials', icon: Layers },
  { label: 'Suppliers', to: '/suppliers', icon: Truck },
  { label: 'Purchases', to: '/purchases', icon: ShoppingCart },
  { label: 'Production', to: '/dashboard/production', icon: Factory },
  { label: 'Inventory', to: '/dashboard/inventory', icon: Boxes },
  { label: 'Orders', to: '/dashboard/orders', icon: ClipboardList },
  { label: 'Artisans', to: '/dashboard/artisans', icon: UserCheck },
  { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
]

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Sidebar Navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#B5128F] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-pink-50 hover:text-[#B5128F]'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )

  return (
    <div className="flex min-h-screen bg-[#FDF7FB] text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#B5128F] text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-slate-900">
                Rural ERP
              </span>
              <span className="block text-[11px] font-medium text-[#B5128F]">
                Manufacturer Portal
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {renderNavLinks(() => setSidebarOpen(false))}
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B5128F] text-white shadow-xs">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              Rural ERP
            </span>
            <span className="block text-xs font-medium text-[#B5128F]">
              Manufacturer Portal
            </span>
          </div>
        </div>
        {renderNavLinks()}
        <div className="border-t border-slate-200 p-4">
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">Phase 3 Foundation</p>
            <p className="mt-0.5">
              Connected to Supabase PostgreSQL &amp; JWT Auth.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                  Manufacturer Workspace
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  CS-05 · AI-Powered Rural Manufacturing &amp; E-Commerce
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold text-slate-900">
                    {user?.full_name ?? 'Manufacturer'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {user?.email ?? ''} · {user?.role ?? 'MANUFACTURER'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
