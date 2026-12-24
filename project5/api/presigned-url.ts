import { PutObjectCommand,S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { VercelRequest,VercelResponse } from '@vercel/node'
import {authenticate,isAdmin} from '../server/firebaseAdmin.js'
import {parseUpload} from '../server/imageUpload.js'
export default async function handler(req:VercelRequest,res:VercelResponse){
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'})
  const account=await authenticate(req.headers.authorization)
  if(!account)return res.status(401).json({error:'Sign in first'})
  try{
    if(!await isAdmin(account.uid))return res.status(403).json({error:'Admin required'})
    const image=parseUpload(req.body)
    if(!image)return res.status(400).json({error:'Use JPG, PNG or WebP up to 5 MB'})
    const bucket=process.env.AWS_S3_BUCKET_NAME, region=process.env.AWS_REGION
    if(!bucket||!region)return res.status(503).json({error:'Storage is not configured'})
    const s3=new S3Client({region,requestChecksumCalculation:'WHEN_REQUIRED'})
    const command=new PutObjectCommand({Bucket:bucket,Key:image.key,ContentType:image.type,ContentLength:image.size})
    const uploadUrl=await getSignedUrl(s3,command,{expiresIn:300,signableHeaders:new Set(['content-type','content-length'])})
    const origin=process.env.PRODUCT_IMAGE_BASE_URL?.replace(/\/$/,'')||`https://${bucket}.s3.${region}.amazonaws.com`
    return res.status(200).json({uploadUrl,publicUrl:`${origin}/${image.key}`})
  }catch{return res.status(500).json({error:'Unable to create upload URL'})}
}
