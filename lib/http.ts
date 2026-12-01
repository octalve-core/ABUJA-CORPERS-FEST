import 'server-only';
import {NextResponse} from 'next/server';
export const noStore={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
export function error(message:string,status:number,retryAfter?:number){return NextResponse.json({error:message},{status,headers:{...noStore,...(retryAfter?{'Retry-After':String(retryAfter)}:{})}})}
export class BodyError extends Error{constructor(public status:number,message:string){super(message)}}
export async function readSmallBody(req:Request,max=4096){
 const len=req.headers.get('content-length');if(len!==null&&(!/^\d+$/.test(len)||Number(len)>max))throw new BodyError(413,'Request too large.');
 if(!req.body)throw new BodyError(400,'Missing request body.');
 const reader=req.body.getReader();let size=0;const chunks:Uint8Array[]=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel().catch(()=>{});throw new BodyError(413,'Request too large.')}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{throw new BodyError(400,'Invalid request encoding.')}
}
