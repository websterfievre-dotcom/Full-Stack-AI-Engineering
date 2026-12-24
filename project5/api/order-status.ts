import type { VercelRequest,VercelResponse } from '@vercel/node'
import { getFirestore } from 'firebase-admin/firestore'
import { authenticate,adminApp,isAdmin } from '../server/firebaseAdmin.js'
import { CheckoutError,changeStatus } from '../server/checkout.js'
import type { OrderStatus } from '../src/types/order.types.js'
export default async function handler(req:VercelRequest,res:VercelResponse){
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'})
  const account=await authenticate(req.headers.authorization)
  if(!account)return res.status(401).json({error:'Sign in first'})
  try{
    if(!await isAdmin(account.uid))return res.status(403).json({error:'Admin required'})
    const {id,status}=req.body??{}
    if(typeof id!=='string'||! /^[\w-]{1,128}$/.test(id)||!['pending','processing','completed','cancelled'].includes(status))return res.status(400).json({error:'Invalid order or status'})
    await changeStatus(getFirestore(adminApp()),id,status as OrderStatus)
    return res.status(200).json({success:true})
  }catch(error){return error instanceof CheckoutError?res.status(error.status).json({error:error.message}):res.status(500).json({error:'Unable to update order'})}
}
