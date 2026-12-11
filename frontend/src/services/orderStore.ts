export type OrderStatus =
  | 'PLACED'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'

export type PaymentMethod = 'UPI' | 'COD' | 'CARD'

export interface OrderItem {
  productId: string
  name: string
  cluster: string
  price: number
  quantity: number
  image: string
}

export interface CustomerOrder {
  id: string
  customerName: string
  customerCity: string
  paymentMethod: PaymentMethod
  status: OrderStatus
  items: OrderItem[]
  totalAmount: number
  savings: number
  createdAt: string
}

const STORAGE_KEY = 'kottravai_orders_v1'

const SEED_ORDERS: CustomerOrder[] = [
  {
    id: 'KOT-2026-1041',
    customerName: 'Priya Dharshini',
    customerCity: 'Chennai, TN',
    paymentMethod: 'UPI',
    status: 'SHIPPED',
    items: [
      {
        productId: 'k-01',
        name: 'Kottravai Handmade Coconut Shell Nativity Set',
        cluster: 'Mathalampaarai Hub, Tenkasi',
        price: 600,
        quantity: 1,
        image:
          'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/rriij943th8-1772637703492.png',
      },
    ],
    totalAmount: 600,
    savings: 600,
    createdAt: '2026-12-11T09:15:00Z',
  },
  {
    id: 'KOT-2026-1042',
    customerName: 'Karthik Raja',
    customerCity: 'Madurai, TN',
    paymentMethod: 'COD',
    status: 'PLACED',
    items: [
      {
        productId: 'k-05',
        name: 'Kottravai Handmade Coconut Shell Wine Cups (Pack of 2)',
        cluster: 'Mathalampaarai Hub, Tenkasi',
        price: 375,
        quantity: 2,
        image:
          'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/1l0xcb5i60n-1772640644719.png',
      },
    ],
    totalAmount: 750,
    savings: 750,
    createdAt: '2026-12-11T11:30:00Z',
  },
  {
    id: 'KOT-2026-1043',
    customerName: 'Ananya Krishnan',
    customerCity: 'Bengaluru, KA',
    paymentMethod: 'CARD',
    status: 'DELIVERED',
    items: [
      {
        productId: 'k-08',
        name: 'Blue Terracotta Pendant Necklace Set',
        cluster: 'Madurai Women Artisans',
        price: 572,
        quantity: 1,
        image:
          'https://itqdnbwbbhyaapquxlqs.supabase.co/storage/v1/object/public/products/products/22jn2bddb92-1778154030619-output_2_1x1_800kb.webp',
      },
    ],
    totalAmount: 572,
    savings: 0,
    createdAt: '2026-12-10T16:45:00Z',
  },
]

export function getOrders(): CustomerOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ORDERS))
      return SEED_ORDERS
    }
    return JSON.parse(raw) as CustomerOrder[]
  } catch {
    return SEED_ORDERS
  }
}

export function createOrder(input: {
  customerName: string
  customerCity: string
  paymentMethod: PaymentMethod
  items: OrderItem[]
  totalAmount: number
  savings: number
}): CustomerOrder {
  const orders = getOrders()
  const newOrder: CustomerOrder = {
    id: `KOT-2026-${Math.floor(1044 + Math.random() * 8900)}`,
    customerName: input.customerName || 'Guest Customer',
    customerCity: input.customerCity || 'Tamil Nadu, IN',
    paymentMethod: input.paymentMethod,
    status: 'PLACED',
    items: input.items,
    totalAmount: input.totalAmount,
    savings: input.savings,
    createdAt: new Date().toISOString(),
  }
  const updated = [newOrder, ...orders]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return newOrder
}

export function updateOrderStatus(orderId: string, status: OrderStatus): CustomerOrder[] {
  const orders = getOrders().map((o) => (o.id === orderId ? { ...o, status } : o))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  return orders
}

export const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  PLACED: 'PACKED',
  PACKED: 'SHIPPED',
  SHIPPED: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
  DELIVERED: null,
  CANCELLED: null,
}
