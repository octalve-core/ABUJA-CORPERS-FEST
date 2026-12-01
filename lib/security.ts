import 'server-only';
import {createHash,createHmac,timingSafeEqual,randomBytes} from 'node:crypto';
import {isIP} from 'node:net';
import {cookies} from 'next/headers';
import {db} from './db';
import {appOrigin} from './runtime-config';
export const sessionName=process.env.NODE_ENV==='production'?'__Host-acf_admin':'acf_admin';
function secret(){const v=process.env.SESSION_SECRET;if(!v||v.length<32)throw new Error('SESSION_SECRET missing or too short');return v}
function mac(s:string){return createHmac('sha256',secret()).update(s).digest('hex')}
export function equal(a:string,b:string){return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest())}
export function adminPassword(){const p=process.env.ADMIN_PASSWORD;if(!p||p.length<16||p.length>256)throw new Error('ADMIN_PASSWORD must be 16–256 characters');return p}
function sessionHash(token:string){return mac('session:'+createHash('sha256').update(adminPassword()).digest('hex')+':'+token)}
async function currentToken(){const t=(await cookies()).get(sessionName)?.value;return t&&/^[a-f0-9]{64}$/.test(t)?t:null}
export async function newSession(){
 const token=randomBytes(32).toString('hex'),sql=db();
 await sql.transaction([sql`DELETE FROM admin_sessions WHERE expires_at<=now()`,sql`INSERT INTO admin_sessions(token_hash,expires_at) VALUES(${sessionHash(token)},now()+interval '8 hours')`,sql`INSERT INTO admin_audit(action) VALUES('login')`]);
 return token;
}
export async function isAdmin(){const t=await currentToken();if(!t)return false;const sql=db();const rows=await sql`SELECT 1 FROM admin_sessions WHERE token_hash=${sessionHash(t)} AND expires_at>now()`;return rows.length===1}
export async function revokeSession(){const t=await currentToken();if(!t)return;const sql=db();await sql`WITH removed AS (DELETE FROM admin_sessions WHERE token_hash=${sessionHash(t)} RETURNING 1) INSERT INTO admin_audit(action) SELECT 'logout' FROM removed`}
export function sameOrigin(req:Request){const origin=appOrigin();return !!origin&&req.headers.get('origin')===origin}
export function clientIp(req:Request){const raw=process.env.VERCEL==='1'?(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-forwarded-for')||''):'local';const ip=raw.split(',')[0].trim();return isIP(ip)?ip:'unknown'}
export async function rateLimit(req:Request,scope:string,limit:number,minutes:number){
 const key=mac('rate:'+scope+':'+clientIp(req));const sql=db();
 const rows=await sql`INSERT INTO request_limits(key,window_start,hits) VALUES(${key},now(),1) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN request_limits.window_start <= now()-(${minutes}::integer * interval '1 minute') THEN 1 ELSE LEAST(request_limits.hits+1,1000000) END,window_start=CASE WHEN request_limits.window_start <= now()-(${minutes}::integer * interval '1 minute') THEN now() ELSE request_limits.window_start END RETURNING hits`;
 // Opportunistically clean only stale rate counters, not attendee information.
 if(Number(rows[0].hits)===1&&Math.random()<0.02){try{await sql`DELETE FROM request_limits WHERE window_start<now()-interval '1 day'`}catch{/* non-critical housekeeping */}}
 return Number(rows[0].hits)<=limit;
}
export const cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict' as const,path:'/',maxAge:8*3600};
