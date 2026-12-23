// Public Renfe GTFS: on-demand, bounded, cached; missing or ambiguous timetable stays explicitly unavailable.
import {unzipFiles,timetable} from '../lib/gtfs.js';
const SRC={c:'https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip',l:'https://ssl.renfe.com/gtransit/Fichero_AV_LD/google_transit.zip'};
const NAMES=new Set(['trips.txt','stop_times.txt','stops.txt','routes.txt','shapes.txt','calendar.txt','calendar_dates.txt']);
const cache=new Map();
async function files(k) {
  const old=cache.get(k), now=Date.now();
  if(old && now-old.at<(old.failed?300000:21600000))return old.promise;
  const entry={at:now,failed:false};
  entry.promise=(async()=>{
    try {
      const r=await fetch(SRC[k],{signal:AbortSignal.timeout(9000)});
      if(!r.ok) throw new Error('GTFS unavailable');
      const reader=r.body.getReader(), chunks=[];let size=0;
      for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>20*1024**2){await reader.cancel();throw new Error('GTFS too large');}chunks.push(value);}
      return unzipFiles(Buffer.concat(chunks,size),NAMES);
    } catch {entry.failed=true;return null;}
  })();
  cache.set(k,entry);return entry.promise;
}
const code=v=>/^\d+$/.test(String(v||''))?String(Number(v)):String(v||'');
async function observations(k,trip,num,stop) {
  try {
    const u=k==='c'?'https://gtfsrt.renfe.com/trip_updates.json':'https://gtfsrt.renfe.com/trip_updates_LD.json';
    const r=await fetch(u,{signal:AbortSignal.timeout(7000)});
    if(!r.ok)return {rows:[],ids:[trip].filter(Boolean)};
    const j=await r.json(), all=(j.entity||[]).map(x=>x.tripUpdate).filter(Boolean);
    let matches=trip?all.filter(x=>x.trip?.tripId===trip):all.filter(x=>new RegExp('^'+num+'[0-9]?[0-9]{4}-[0-9]{2}-[0-9]{2}$').test(x.trip?.tripId||''));
    if(!trip && stop){const near=matches.filter(x=>x.stopTimeUpdate?.some(s=>code(s.stopId)===stop));if(near.length)matches=near;}
    // Many LD units share a commercial number: use only mutually identical observations or exact trip.
    const distinct=new Set(matches.map(x=>JSON.stringify(x.stopTimeUpdate||[])));
    const chosen=distinct.size===1?matches[0]:null;
    const ids=[...new Set([trip,...matches.map(x=>x.trip.tripId)].filter(Boolean))];
    const event=e=>{const actual=Number(e?.time),delay=Number(e?.delay);return {actual:e?.time!=null&&Number.isFinite(actual)?actual:null,delay:e?.delay!=null&&Number.isFinite(delay)?delay:null,scheduled:e?.time!=null&&e?.delay!=null&&Number.isFinite(actual-delay)?actual-delay:null};};
    const rows=(chosen?.stopTimeUpdate||[]).slice(0,120).map(s=>({id:code(s.stopId),sequence:s.stopSequence==null?null:+s.stopSequence,arrival:event(s.arrival),departure:event(s.departure),relationship:s.scheduleRelationship||null})).filter(s=>s.id);
    return {rows,ids};
  }catch{return {rows:[],ids:[trip].filter(Boolean)};}
}
export default async function handler(req,res) {
  const q=req.query||{},k=String(q.k||''),trip=String(q.trip||''),num=String(q.num||''),stop=code(q.stop),day=String(q.day||'').replace(/-/g,'');
  if(!['c','l'].includes(k)||!/^[-A-Za-z0-9_:./]{0,160}$/.test(trip)||!/^\d{1,12}$/.test(num)||!/^\d{8}$/.test(day)) return res.status(400).json({error:'invalid'});
  const [f,obs]=await Promise.all([files(k),observations(k,trip,num,stop)]);
  let scheduled=null;
  try {if(f)scheduled=timetable(f,[...obs.ids,...(k==='l'?[num]:[])],day);}catch{}
  res.setHeader('Cache-Control','s-maxage=60, stale-while-revalidate=120');
  return res.status(200).json({scheduled,observations:obs.rows,source:'Renfe Data (CC BY 4.0)',scheduleStatus:scheduled?'complete':f?'unmatched':'unavailable',updated:Date.now()});
}
