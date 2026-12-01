import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'Abuja Corpers Fest 2026 | Beyond the Khaki',description:'Friday 11 December 2026, Abuja. Free registration is compulsory. Celebrate your service year with your tribe.',openGraph:{title:'Abuja Corpers Fest 2026',description:'One city. One tribe. One vibe. Free registration required.',images:['/festival-hero.webp']}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
