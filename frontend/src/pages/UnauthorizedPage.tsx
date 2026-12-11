import { Link, useNavigate } from 'react-router-dom'
import { LogOut, ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/useAuth'

export function UnauthorizedPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FDF7FB] px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Manufacturer Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {user
            ? `Your account (${user.email}) has the ${user.role} role. The ERP dashboard is restricted to MANUFACTURER accounts.`
            : 'You do not have permission to access the Manufacturer Dashboard.'}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-[#FDF7FB]"
          >
            Return Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B5128F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#960e76]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out &amp; Switch Account
          </button>
        </div>
      </div>
    </div>
  )
}
