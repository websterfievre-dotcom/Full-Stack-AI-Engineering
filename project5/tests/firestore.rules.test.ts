// @vitest-environment node
import {beforeAll,afterAll,it,expect} from 'vitest'
import {initializeTestEnvironment,assertFails,assertSucceeds,type RulesTestEnvironment} from '@firebase/rules-unit-testing'
import {doc,setDoc,getDoc,updateDoc} from 'firebase/firestore'
import {initializeApp,deleteApp,cert} from 'firebase-admin/app'
import {getFirestore} from 'firebase-admin/firestore'
import {readFileSync} from 'node:fs'
import {generateKeyPairSync} from 'node:crypto'
import {commitOrder,changeStatus,parseOrder} from '../server/checkout'
const projectId='demo-ecom5'
let env:RulesTestEnvironment
if(!/^(127\.0\.0\.1|localhost):8080$/.test(process.env.FIRESTORE_EMULATOR_HOST??''))throw Error('Use Firestore emulator on localhost, not production')
// A temporary test-only key, generated locally and never stored.
const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'},publicKeyEncoding:{type:'spki',format:'pem'}})
const app=initializeApp({projectId,credential:cert({projectId,clientEmail:'demo@demo-ecom5.iam.gserviceaccount.com',privateKey})},'checkout-emulator')
const admin=getFirestore(app)
const product={id:'p1',name:'Item',description:'Demo',price:12.34,category:'other',imageUrl:'https://example.com/p.png',stock:5,createdAt:'2026-01-01',updatedAt:'2026-01-01'}
beforeAll(async()=>{
 if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Use Firestore emulator, not production')
 env=await initializeTestEnvironment({projectId,firestore:{host:'127.0.0.1',port:8080,rules:readFileSync('firestore.rules','utf8')}})
 await env.clearFirestore()
 await env.withSecurityRulesDisabled(async context=>{
  const db=context.firestore()
  await setDoc(doc(db,'users','alice'),{uid:'alice',role:'customer'})
  await setDoc(doc(db,'users','bob'),{uid:'bob',role:'customer'})
  await setDoc(doc(db,'users','administrator'),{uid:'administrator',role:'admin'})
  await setDoc(doc(db,'products','p1'),product)
 })
})
afterAll(async()=>{await env?.cleanup();await deleteApp(app)})
it('prevents forged roles, stock edits, fake orders and cross-user carts',async()=>{
 const alice=env.authenticatedContext('alice').firestore(),bob=env.authenticatedContext('bob').firestore(),staff=env.authenticatedContext('administrator').firestore()
 await assertFails(updateDoc(doc(alice,'users','alice'),{role:'admin'}))
 await assertFails(updateDoc(doc(alice,'products','p1'),{stock:100}))
 await assertFails(setDoc(doc(alice,'orders','fake'),{userId:'alice',status:'pending',total:0}))
 await assertSucceeds(updateDoc(doc(staff,'products','p1'),{stock:5,updatedAt:'2026-01-02'}))
 await assertSucceeds(setDoc(doc(alice,'users','alice','cart','current'),{items:[]}))
 await assertFails(getDoc(doc(bob,'users','alice','cart','current')))
})
it('commits authoritative price and stock atomically; retries and cancellation do not double-update',async()=>{
 const info=parseOrder({requestId:'00000000-0000-4000-8000-000000000001',items:[{id:'p1',quantity:2,expectedPriceCents:1234}]})
 const order=await commitOrder(admin,'alice',info)
 expect(order.total).toBe(24.68)
 expect((await admin.doc('products/p1').get()).data()?.stock).toBe(3)
 expect((await commitOrder(admin,'alice',info)).id).toBe(order.id)
 expect((await admin.doc('products/p1').get()).data()?.stock).toBe(3)
 await expect(commitOrder(admin,'bob',info)).rejects.toThrow()
 const alice=env.authenticatedContext('alice').firestore(),bob=env.authenticatedContext('bob').firestore()
 await assertSucceeds(getDoc(doc(alice,'orders',order.id)))
 await assertFails(getDoc(doc(bob,'orders',order.id)))
 await assertFails(updateDoc(doc(alice,'orders',order.id),{status:'completed'}))
 await changeStatus(admin,order.id,'cancelled')
 await changeStatus(admin,order.id,'cancelled')
 expect((await admin.doc('products/p1').get()).data()?.stock).toBe(5)
})
