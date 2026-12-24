import {it,expect,vi,afterEach} from 'vitest'
const mocks=vi.hoisted(()=>({auth:vi.fn(),admin:vi.fn(),sign:vi.fn()}))
vi.mock('../server/firebaseAdmin.js',()=>({authenticate:mocks.auth,isAdmin:mocks.admin}))
vi.mock('@aws-sdk/s3-request-presigner',()=>({getSignedUrl:mocks.sign}))
import handler from '../api/presigned-url'
function res() { const r={code:0,body:{} as unknown,setHeader:vi.fn(),status(n:number){this.code=n;return this},json(x:unknown){this.body=x;return this}};return r }
type Req=Parameters<typeof handler>[0]; type Res=Parameters<typeof handler>[1]
afterEach(()=>{vi.clearAllMocks();vi.unstubAllEnvs()})
it('requires authentication and admin before generating a URL',async()=>{
 mocks.auth.mockResolvedValueOnce(null).mockResolvedValueOnce({uid:'customer'})
 mocks.admin.mockResolvedValue(false)
 const request={method:'POST',headers:{},body:{fileType:'image/png',size:50}} as Req
 const a=res(),b=res()
 await handler(request,a as unknown as Res);await handler(request,b as unknown as Res)
 expect(a.code).toBe(401);expect(b.code).toBe(403);expect(mocks.sign).not.toHaveBeenCalled()
})
it('validates content type and generates a short-lived product URL only for admin',async()=>{
 vi.stubEnv('AWS_S3_BUCKET_NAME','test-bucket');vi.stubEnv('AWS_REGION','us-east-1')
 mocks.auth.mockResolvedValue({uid:'admin'});mocks.admin.mockResolvedValue(true);mocks.sign.mockResolvedValue('https://example.test/signed')
 const bad=res(),good=res()
 const request=(body:unknown)=>({method:'POST',headers:{authorization:'Bearer fake'},body}) as Req
 await handler(request({fileType:'text/html',size:50}),bad as unknown as Res)
 await handler(request({fileType:'image/png',size:50}),good as unknown as Res)
 expect(bad.code).toBe(400);expect(good.code).toBe(200)
 expect(mocks.sign).toHaveBeenCalledOnce()
 expect(mocks.sign.mock.calls[0][2].expiresIn).toBe(300)
 expect(mocks.sign.mock.calls[0][1].input.ContentLength).toBe(50)
 expect(good.body).toMatchObject({uploadUrl:'https://example.test/signed',publicUrl:expect.stringMatching(/products\/.*\.png$/)})
})
