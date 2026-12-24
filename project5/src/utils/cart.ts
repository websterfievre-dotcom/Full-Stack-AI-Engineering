import type { CartItem } from '../types'

export function getCartTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + Math.round(item.price*100) * item.quantity, 0)/100
}

export function getCartQuantity(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0)
}
