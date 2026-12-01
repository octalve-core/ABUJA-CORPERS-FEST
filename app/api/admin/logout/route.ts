import {NextResponse} from 'next/server';import {sessionName,sameOrigin,cookieOptions} from '@/lib/security';
export async function POST(req:Request){if(!sameOrigin(req))return NextResponse.json({error:'Invalid request.'},{status:403});const r=NextResponse.redirect(new URL('/admin/login',req.url),303);r.cookies.set(sessionName,'',{...cookieOptions,maxAge:0});return r}
