export interface RawMaterial {
  id: number
  manufacturer_id: number
  material_name: string
  material_code: string
  category: string
  description: string | null
  unit: string
  current_quantity: string | number
  reorder_level: string | number
  unit_cost: string | number
  is_active: boolean
  is_low_stock: boolean
  created_at: string
  updated_at: string
}

export interface RawMaterialCreatePayload {
  material_name: string
  material_code: string
  category: string
  description?: string | null
  unit: string
  current_quantity: number
  reorder_level: number
  unit_cost: number
}

export interface StockAdjustmentPayload {
  quantity: number
  reference?: string | null
  notes?: string | null
}

export interface Supplier {
  id: number
  manufacturer_id: number
  supplier_name: string
  contact_person: string | null
  email: string | null
  phone_number: string | null
  address: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface SupplierCreatePayload {
  supplier_name: string
  contact_person?: string | null
  email?: string | null
  phone_number?: string | null
  address?: string | null
}

export interface PurchaseItemInput {
  raw_material_id: number
  quantity: number
  unit_cost: number
}

export interface MaterialPurchaseCreatePayload {
  supplier_id: number
  purchase_reference: string
  purchase_date: string
  notes?: string | null
  items: PurchaseItemInput[]
}

export interface MaterialPurchaseItem {
  id: number
  raw_material_id: number
  raw_material_name: string | null
  raw_material_code: string | null
  unit: string | null
  quantity: string | number
  unit_cost: string | number
  subtotal: string | number
}

export interface MaterialPurchase {
  id: number
  manufacturer_id: number
  supplier_id: number
  supplier_name: string | null
  purchase_reference: string
  purchase_date: string
  total_amount: string | number
  notes: string | null
  created_at: string
  items: MaterialPurchaseItem[]
}

export interface StockTransaction {
  id: number
  manufacturer_id: number
  raw_material_id: number
  raw_material_name: string | null
  raw_material_code: string | null
  transaction_type: 'PURCHASE' | 'ADJUSTMENT'
  quantity: string | number
  reference: string | null
  notes: string | null
  created_at: string
}
