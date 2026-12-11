import { BrainCircuit, Sparkles, TrendingUp } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const FORECAST_DATA = [
  { month: 'Oct', actual: 320, predicted: 340 },
  { month: 'Nov', actual: 460, predicted: 445 },
  { month: 'Dec', actual: 590, predicted: 610 },
  { month: 'Jan', actual: null, predicted: 540 },
  { month: 'Feb', actual: null, predicted: 620 },
  { month: 'Mar', actual: null, predicted: 690 },
]

export function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B5128F]">
          <BrainCircuit className="h-4 w-4" />
          Scikit-learn Demand &amp; Yield Intelligence
        </div>
        <h2 className="mt-1 text-xl font-bold text-[#2D1B4E]">
          AI/ML Demand Forecasting &amp; Reorder Insights
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Predictive order volume and raw-material optimization for Kottravai rural skill hubs.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#2D1B4E]">
            <TrendingUp className="h-4 w-4 text-[#B5128F]" />
            6-Month Craft Demand Forecast (Units)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={FORECAST_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1e4ee" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="actual" name="Actual Orders" fill="#2D1B4E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="predicted" name="AI Forecast" fill="#B5128F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-pink-100 bg-[#FDF7FB] p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#B5128F]">
              <Sparkles className="h-4 w-4" />
              Smart Reorder Alert
            </div>
            <p className="mt-2 text-sm font-bold text-[#2D1B4E]">
              Raw Coconut Shells (Tenkasi Hub)
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Projected festive demand (+28%) recommends ordering <span className="font-bold">450 kg</span> within 5 days to prevent stockout.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase text-slate-500">Top Performing Cluster</p>
            <p className="mt-1 text-base font-extrabold text-[#2D1B4E]">Mathalampaarai Hub, Tenkasi</p>
            <p className="mt-1 text-xs text-emerald-700 font-semibold">98.4% On-Time Fulfillment • 1.1% Defect Rate</p>
          </div>
        </div>
      </div>
    </div>
  )
}
