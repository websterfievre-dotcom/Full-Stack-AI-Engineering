import { createContext,useEffect,useReducer,useState,useRef,type Dispatch,type ReactNode } from 'react'
import { useAuth } from '../AuthContext'
import type {CartAction,CartState} from '../../types'
import {loadCart,saveCart} from '../../services/cart/cart.service'
import {cartReducer,initialCartState} from './cartReducer'
interface CartContextValue {state:CartState;dispatch:Dispatch<CartAction>;loading:boolean;syncError:string|null}
export const CartContext=createContext<CartContextValue|undefined>(undefined)
export function CartProvider({children}:{children:ReactNode}){
 const {user}=useAuth()
 return <ScopedCartProvider key={user?.uid??'guest'} uid={user?.uid}>{children}</ScopedCartProvider>
}
function ScopedCartProvider({uid,children}:{uid?:string;children:ReactNode}){
 const [state,rawDispatch]=useReducer(cartReducer,initialCartState)
 const [loading,setLoading]=useState(Boolean(uid))
 const [syncError,setSyncError]=useState<string|null>(null)
 const hydrated=useRef(!uid), dirty=useRef(false)
 useEffect(()=>{
   if(!uid)return
   let active=true
   loadCart(uid).then(items=>{
     if(!active)return
     rawDispatch({type:'HYDRATE_CART',payload:items})
     hydrated.current=true;setLoading(false)
   }).catch(()=>{if(active){setSyncError('Could not load saved cart. Changes will not be saved until you reload.');setLoading(false)}})
   return ()=>{active=false}
 },[uid])
 useEffect(()=>{
   if(!uid||!hydrated.current||!dirty.current)return
   let active=true
   saveCart(uid,state.items).then(()=>{if(active)setSyncError(null)}).catch(()=>{if(active)setSyncError('Could not save cart. Please try again.')})
   return ()=>{active=false}
 },[uid,state])
 const dispatch:Dispatch<CartAction>=action=>{if(loading)return;dirty.current=true;rawDispatch(action)}
 return <CartContext.Provider value={{state,dispatch,loading,syncError}}>{children}</CartContext.Provider>
}
