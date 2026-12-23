/* Vagonia: observaciones GPS, jamás una posición inventada */
(() => {
  'use strict';
  const km = (a,b) => {
    const r=Math.PI/180, dLat=(b[1]-a[1])*r, dLon=(b[0]-a[0])*r;
    const h=Math.sin(dLat/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dLon/2)**2;
    return 12742*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
  };
  const maxSpeed = d => d.k==='c' ? 180 : ['449','598','599','592','596'].includes(d.series) ? 180 : 360;
  const fresh = (d, now=Date.now()/1000) => Number.isFinite(d.ts) && d.ts <= now+30 && now-d.ts <= (d.k==='c' ? 120 : 180);
  function observe(last, previousSpeed, pending, d, now=Date.now()/1000) {
    const p=[d.lon,d.lat], ts=d.ts;
    if (!fresh(d,now)) return {accept:!last, reset:false, v:null, pending:null, state:'unverified'};
    if (!last || !Number.isFinite(last.ts)) return {accept:true, reset:true, v:null, pending:null, state:'fresh'};
    const dt=ts-last.ts, dist=km(last.p,p), lim=maxSpeed(d);
    if (dt<0 || (dt===0 && dist>.03)) return {accept:false,reset:false,v:null,pending,state:'jump'};
    if (dt===0) return {accept:false,reset:false,v:previousSpeed,pending,state:pending?'jump':'fresh'};
    if (pending && ts>pending.ts && ts-pending.ts<=120 && km(pending.p,p)/(ts-pending.ts)*3600<=lim && ts-pending.ts>=8 && dist>.15)
      return {accept:true,reset:true,v:null,pending:null,state:'reanchored'};
    if (dist/dt*3600 > lim+2 && dist>.06) {
      // A repeated, plausible *new* GPS point can establish a corrected anchor. Do not animate across the discontinuity.
      if (pending && ts>pending.ts && ts-pending.ts<=120 && km(pending.p,p)/(ts-pending.ts)*3600<=lim && ts-pending.ts>=8)
        return {accept:true,reset:true,v:null,pending:null,state:'reanchored'};
      return {accept:false,reset:false,v:null,pending:{p,ts},state:'jump'};
    }
    if (dt>180) return {accept:true,reset:true,v:null,pending:null,state:'reanchored'};
    if (dt<8 || (dist<=.025 && dt<60)) return {accept:true,reset:false,history:false,v:dist<=.025&&d.st==='S'?0:previousSpeed,pending:null,state:'fresh'};
    const speed=dist/dt*3600, v=speed<=lim? (previousSpeed==null?speed:previousSpeed*.4+speed*.6):null;
    return {accept:true,reset:false,history:true,v,pending:null,state:'fresh'};
  }
  globalThis.VgQuality={km,maxSpeed,fresh,observe};
})();
