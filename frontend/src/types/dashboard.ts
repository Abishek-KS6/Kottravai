import type { User } from './auth'

export interface MetricSummary {
  key: string
  label: string
  value: number | null
  status: string
  available_in_phase: string
  note: string
}

export interface ModuleReadiness {
  key: string
  name: string
  phase: string
  configured: boolean
  description: string
}

export interface ActivityItem {
  id: string
  title: string
  timestamp: string
  category: string
}

export interface DashboardSummaryResponse {
  manufacturer: User
  metrics: MetricSummary[]
  modules: ModuleReadiness[]
  recent_activity: ActivityItem[]
  generated_at: string
}
