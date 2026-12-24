import type { Firestore } from 'firebase-admin/firestore'
import type { Order, OrderItem, OrderStatus } from '../src/types/order.types.js'
export interface RequestedItem { id:string; quantity:number; expectedPriceCents:number }
export class CheckoutError extends Error {
  status:number
  constructor(message:string,status=400){super(message);this.status=status}
}
export function parseOrder(body: unknown): {requestId:string;items:RequestedItem[]} {
  const x=body as {requestId?:unknown; items?:unknown}|null
  if(!x || typeof x.requestId!=='string' || !/^[a-f0-9-]{36}$/i.test(x.requestId) ||
    !Array.isArray(x.items)||x.items.length<1||x.items.length>50) throw new CheckoutError('Invalid order')
  const seen=new Set<string>()
  const items=x.items.map((item:unknown)=>{
    const p=item as Partial<RequestedItem>|null
    if(!p||typeof p.id!=='string'||! /^[\w-]{1,128}$/.test(p.id)||seen.has(p.id)||
      typeof p.quantity!=='number'||!Number.isSafeInteger(p.quantity)||p.quantity<1||p.quantity>99||
      typeof p.expectedPriceCents!=='number'||!Number.isSafeInteger(p.expectedPriceCents)||p.expectedPriceCents<0) throw new CheckoutError('Invalid product, quantity or price')
    seen.add(p.id)
    return {id:p.id,quantity:p.quantity,expectedPriceCents:p.expectedPriceCents}
  })
  return {requestId:x.requestId,items}
}
export function makeLine(item:RequestedItem, data:FirebaseFirestore.DocumentData|undefined):OrderItem {
  if(!data || typeof data.name!=='string'||typeof data.imageUrl!=='string')throw new CheckoutError('Product is no longer available.',409)
  if(!Number.isSafeInteger(data.stock)||data.stock<item.quantity)throw new CheckoutError(`Insufficient stock for "${data.name}". Available: ${data.stock ?? 0}.`,409)
  if(typeof data.price!=='number'||!Number.isFinite(data.price)||data.price<0||data.price>1000000)throw new CheckoutError('Invalid catalog price',409)
  const cents=Math.round(data.price*100)
  if(cents!==item.expectedPriceCents)throw new CheckoutError('A product price changed. Please refresh the catalog and review your cart.',409)
  return {id:item.id,quantity:item.quantity,name:data.name,imageUrl:data.imageUrl,price:cents/100}
}
export async function commitOrder(db:Firestore,uid:string,input:ReturnType<typeof parseOrder>):Promise<Order> {
  const ref=db.collection('orders').doc(input.requestId)
  const refs=input.items.map(i=>db.collection('products').doc(i.id))
  return db.runTransaction(async tx=>{
    const existing=await tx.get(ref)
    if(existing.exists){
      const saved=existing.data() as Order
      const identical=saved.userId===uid&&saved.items.length===input.items.length&&input.items.every(i=>saved.items.some(s=>s.id===i.id&&s.quantity===i.quantity))
      if(!identical)throw new CheckoutError('Order identifier already in use',409)
      return saved
    }
    const docs=await tx.getAll(...refs)
    const items=input.items.map((i,index)=>makeLine(i,docs[index].data()))
    const now=new Date().toISOString()
    const total=items.reduce((sum,i)=>sum+Math.round(i.price*100)*i.quantity,0)/100
    const order:Order={id:ref.id,userId:uid,items,total,status:'pending',createdAt:now,updatedAt:now}
    refs.forEach((p,index)=>tx.update(p,{stock:docs[index].data()!.stock-items[index].quantity,updatedAt:now}))
    tx.create(ref,order)
    return order
  })
}
const transitions:Record<OrderStatus,OrderStatus[]>={pending:['processing','cancelled'],processing:['completed','cancelled'],completed:[],cancelled:[]}
export function canTransition(from:OrderStatus,to:OrderStatus) { return transitions[from]?.includes(to)??false }
export async function changeStatus(db:Firestore,id:string,status:OrderStatus) {
  const ref=db.collection('orders').doc(id)
  await db.runTransaction(async tx=>{
    const snapshot=await tx.get(ref)
    if(!snapshot.exists)throw new CheckoutError('Order not found',404)
    const order=snapshot.data() as Order
    if(order.status===status)return
    if(!canTransition(order.status,status))throw new CheckoutError('Invalid order status transition',409)
    const now=new Date().toISOString()
    if(status==='cancelled'){
      const refs=order.items.map(i=>db.collection('products').doc(i.id))
      const docs=await tx.getAll(...refs)
      refs.forEach((p,index)=>{const data=docs[index].data();if(data&&Number.isSafeInteger(data.stock))tx.update(p,{stock:data.stock+order.items[index].quantity,updatedAt:now})})
    }
    tx.update(ref,{status,updatedAt:now})
  })
}
