import {inflateRawSync} from 'node:zlib';
// Read only named files from bounded archives, never extract arbitrary paths.
export function unzipFiles(buffer, names, maxEntry=160*1024*1024) {
  let e=buffer.length-22;
  const low=Math.max(0,buffer.length-65557);
  while (e>=low && buffer.readUInt32LE(e)!==0x06054b50) e--;
  if(e<low) throw new Error('ZIP invalid');
  const count=buffer.readUInt16LE(e+10), out={}; let p=buffer.readUInt32LE(e+16);
  for(let i=0;i<count;i++) {
    if(p+46>buffer.length || buffer.readUInt32LE(p)!==0x02014b50) throw new Error('ZIP directory');
    const method=buffer.readUInt16LE(p+10), csz=buffer.readUInt32LE(p+20), usz=buffer.readUInt32LE(p+24),
      nl=buffer.readUInt16LE(p+28), el=buffer.readUInt16LE(p+30), cl=buffer.readUInt16LE(p+32), off=buffer.readUInt32LE(p+42);
    const name=buffer.subarray(p+46,p+46+nl).toString('utf8').split('/').pop();
    p+=46+nl+el+cl;
    if(!names.has(name)) continue;
    if(usz>maxEntry || off+30>buffer.length || buffer.readUInt32LE(off)!==0x04034b50) throw new Error('ZIP entry');
    const start=off+30+buffer.readUInt16LE(off+26)+buffer.readUInt16LE(off+28), bytes=buffer.subarray(start,start+csz);
    if(start+csz>buffer.length) throw new Error('ZIP bounds');
    const raw=method===0?bytes:method===8?inflateRawSync(bytes,{maxOutputLength:maxEntry}):null;
    if(!raw || raw.length!==usz) throw new Error('ZIP size');
    out[name]=raw.toString('utf8').replace(/^\uFEFF/,'');
  }
  return out;
}
export function csvRow(s) {
  const out=[]; let v='', quoted=false;
  for(let i=0;i<s.length;i++) {
    const c=s[i];
    if(c==='"') { if(quoted && s[i+1]==='"'){v+='"';i++;} else quoted=!quoted; }
    else if(c===','&&!quoted){out.push(v);v='';} else v+=c;
  }
  out.push(v);return out;
}
export function* records(text='',filter=null) {
  if(!text)return;
  const first=text.indexOf('\n'),head=csvRow((first<0?text:text.slice(0,first)).replace(/\r$/,''));
  if(first<0)return;const idx=filter?head.indexOf(filter[0]):-1;
  let start=first+1;
  while(start<text.length){let end=text.indexOf('\n',start);if(end<0)end=text.length;const s=text.slice(start,end).replace(/\r$/,'');start=end+1;if(!s)continue;
    if(filter&&idx===0&&!s.startsWith('"')){const comma=s.indexOf(',');if(!filter[1].has(comma<0?s:s.slice(0,comma)))continue;}
    const row=s.includes('"')?csvRow(s):s.split(',');if(filter&&idx>=0&&!filter[1].has(row[idx]))continue;
    yield Object.fromEntries(head.map((k,i)=>[k,row[i]||'']));
  }
}
const sc = c => /^\d+$/.test(String(c)) ? String(Number(c)) : String(c || '');
const time = t => /^\d{1,2}:\d{2}:\d{2}$/.test(t||'')?t.slice(0,-3):null;
function active(service, day, files) {
  if(!day) return true;
  const ex=[...records(files['calendar_dates.txt'])].find(r=>r.service_id===service&&r.date===day);
  if(ex) return ex.exception_type==='1';
  const rows=[...records(files['calendar.txt'])];
  if(!rows.length) return !files['calendar_dates.txt'];
  const date=new Date(day.slice(0,4)+'-'+day.slice(4,6)+'-'+day.slice(6,8)+'T12:00:00Z');
  const key=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][date.getUTCDay()];
  return rows.some(r=>r.service_id===service&&r.start_date<=day&&r.end_date>=day&&r[key]==='1');
}
export function timetable(files, ids, serviceDay) {
  const wanted=new Set(ids.filter(Boolean)), matches=[];
  for(const r of records(files['trips.txt'])) if(wanted.has(r.trip_id)&&active(r.service_id,serviceDay,files)) matches.push(r);
  if(!matches.length)return null;
  const by=new Map(matches.map(r=>[r.trip_id,[]]));
  for(const r of records(files['stop_times.txt'],['trip_id',new Set(by.keys())])) if(by.has(r.trip_id)) by.get(r.trip_id).push(r);
  const routes=new Map([...records(files['routes.txt'])].map(r=>[r.route_id,r]));
  const stops=new Map([...records(files['stops.txt'])].map(r=>[r.stop_id,r]));
  const candidates=matches.map(r=>{
    const row=by.get(r.trip_id).sort((a,b)=>+a.stop_sequence-+b.stop_sequence).map(s=>{
      const st=stops.get(s.stop_id)||{}, lon=+st.stop_lon,lat=+st.stop_lat;
      return {id:sc(s.stop_id),name:st.stop_name||null,sequence:+s.stop_sequence,scheduledArrival:time(s.arrival_time),scheduledDeparture:time(s.departure_time),coord:st.stop_lon&&st.stop_lat&&Number.isFinite(lon)&&Number.isFinite(lat)?[lon,lat]:null};
    });
    const rr=routes.get(r.route_id)||{};
    return {trip:r.trip_id,service:[rr.route_short_name,rr.route_long_name].filter(Boolean).join(' · ')||null,shapeId:r.shape_id||null,stops:row};
  }).filter(x=>x.stops.length);
  if(!candidates.length)return null;
  const signatures=new Set(candidates.map(x=>JSON.stringify([x.service,x.stops.map(y=>[y.id,y.scheduledArrival,y.scheduledDeparture])])));
  if(signatures.size!==1)return null; // ambiguous commercial service, never choose by proximity alone
  const result=candidates[0], shape=[];
  if(result.shapeId)for(const r of records(files['shapes.txt'],['shape_id',new Set([result.shapeId])]))if(r.shape_id===result.shapeId&&Number.isFinite(+r.shape_pt_lon)&&Number.isFinite(+r.shape_pt_lat))shape.push([+r.shape_pt_sequence,+r.shape_pt_lon,+r.shape_pt_lat]);
  shape.sort((a,b)=>a[0]-b[0]);
  const step=Math.max(1,Math.ceil(shape.length/3000)); result.shape=shape.filter((_,i)=>i%step===0||i===shape.length-1).map(r=>r.slice(1));
  return result;
}
