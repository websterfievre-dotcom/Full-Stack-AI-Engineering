import {
  collection,
  getDocs,
  orderBy,
  query,
  where,
} from 'firebase/firestore'
import type { CartItem, Order, OrderStatus } from '../../types'
import { db } from '../firebase/config'

import { authenticatedPost } from '../api/request'

const ordersCollection = collection(db, 'orders')

export async function getUserOrders(userId: string): Promise<Order[]> {
  const userOrdersQuery = query(
    ordersCollection,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  )

  const snapshot = await getDocs(userOrdersQuery)
  return snapshot.docs.map((document) => document.data() as Order)
}

export async function getAllOrders(): Promise<Order[]> {
  const allOrdersQuery = query(ordersCollection, orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(allOrdersQuery)
  return snapshot.docs.map((document) => document.data() as Order)
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await authenticatedPost('/api/order-status',{id,status})
}
export async function createOrder(_userId: string, items: CartItem[],requestId=crypto.randomUUID()): Promise<Order> {
  return authenticatedPost<Order>('/api/checkout',{requestId,items:items.map(item=>({id:item.id,quantity:item.quantity,expectedPriceCents:Math.round(item.price*100)}))})
}
