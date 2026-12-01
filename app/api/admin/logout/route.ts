import {NextResponse} from 'next/server';
import {sessionName,sameOrigin,cookieOptions,revokeSession} from '@/lib/security';
import {appOrigin} from '@/lib/runtime-config';
import {error,noStore} from '@/lib/http';
export const runtime='nodejs';
export async function POST(req:Request){if(!sameOrigin(req))return error('Invalid request.',403);try{await revokeSession();const r=NextResponse.redirect(new URL('/admin/login',appOrigin()!),{status:303,headers:noStore});r.cookies.set(sessionName,'',{...cookieOptions,maxAge:0});return r}catch{console.error('Festival logout unavailable');return error('Unable to revoke the session. Please retry.',503)}}
