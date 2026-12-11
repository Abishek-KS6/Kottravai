import type { DashboardSummaryResponse } from '../types/dashboard'
import { apiClient } from './api'

export async function fetchDashboardSummary(): Promise<DashboardSummaryResponse> {
  const response = await apiClient.get<DashboardSummaryResponse>(
    '/api/dashboard/summary',
  )
  return response.data
}
