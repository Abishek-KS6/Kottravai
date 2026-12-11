import type {
  MaterialPurchase,
  MaterialPurchaseCreatePayload,
  RawMaterial,
  RawMaterialCreatePayload,
  StockAdjustmentPayload,
  StockTransaction,
  Supplier,
  SupplierCreatePayload,
} from '../types/rawMaterial'
import { apiClient } from './api'

export async function fetchRawMaterials(
  includeInactive = false,
): Promise<RawMaterial[]> {
  const response = await apiClient.get<RawMaterial[]>('/api/raw-materials', {
    params: { include_inactive: includeInactive },
  })
  return response.data
}

export async function createRawMaterial(
  payload: RawMaterialCreatePayload,
): Promise<RawMaterial> {
  const response = await apiClient.post<RawMaterial>('/api/raw-materials', payload)
  return response.data
}

export async function deactivateRawMaterial(
  materialId: number,
): Promise<RawMaterial> {
  const response = await apiClient.delete<RawMaterial>(
    `/api/raw-materials/${materialId}`,
  )
  return response.data
}

export async function adjustRawMaterialStock(
  materialId: number,
  payload: StockAdjustmentPayload,
): Promise<RawMaterial> {
  const response = await apiClient.post<RawMaterial>(
    `/api/raw-materials/${materialId}/adjust-stock`,
    payload,
  )
  return response.data
}

export async function fetchSuppliers(
  includeInactive = false,
): Promise<Supplier[]> {
  const response = await apiClient.get<Supplier[]>('/api/suppliers', {
    params: { include_inactive: includeInactive },
  })
  return response.data
}

export async function createSupplier(
  payload: SupplierCreatePayload,
): Promise<Supplier> {
  const response = await apiClient.post<Supplier>('/api/suppliers', payload)
  return response.data
}

export async function deactivateSupplier(supplierId: number): Promise<Supplier> {
  const response = await apiClient.delete<Supplier>(`/api/suppliers/${supplierId}`)
  return response.data
}

export async function fetchPurchases(): Promise<MaterialPurchase[]> {
  const response = await apiClient.get<MaterialPurchase[]>('/api/purchases')
  return response.data
}

export async function createPurchase(
  payload: MaterialPurchaseCreatePayload,
): Promise<MaterialPurchase> {
  const response = await apiClient.post<MaterialPurchase>('/api/purchases', payload)
  return response.data
}

export async function fetchStockTransactions(): Promise<StockTransaction[]> {
  const response = await apiClient.get<StockTransaction[]>(
    '/api/raw-materials/transactions',
  )
  return response.data
}
