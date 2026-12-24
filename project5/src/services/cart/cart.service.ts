import {doc,getDoc,setDoc} from 'firebase/firestore'
import {db} from '../firebase/config'
import type {CartItem} from '../../types'
export function safeCartItems(value:unknown):CartItem[]{
 if(!Array.isArray(value))return []
 const seen=new Set<string>()
 return value.filter((x):x is CartItem=>{
   const ok=x&&typeof x.id==='string'&&!seen.has(x.id)&&typeof x.name==='string'&&typeof x.imageUrl==='string'&&
      Number.isFinite(x.price)&&x.price>=0&&Number.isSafeInteger(x.quantity)&&x.quantity>=1&&x.quantity<=99
   if(ok)seen.add(x.id)
   return ok
 }).slice(0,50)
}
export async function loadCart(uid:string){const snap=await getDoc(doc(db,'users',uid,'cart','current'));return safeCartItems(snap.data()?.items)}
export async function saveCart(uid:string,items:CartItem[]){await setDoc(doc(db,'users',uid,'cart','current'),{items:safeCartItems(items)})}
