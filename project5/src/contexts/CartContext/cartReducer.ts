import type { CartAction, CartState } from '../../types'

export const initialCartState: CartState = {
  items: [],
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'HYDRATE_CART': return {items:action.payload}
    case 'ADD_ITEM': {
      if (!Number.isSafeInteger(action.payload.quantity)||action.payload.quantity<1||action.payload.quantity>99) return state
      const existingItem = state.items.find((item) => item.id === action.payload.id)

      if (existingItem) {
        return {
          items: state.items.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: Math.min(99,item.quantity + action.payload.quantity) }
              : item,
          ),
        }
      }

      if(state.items.length>=50)return state
      return {
        items: [...state.items, action.payload],
      }
    }

    case 'REMOVE_ITEM': {
      return {
        items: state.items.filter((item) => item.id !== action.payload.id),
      }
    }

    case 'UPDATE_QUANTITY': {
      if (!Number.isSafeInteger(action.payload.quantity)||action.payload.quantity>99) return state
      if (action.payload.quantity <= 0) {
        return {
          items: state.items.filter((item) => item.id !== action.payload.id),
        }
      }

      return {
        items: state.items.map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item,
        ),
      }
    }

    case 'CLEAR_CART': {
      return { items: [] }
    }

    default:
      return state
  }
}
