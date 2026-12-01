import 'server-only';
import {zones,vibes} from './event';
export function filters(p:{q?:unknown;zone?:unknown;vibe?:unknown}){return {q:typeof p.q==='string'?p.q.trim().slice(0,120):'',zone:zones.find(z=>z===p.zone)||'',vibe:vibes.find(v=>v===p.vibe)||''}}
export function filterQuery(f:{q:string;zone:string;vibe:string}){return new URLSearchParams(Object.entries(f).filter(([,v])=>!!v)).toString()}
