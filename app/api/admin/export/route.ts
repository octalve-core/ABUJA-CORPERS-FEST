import ExcelJS from 'exceljs';
import {isAdmin} from '@/lib/security';
import {db} from '@/lib/db';
import {filters} from '@/lib/admin-filters';
import {noStore} from '@/lib/http';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(req:Request){
 try{
  if(!await isAdmin())return new Response('Unauthorised',{status:401,headers:noStore});
  const p=new URL(req.url).searchParams;const {q,zone,vibe}=filters({q:p.get('q'),zone:p.get('zone'),vibe:p.get('vibe')});
  const sql=db();
  const rows=await sql`SELECT reference,full_name,email,phone,zone,vibe,consent_at,created_at FROM registrations WHERE (${q}='' OR position(lower(${q}) in lower(full_name||' '||email||' '||phone||' '||reference))>0) AND (${zone}='' OR zone=${zone}) AND (${vibe}='' OR vibe=${vibe}) ORDER BY created_at DESC,id DESC LIMIT 10001`;
  if(rows.length>10000)return new Response('More than 10,000 matches. Narrow the filters before exporting.',{status:413,headers:noStore});
  const wb=new ExcelJS.Workbook();const ws=wb.addWorksheet('Registrations',{views:[{state:'frozen',ySplit:1}]});
  ws.columns=[{header:'Reference',key:'reference',width:42},{header:'Full name',key:'full_name',width:30},{header:'Email',key:'email',width:38},{header:'Phone',key:'phone',width:20},{header:'NYSC office',key:'zone',width:24},{header:'Vibe',key:'vibe',width:26},{header:'Consent time (UTC)',key:'consent_at',width:28},{header:'Registered (UTC)',key:'created_at',width:28}];
  // Explicit strings; do not create formulas from user-supplied cells.
  for(const r of rows)ws.addRow({reference:String(r.reference),full_name:String(r.full_name),email:String(r.email),phone:String(r.phone),zone:String(r.zone),vibe:String(r.vibe),consent_at:new Date(r.consent_at).toISOString(),created_at:new Date(r.created_at).toISOString()});
  ws.getColumn('phone').numFmt='@';ws.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};ws.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF073B19'}};ws.autoFilter='A1:H1';
  const buffer=new Uint8Array(await wb.xlsx.writeBuffer());if(buffer.byteLength>4_000_000)return new Response('Export is too large. Narrow the filters.',{status:413,headers:noStore});
  await sql`INSERT INTO admin_audit(action,record_count) VALUES('export',${rows.length})`;
  return new Response(buffer,{headers:{...noStore,'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':'attachment; filename="abuja-corpers-fest-registrations.xlsx"'}});
 }catch{console.error('Festival Excel export unavailable');return new Response('Export temporarily unavailable.',{status:503,headers:noStore})}
}
