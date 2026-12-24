import {it,expect} from 'vitest'
import {parseOrder,makeLine,canTransition} from '../server/checkout'
import {parseUpload} from '../server/imageUpload'
const requestId='00000000-0000-4000-8000-000000000000'
const item={id:'p1',quantity:2,expectedPriceCents:1234}
const product={stock:5,name:'Item',price:12.34,imageUrl:'https://example.com/p.png'}
it('rejects missing, duplicate, negative or fractional inventory requests',()=>{
 for(const items of [[],[item,item],[{...item,quantity:-1}],[{...item,quantity:1.5}]])expect(()=>parseOrder({requestId,items})).toThrow()
 expect(parseOrder({requestId,items:[item]}).items).toEqual([item])
})
it('uses the actual catalog price and rejects tampered price or stale stock',()=>{
 expect(makeLine(item,product)).toMatchObject({price:12.34,quantity:2})
 expect(()=>makeLine({...item,expectedPriceCents:1},product)).toThrow('price changed')
 expect(()=>makeLine(item,{...product,stock:1})).toThrow('Insufficient stock')
 expect(()=>makeLine(item,undefined)).toThrow()
})
it('makes completed and cancelled terminal states',()=>{
 expect(canTransition('pending','processing')).toBe(true)
 expect(canTransition('processing','cancelled')).toBe(true)
 expect(canTransition('completed','pending')).toBe(false)
 expect(canTransition('cancelled','cancelled')).toBe(false)
})
it('limits uploads to images inside the product prefix with a new random key',()=>{
 expect(parseUpload({fileType:'text/html',size:100})).toBeNull()
 expect(parseUpload({fileType:'image/svg+xml',size:100})).toBeNull()
 expect(parseUpload({fileType:'image/png',size:6*1024*1024})).toBeNull()
 expect(parseUpload({fileType:'image/png',size:100,fileName:'../../../x'})?.key).toMatch(/^products\/[0-9a-f-]+\.png$/)
})
