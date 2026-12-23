import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../js/quality.js';
import {timetable,csvRow} from '../lib/gtfs.js';
import {normalize} from '../api/trenes.js';
const q=globalThis.VgQuality;
test('GPS Cercanías: un salto de coordenadas no produce 373 km/h',()=>{
 const now=1798016000,last={p:[2,41],ts:now-20},d={k:'c',lon:2.04,lat:41,ts:now};
 const x=q.observe(last,70,null,d,now);assert.equal(x.accept,false);assert.equal(x.v,null);assert.equal(x.state,'jump');
 const good={...d,lon:2.042,ts:now+20};const y=q.observe(last,null,x.pending,good,now+20);assert.equal(y.accept,true);assert.equal(y.reset,true);assert.equal(y.v,null);
});
test('datos duplicados, retrasados, sin hora o futuros no calculan velocidad',()=>{
 const now=1798016000,last={p:[2,41],ts:now-20};
 assert.equal(q.observe(last,70,null,{k:'c',lon:2.02,lat:41,ts:last.ts},now).v,null);
 assert.equal(q.observe(last,70,null,{k:'c',lon:2.02,lat:41,ts:now-800},now).state,'unverified');
 assert.equal(q.observe(last,70,null,{k:'l',lon:2.02,lat:41,ts:now+60},now).state,'unverified');
 assert.equal(q.observe(last,70,null,{k:'l',lon:2.02,lat:41,ts:null},now).v,null);
});
test('velocidad regional plausible y sin saltos',()=>{
 const now=1798016000,x=q.observe({p:[2,41],ts:now-20},null,null,{k:'l',series:'599',lon:2.007,lat:41,ts:now},now);assert.equal(x.accept,true);assert(x.v>100&&x.v<180);
});
test('horario GTFS exacto, secuencia y paradas; descarta coincidencias ambiguas',()=>{
 const files={'trips.txt':'route_id,service_id,trip_id,shape_id\nR,S,A,H\nR,S,B,H','stop_times.txt':'trip_id,arrival_time,departure_time,stop_id,stop_sequence\nA,10:22:00,10:23:00,2,2\nA,10:00:00,10:01:00,1,1\nB,11:00:00,11:01:00,1,1','routes.txt':'route_id,route_short_name,route_long_name\nR,AVE,Barcelona','stops.txt':'stop_id,stop_name,stop_lat,stop_lon\n1,Origen,41,2\n2,Destino,41.2,2.1','calendar_dates.txt':'service_id,date,exception_type\nS,20261223,1','shapes.txt':'shape_id,shape_pt_lat,shape_pt_lon,shape_pt_sequence\nH,41,2,1\nH,41.2,2.1,2'};
 const x=timetable(files,['A'],'20261223');assert.equal(x.stops.length,2);assert.equal(x.stops[0].name,'Origen');assert.equal(x.stops[1].scheduledArrival,'10:22');assert.equal(x.shape.length,2);
 assert.equal(timetable(files,['A','B'],'20261223'),null);assert.equal(timetable(files,['A'],'20261224'),null);assert.deepEqual(csvRow('A,"hola, mundo",C'),['A','hola, mundo','C']);
});
test('calidad servidor refleja antigüedad y descarta posiciones futuras',()=>{
 const now=1798016000*1000, vp={header:{timestamp:'1798016000'},entity:[{id:'a',vehicle:{position:{latitude:41,longitude:2},timestamp:'1798015600'}},{id:'b',vehicle:{position:{latitude:41,longitude:2},timestamp:'1798016040'}}]};
 const x=normalize({vp,ld:null,tu:null,al:null},now);assert.equal(x.trains.length,0);assert.equal(x.quality.stale,1);assert.equal(x.quality.future,1);assert.equal(x.quality.feeds.c.state,'fresh');
});
await import('../js/train-model.js');
await import('../js/control.js');
test('familia de tren: se conserva genérico cuando no hay dato y se distingue la serie',()=>{
 const m=globalThis.VgModels;assert.equal(m.key({k:'l',series:'599'}),'regional');assert.equal(m.key({k:'l',series:'730'}),'alvia');assert.equal(m.key({k:'l',series:'104'}),'avant');assert.equal(m.key({k:'l',series:'103'}),'ave');assert.equal(m.key({k:'l',series:null}),'l');assert.equal(m.key({k:'c'}),'c');assert.notEqual(m.illustration({k:'l',series:'104'}),m.illustration({k:'l',series:'103'}));
});
test('centro de control: promedios no inventan retrasos y evolución usa solo capturas reales',()=>{
 const v=globalThis.VgControl, rows=[{k:'c',lat:41.39,lon:2.17,delay:null},{k:'l',lat:41.39,lon:2.17,delay:20},{k:'l',lat:40.42,lon:-3.7,delay:0}];assert.deepEqual(v.metrics(rows),{count:3,c:1,l:2,known:2,late:1,avg:10,pct:50});assert.equal(v.groups(rows)[0].name,'Barcelona');assert.equal(v.cells(rows)[0].n,2);
 const h=v.history([{t:1,c:[['c1',21700,413900,-999],['l2',21700,413900,20]]},{t:2,c:[['c1',21700,413900,-999]]}],'Barcelona');assert.equal(h[0].avg,20);assert.equal(h[1].avg,null);
});
globalThis.window=globalThis;
await import('../js/routes.js');
test('sin horario completo, conserva la llegada prevista de Renfe y no fabrica horarios',()=>{
 const t={k:'l',orig:'1',prev:'2',next:'3',dest:'4',eta:'11:42'},st={1:['Origen',41,2],2:['Anterior',40.8,1.9],3:['Próxima',40.5,1.8],4:['Destino',40.3,1.7]};
 const r=VgRoutes.routeData(t,null,st);assert.equal(r.full,false);assert.equal(r.schematic,true);assert.equal(r.rows[2].name,'Próxima');assert.equal(r.rows[2].actual,'11:42');assert.equal(r.rows[2].scheduled,null);assert.equal(r.coords.length,4);
});
test('horario completo: estado según parada actual; geometría real solo con forma publicada',()=>{
 const t={k:'c',stop:'2',st:'S'}, scheduled={stops:[{id:'1',sequence:1,name:'A',scheduledArrival:'10:00',coord:[2,41]},{id:'2',sequence:2,name:'B',scheduledArrival:'10:30',coord:[2.1,41.1]},{id:'3',sequence:3,name:'C',scheduledArrival:'11:00',coord:[2.2,41.2]}],shape:[[2,41],[2.1,41.1],[2.2,41.2]]};
 const r=VgRoutes.routeData(t,{scheduled,scheduleStatus:'complete',observations:[]},{});assert.equal(r.full,true);assert.equal(r.schematic,false);assert.deepEqual(r.rows.map(x=>x.role),['past','current','future']);
});
