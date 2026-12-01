import 'server-only';
export function appOrigin(): string | null {
  try { const raw=process.env.APP_ORIGIN?.trim(); if(!raw)return null; const url=new URL(raw); if(url.username||url.password||url.pathname!=='/'||url.search||url.hash)return null; if(url.protocol!=='https:'&&!(process.env.NODE_ENV!=='production'&&url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)))return null; return url.origin; } catch { return null; }
}
export function privacyConfig(){
  const controller=process.env.PRIVACY_CONTROLLER?.trim()||'';
  const contact=process.env.PRIVACY_CONTACT_EMAIL?.trim()||'';
  const days=Number(process.env.DATA_RETENTION_DAYS);
  return {controller,contact,days,valid:controller.length>=2&&controller.length<=160&&contact.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)&&Number.isInteger(days)&&days>=1&&days<=3650};
}
export function registrationOpen(){
  return process.env.REGISTRATION_OPEN==='true'&&!!appOrigin()&&privacyConfig().valid&&!!process.env.DATABASE_URL&&(process.env.SESSION_SECRET?.length??0)>=32&&(process.env.ADMIN_PASSWORD?.length??0)>=16&&(process.env.ADMIN_PASSWORD?.length??0)<=256;
}
