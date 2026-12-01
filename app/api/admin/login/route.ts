import {NextResponse} from 'next/server';
import {sameOrigin,rateLimit,equal,newSession,sessionName,cookieOptions,adminPassword,revokeSession} from '@/lib/security';
import {appOrigin} from '@/lib/runtime-config';
import {BodyError,error,noStore,readSmallBody} from '@/lib/http';
export const runtime='nodejs';
function back(code:string){return NextResponse.redirect(new URL('/admin/login?error='+code,appOrigin()!),{status:303,headers:noStore})}
export async function POST(req:Request){
 if(!sameOrigin(req))return error('Invalid request. Use the official festival URL.',403);
 if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/x-www-form-urlencoded')return error('Invalid request.',415);
 try{
  const expected=adminPassword();const raw=await readSmallBody(req,2048);const form=new URLSearchParams(raw);
  if(!await rateLimit(req,'login',5,15))return back('rate');
  const password=form.get('password');if(!password||password.length>256||!equal(password,expected))return back('credentials');
  await revokeSession();const token=await newSession();const response=NextResponse.redirect(new URL('/admin',appOrigin()!),{status:303,headers:noStore});response.cookies.set(sessionName,token,cookieOptions);return response;
 }catch(e){if(e instanceof BodyError)return error(e.message,e.status);console.error('Festival administrator sign-in unavailable');return back('unavailable')}
}
