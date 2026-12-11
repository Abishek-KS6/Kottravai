export type UserRole = 'MANUFACTURER' | 'CUSTOMER' | 'ADMIN'

export interface User {
  id: number
  full_name: string
  email: string
  phone_number: string | null
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  full_name: string
  email: string
  phone_number?: string | null
  password: string
  role: 'MANUFACTURER' | 'CUSTOMER'
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: User
}
