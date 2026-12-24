import { auth } from '../firebase/config'
export async function authenticatedPost<T>(path:string,body:unknown):Promise<T>{
 const user=auth.currentUser
 if(!user)throw new Error('Sign in first')
 const token=await user.getIdToken()
 const response=await fetch(path,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=await response.json().catch(()=>({}))
 if(!response.ok)throw new Error(typeof data.error==='string'?data.error:'Request failed')
 return data as T
}
