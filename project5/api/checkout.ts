import type { VercelRequest,VercelResponse } from '@vercel/node'
import { getFirestore } from 'firebase-admin/firestore'
import { authenticate,adminApp } from '../server/firebaseAdmin.js'
import { CheckoutError,commitOrder,parseOrder } from '../server/checkout.js'
export default async function handler(req:VercelRequest,res:VercelResponse){
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'})
  const account=await authenticate(req.headers.authorization)
  if(!account)return res.status(401).json({error:'Sign in first'})
  try{
    const order=await commitOrder(getFirestore(adminApp()),account.uid,parseOrder(req.body))
    return res.status(200).json(order)
  }catch(error){
    return error instanceof CheckoutError ? res.status(error.status).json({error:error.message}):res.status(500).json({error:'Unable to complete order'})
  }
}
