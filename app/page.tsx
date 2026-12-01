import Header from '@/components/header';import Hero from '@/components/hero';import Countdown from '@/components/countdown';import Venue from '@/components/venue';import Sponsor from '@/components/sponsor';import Register from '@/components/register';import Footer from '@/components/footer';
import {registrationOpen} from '@/lib/runtime-config';
export const dynamic='force-dynamic';
export default function Home(){return <><Header/><main><Hero/><Countdown/><Venue/><Register open={registrationOpen()}/><Sponsor/></main><Footer/></>}
