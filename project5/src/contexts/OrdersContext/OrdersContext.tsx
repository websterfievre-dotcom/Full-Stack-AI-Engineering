import { createContext, useCallback, useEffect, useState, useRef, type ReactNode } from 'react'
import { useAuth } from '../AuthContext'
import { getAllOrders, getUserOrders, updateOrderStatus } from '../../services/orders/orders.service'
import type { Order, OrderStatus } from '../../types'

interface OrdersContextValue {
  orders: Order[]
  loading: boolean
  error: string | null
  reloadOrders: () => Promise<void>
  changeOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>
}

export const OrdersContext = createContext<OrdersContextValue | undefined>(undefined)

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user, loadingUser, loadingRole } = useAuth()
  const seq=useRef(0)
  const [ownerKey,setOwnerKey]=useState("")
  const key=user ? user.uid+":"+user.role : ""
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reloadOrders = useCallback(async () => {
    const current=++seq.current
    if (loadingUser || loadingRole) return

    if (!user) {
      setOrders([])
      setOwnerKey("")
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const data = user.role === 'admin'
        ? await getAllOrders()
        : await getUserOrders(user.uid)
      if(current===seq.current){setOrders(data);setOwnerKey(key)}
    } catch {
      if(current===seq.current)setError('Unable to load orders.')
    } finally {
      if(current===seq.current)setLoading(false)
    }
  }, [user, loadingUser, loadingRole,key])

  useEffect(() => {
    void reloadOrders()
  }, [reloadOrders])

  const changeOrderStatus = useCallback(async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status)
    await reloadOrders()
  }, [reloadOrders])

  return (
    <OrdersContext.Provider value={{ orders:ownerKey===key?orders:[], loading:loading||Boolean(key&&ownerKey!==key&&!error), error, reloadOrders, changeOrderStatus }}>
      {children}
    </OrdersContext.Provider>
  )
}
