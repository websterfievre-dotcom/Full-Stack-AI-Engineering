import { randomUUID } from 'node:crypto'
const extensions:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}
export function parseUpload(body:unknown){
 const x=body as {fileType?:unknown;size?:unknown}|null
 if(!x||typeof x.fileType!=='string'||!Object.hasOwn(extensions,x.fileType)||typeof x.size!=='number'||!Number.isSafeInteger(x.size)||x.size<1||x.size>5*1024*1024)return null
 return {key:`products/${randomUUID()}.${extensions[x.fileType]}`,type:x.fileType,size:x.size}
}
