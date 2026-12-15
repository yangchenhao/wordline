import {getChatGPTUser} from '../../chatgpt-auth'
import {getDb} from '../../../db'
import {progress} from '../../../db/schema'
import {eq,and} from 'drizzle-orm'
export const dynamic='force-dynamic'
const out=(d:unknown,status=200)=>Response.json(d,{status,headers:{'Cache-Control':'no-store'}})
export async function GET(){
 const u=await getChatGPTUser()
 if(!u)return out(null,401)
 const r=await getDb().select().from(progress).where(eq(progress.user,u.userId)).get()
 return out({rev:r?.rev||0,data:r?JSON.parse(r.data):null})
}
export async function POST(req:Request){
 const u=await getChatGPTUser()
 if(!u)return out(null,401)
 if(req.headers.get('x-wordline')!=='1'||req.headers.get('sec-fetch-site')==='cross-site')return out(null,403)
 const {data,rev}=await req.json() as any
 if(!data?.words||!Array.isArray(data.log)||!Number.isSafeInteger(rev))return out(null,400)
 const payload=JSON.stringify(data)
 if(new TextEncoder().encode(payload).length>1850000)return out(null,413)
 const db=getDb(),user=u.userId
 const change={data:payload,rev:rev+1}
 const result=rev===0?await db.insert(progress).values({user,...change}).onConflictDoNothing().run():await db.update(progress).set(change).where(and(eq(progress.user,user),eq(progress.rev,rev))).run()
 return result.meta.changes?out({rev:rev+1}):out(null,409)
}
