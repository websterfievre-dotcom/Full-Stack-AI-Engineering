import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
export function adminApp() {
  return getApps()[0] ?? initializeApp({credential:cert({
    projectId:process.env.FIREBASE_PROJECT_ID,
    clientEmail:process.env.FIREBASE_CLIENT_EMAIL,
    privateKey:process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,'\n'),
  })})
}
export async function authenticate(header: string | undefined) {
  const match=header?.match(/^Bearer (\S+)$/i)
  if(!match) return null
  try{return await getAuth(adminApp()).verifyIdToken(match[1],true)}catch{return null}
}
export async function isAdmin(uid: string) {
  return (await getFirestore(adminApp()).collection('users').doc(uid).get()).data()?.role==='admin'
}
