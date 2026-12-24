import {authenticatedPost} from '../api/request'
export async function uploadProductImage(file: File): Promise<string> {
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size<1||file.size>5*1024*1024)throw new Error('Use JPG, PNG or WebP up to 5 MB.')
 const {uploadUrl,publicUrl}=await authenticatedPost<{uploadUrl:string;publicUrl:string}>('/api/presigned-url',{fileType:file.type,size:file.size})
 const response=await fetch(uploadUrl,{method:'PUT',headers:{'Content-Type':file.type},body:file})
 if(!response.ok)throw new Error('Unable to upload image.')
 return publicUrl
}
