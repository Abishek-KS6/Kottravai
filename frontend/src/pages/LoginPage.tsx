import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mail,
  Sprout,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const MANUFACTURER_ROUTES = [
  '/dashboard',
  '/raw-materials',
  '/suppliers',
  '/purchases',
]

export function LoginPage() {
  const { isAuthenticated, user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const locationState = location.state as {
    from?: { pathname?: string }
    registeredMessage?: string
  } | null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated && user) {
    if (user.role === 'MANUFACTURER') {
      return <Navigate to="/dashboard" replace />
    }
    if (user.role === 'CUSTOMER') {
      return <Navigate to="/shop" replace />
    }
    return <Navigate to="/unauthorized" replace />
  }

  const validateInputs = (): string | null => {
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      return 'Email address is required.'
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      return 'Please enter a valid email address.'
    }
    if (!password) {
      return 'Password is required.'
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters.'
    }
    return null
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationError = validateInputs()
    if (validationError) {
      setFormError(validationError)
      return
    }

    setSubmitting(true)
    setFormError(null)
    try {
      const authenticatedUser = await login({
        email: email.trim().toLowerCase(),
        password,
      })

      if (authenticatedUser.role === 'MANUFACTURER') {
        const fromPath = locationState?.from?.pathname
        const isAllowedReturnPath =
          typeof fromPath === 'string' &&
          MANUFACTURER_ROUTES.some((prefix) => fromPath.startsWith(prefix))
        navigate(isAllowedReturnPath ? fromPath : '/dashboard', {
          replace: true,
        })
      } else if (authenticatedUser.role === 'CUSTOMER') {
        navigate('/shop', { replace: true })
      } else {
        navigate('/unauthorized', { replace: true })
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail
        if (typeof detail === 'string') {
          setFormError(detail)
        } else if (error.response?.status === 401) {
          setFormError('Invalid email or password.')
        } else {
          setFormError('Unable to sign in. Please verify the backend is running.')
        }
      } else {
        setFormError('An unexpected error occurred while signing in.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#FDF7FB] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#B5128F] hover:text-[#960e76]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B5128F] text-white">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Sign In</h1>
              <p className="text-xs text-slate-500">
                CS-05 · Rural Manufacturing ERP
              </p>
            </div>
          </div>

          {locationState?.registeredMessage && !formError && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-[#FDF7FB] px-3.5 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{locationState.registeredMessage}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700"
              >
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="artisan@villagecraft.in"
                  className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#B5128F] focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#B5128F] focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center rounded-xl bg-[#B5128F] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#960e76] focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to Rural Manufacturing ERP?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#B5128F] hover:text-[#960e76]"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
