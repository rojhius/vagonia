(() => {
  const value = (x,k) => Number.isFinite(x?.[k])?x[k]:null;
  const time = x => Number.isFinite(x)?new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(x*1000)):null;
  const serviceDay = d => {const a=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(d)).map(p=>[p.type,p.value]));return a.year+'-'+a.month+'-'+a.day;};
  function routeData(t, response, stations, observedAt=Date.now()/1000){
    const schedule=response?.scheduled, updates=response?.observations?.length?response.observations:t.updates||[], full=!!schedule?.stops?.length,
      known=Array.isArray(updates)?updates:[], next=t.k==='l'?t.next:t.stop;
    const c=(id)=>stations[id]?[stations[id][2],stations[id][1]]:null, name=id=>stations[id]?.[0]||null;
    let rows=full?schedule.stops.map(x=>({...x})):[], exact=rows.findIndex(x=>x.id===next);
    if(!full) {
      const add=(id,role)=>{if(!id)return; const old=rows.find(x=>x.id===id);if(!old) rows.push({id,role});else if(role==='current' || role==='next') old.role=role;};
      add(t.orig,'past'); add(t.prev,'past');add(next,t.st==='S'?'current':'next');
      // When no sequence is published, show updates as additional observations without pretending order.
      for(const o of known){if(!rows.some(r=>r.id===o.id))add(o.id,'reported');}
      add(t.dest,'future');
    }
    const currentMatches=rows.filter(x=>x.id===next).length;
    rows=rows.map((r,i)=>{
      const matches=known.filter(o=>r.sequence!=null && o.sequence!=null ? o.sequence===r.sequence && o.id===r.id : o.id===r.id);
      const up=matches.length===1?matches[0]:null,a=up?.arrival,d=up?.departure;
      const actual=time(value(a,'actual')??value(d,'actual')) || (r.id===next && /^\d{2}:\d{2}$/.test(t.eta||'')?t.eta:null), calculated=time(value(a,'scheduled')??value(d,'scheduled'));
      const role=full?(exact>=0&&currentMatches===1?(i<exact?'past':i===exact?(t.st==='S'?'current':'next'):'future'):'reported'):r.role;
      return {...r,name:r.name||name(r.id),coord:r.coord||c(r.id),role,actual,scheduled:r.scheduledArrival||r.scheduledDeparture||calculated,relationship:up?.relationship||null};
    });
    // The true route is drawn only when a published shape exists. A dashed station connector is explicitly schematic.
    const seq=rows.filter(r=>r.role!=='reported'&&Array.isArray(r.coord)&&r.coord.every(Number.isFinite)).map(r=>r.coord);
    const shape=full&&schedule.shape?.length>1?schedule.shape:null;
    return {rows,full,coords:shape||seq,stops:rows.filter(r=>r.coord&&r.coord.every(Number.isFinite)).map(r=>r.coord),schematic:!shape,status:response?.scheduleStatus||'unavailable',service:schedule?.service||null};
  }
  window.VgRoutes={routeData,serviceDay};
})();
