import {NextResponse} from 'next/server';
import {db} from '@/lib/db';
import {rateLimit,sameOrigin} from '@/lib/security';
import {registrationSchema} from '@/lib/validation';
import {registrationOpen} from '@/lib/runtime-config';
import {BodyError,error,noStore,readSmallBody} from '@/lib/http';
export const runtime='nodejs';
export async function POST(req:Request){
 if(!sameOrigin(req))return error('Open the official festival website to register.',403);
 if(!registrationOpen())return error('Registration is currently closed. Please check the event website.',503);
 if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return error('Invalid request.',415);
 try{
  const raw=await readSmallBody(req);let body:unknown;try{body=JSON.parse(raw)}catch{return error('Invalid request.',400)}
  const result=registrationSchema.safeParse(body);if(!result.success)return error('Please check your name, email, Nigerian phone number, zone, vibe and consent.',400);
  if(!await rateLimit(req,'register',30,10))return error('Too many attempts. Please try again later.',429,600);
  const {request_id,full_name,email,phone,zone,vibe}=result.data;const sql=db();
  const rows=await sql`INSERT INTO registrations(request_id,full_name,email,phone,zone,vibe) VALUES(${request_id}::uuid,${full_name},${email},${phone},${zone},${vibe}) ON CONFLICT DO NOTHING RETURNING reference`;
  if(rows.length)return NextResponse.json({reference:rows[0].reference},{status:201,headers:noStore});
  const retry=await sql`SELECT reference FROM registrations WHERE request_id=${request_id}::uuid AND full_name=${full_name} AND lower(email)=${email} AND phone=${phone} AND zone=${zone} AND vibe=${vibe}`;
  if(retry.length)return NextResponse.json({reference:retry[0].reference},{status:200,headers:noStore});
  return error('A registration with these details already exists or the request has changed. Please do not register twice. Contact the organisers if you need assistance.',409);
 }catch(e){if(e instanceof BodyError)return error(e.message,e.status);console.error('Festival registration unavailable');return error('Registration is temporarily unavailable. Please retry.',503)}
}
