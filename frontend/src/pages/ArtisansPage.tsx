import { useState } from 'react'
import { CheckCircle2, Plus, UserCheck, Wallet } from 'lucide-react'

interface Artisan {
  id: string
  name: string
  cluster: string
  skill: string
  presentToday: boolean
  piecesToday: number
  ratePerPiece: number
  paid: boolean
}

const INITIAL_ARTISANS: Artisan[] = [
  { id: 'ART-01', name: 'Muthulakshmi S.', cluster: 'Mathalampaarai, Tenkasi', skill: 'Coconut Shell Carving', presentToday: true, piecesToday: 14, ratePerPiece: 45, paid: false },
  { id: 'ART-02', name: 'Selvi R.', cluster: 'Mathalampaarai, Tenkasi', skill: 'Shell Polishing & Finish', presentToday: true, piecesToday: 18, ratePerPiece: 40, paid: true },
  { id: 'ART-03', name: 'Kavitha M.', cluster: 'Madurai Women Hub', skill: 'Terracotta Jewelry', presentToday: true, piecesToday: 12, ratePerPiece: 55, paid: false },
  { id: 'ART-04', name: 'Meenakshi P.', cluster: 'Kanchipuram Cluster', skill: 'Handloom Weaving', presentToday: false, piecesToday: 0, ratePerPiece: 120, paid: false },
]

export function ArtisansPage() {
  const [artisans, setArtisans] = useState<Artisan[]>(INITIAL_ARTISANS)
  const [name, setName] = useState('')
  const [cluster, setCluster] = useState('Mathalampaarai, Tenkasi')
  const [skill, setSkill] = useState('Coconut Shell Carving')
  const [rate, setRate] = useState('45')

  const presentCount = artisans.filter((a) => a.presentToday).length
  const totalPieces = artisans.reduce((s, a) => s + a.piecesToday, 0)
  const pendingPayout = artisans
    .filter((a) => !a.paid)
    .reduce((s, a) => s + a.piecesToday * a.ratePerPiece, 0)

  const toggleAttendance = (id: string) => {
    setArtisans((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, presentToday: !a.presentToday, piecesToday: !a.presentToday ? a.piecesToday : 0 } : a,
      ),
    )
  }

  const updatePieces = (id: string, delta: number) => {
    setArtisans((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, presentToday: true, piecesToday: Math.max(0, a.piecesToday + delta), paid: false } : a,
      ),
    )
  }

  const markPaid = (id: string) => {
    setArtisans((prev) => prev.map((a) => (a.id === id ? { ...a, paid: true } : a)))
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setArtisans((prev) => [
      {
        id: `ART-0${prev.length + 1}`,
        name: name.trim(),
        cluster,
        skill,
        presentToday: true,
        piecesToday: 0,
        ratePerPiece: Number(rate) || 45,
        paid: false,
      },
      ...prev,
    ])
    setName('')
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-bold text-[#2D1B4E]">
          Artisan Attendance, Work Tracking &amp; Wage Payouts
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Track daily village cluster attendance, piece-rate craft output, and transparent wage settlements.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Present Today</span>
            <UserCheck className="h-4 w-4 text-[#B5128F]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#2D1B4E]">
            {presentCount} / {artisans.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Crafts Completed Today</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">{totalPieces} pcs</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Pending Wage Payout</span>
            <Wallet className="h-4 w-4 text-[#B5128F]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#B5128F]">
            ₹{pendingPayout.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAdd}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#2D1B4E]">
            <Plus className="h-4 w-4 text-[#B5128F]" />
            Register Artisan
          </h3>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Artisan Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Lakshmi V."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Village Cluster</label>
            <input
              value={cluster}
              onChange={(e) => setCluster(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Craft Skill</label>
              <input
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Rate / Piece (₹)</label>
              <input
                type="number"
                min="1"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#B5128F] focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-[#B5128F] py-2.5 text-xs font-bold text-white hover:bg-[#960e76]"
          >
            Add Artisan
          </button>
        </form>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-sm font-bold text-[#2D1B4E]">Cluster Roster &amp; Daily Output</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FDF7FB] text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Artisan</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3">Output</th>
                  <th className="px-4 py-3">Earned</th>
                  <th className="px-4 py-3 text-right">Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {artisans.map((a) => {
                  const earned = a.piecesToday * a.ratePerPiece
                  return (
                    <tr key={a.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#2D1B4E]">{a.name}</p>
                        <p className="text-xs text-slate-500">{a.cluster} • {a.skill}</p>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleAttendance(a.id)}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            a.presentToday ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {a.presentToday ? 'Present' : 'Absent'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updatePieces(a.id, -1)}
                            className="h-6 w-6 rounded-full border border-slate-300 text-xs font-bold"
                          >
                            -
                          </button>
                          <span className="font-bold">{a.piecesToday}</span>
                          <button
                            type="button"
                            onClick={() => updatePieces(a.id, 1)}
                            className="h-6 w-6 rounded-full border border-slate-300 text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#2D1B4E]">₹{earned}</td>
                      <td className="px-4 py-3 text-right">
                        {a.paid ? (
                          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                            Paid
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => markPaid(a.id)}
                            className="rounded-lg bg-[#B5128F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#960e76]"
                          >
                            Pay ₹{earned}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
