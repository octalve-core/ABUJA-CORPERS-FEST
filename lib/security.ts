import 'server-only';
import {createHash,createHmac,timingSafeEqual,randomBytes} from 'node:crypto';
import {cookies} from 'next/headers';
import {db} from './db';
export const sessionName='acf_admin';
function secret(){const v=process.env.SESSION_SECRET;if(!v||v.length<32)throw new Error('SESSION_SECRET must be at least 32 characters');return v}
function mac(s:string){return createHmac('sha256',secret()).update(s).digest('hex')}
export function equal(a:string,b:string){return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest())}
export function newSession(){const value=`${Date.now()+8*3600_000}.${randomBytes(24).toString('hex')}`;return `${value}.${mac(value)}`}
export async function isAdmin(){try{const s=(await cookies()).get(sessionName)?.value;if(!s)return false;const [expiry,nonce,sig,...rest]=s.split('.');return !rest.length&&!!nonce&&!!sig&&Number(expiry)>Date.now()&&Number(expiry)<=Date.now()+8*3600_000&&equal(sig,mac(`${expiry}.${nonce}`))}catch{return false}}
export function sameOrigin(req:Request){const origin=process.env.APP_ORIGIN;if(!origin)return false;return req.headers.get('origin')===origin.replace(/\/$/,'')}
export async function rateLimit(req:Request,scope:string,limit:number,minutes:number){const ip=(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim();const key=mac(scope+':'+ip);const sql=db();const rows=await sql`INSERT INTO request_limits(key,window_start,hits) VALUES(${key},now(),1) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN request_limits.window_start < now()-(${minutes}::integer * interval '1 minute') THEN 1 ELSE request_limits.hits+1 END, window_start=CASE WHEN request_limits.window_start < now()-(${minutes}::integer * interval '1 minute') THEN now() ELSE request_limits.window_start END RETURNING hits`;return Number(rows[0].hits)<=limit}
export const cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict' as const,path:'/',maxAge:8*3600};
