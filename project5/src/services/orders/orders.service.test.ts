import { beforeEach,describe,expect,it,vi } from 'vitest'
const mocks=vi.hoisted(()=>({post:vi.fn(),getDocs:vi.fn(),where:vi.fn(),orderBy:vi.fn()}))
vi.mock('firebase/firestore',()=>({collection:()=>({}),query:(...args:unknown[])=>args,getDocs:mocks.getDocs,where:mocks.where,orderBy:mocks.orderBy}))
vi.mock('../firebase/config',()=>({db:{}}))
vi.mock('../api/request',()=>({authenticatedPost:mocks.post}))
import {createOrder,getAllOrders,getUserOrders,updateOrderStatus} from './orders.service'
const item={id:'p1',name:'Product',price:12.34,imageUrl:'https://example.com/p.jpg',quantity:2}
describe('orders.service',()=>{
 beforeEach(()=>vi.clearAllMocks())
 it('filters orders by user',async()=>{mocks.getDocs.mockResolvedValue({docs:[]});await getUserOrders('u1');expect(mocks.where).toHaveBeenCalledWith('userId','==','u1')})
 it('loads all orders',async()=>{mocks.getDocs.mockResolvedValue({docs:[]});expect(await getAllOrders()).toEqual([])})
 it('uses admin server endpoint to update status',async()=>{await updateOrderStatus('o1','processing');expect(mocks.post).toHaveBeenCalledWith('/api/order-status',{id:'o1',status:'processing'})})
 it('sends IDs, quantities and reviewed price, not client order or user ID',async()=>{
   mocks.post.mockResolvedValue({id:'o1'})
   const requestId='00000000-0000-4000-8000-000000000000'
   await createOrder('ignored',[item],requestId)
   expect(mocks.post).toHaveBeenCalledWith('/api/checkout',{requestId,items:[{id:'p1',quantity:2,expectedPriceCents:1234}]})
 })
})
