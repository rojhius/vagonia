// Vagonia · /api/trenes
// Reúne en una sola respuesta los datos abiertos de Renfe en tiempo real:
//  - Cercanías (GTFS-RT en JSON): posiciones, actualizaciones de viaje y avisos
//  - Larga y media distancia: flota en circulación con su retraso
// Renfe no permite leer estos datos desde el navegador (no envía cabeceras CORS),
// por eso esta función hace de intermediaria y cachea la respuesta unos segundos.

const SRC = {
  vp: 'https://gtfsrt.renfe.com/vehicle_positions.json',
  tu: 'https://gtfsrt.renfe.com/trip_updates.json',
  al: 'https://gtfsrt.renfe.com/alerts.json',
  ld: 'https://tiempo-real.largorecorrido.renfe.com/renfe-visor/flotaLD.json',
};

const STALE_S = {c: 120, l: 180}; // márgenes sobre la frecuencia declarada, sin fingir frescura
const MAX_FUTURE_S = 30;
const stamp = v => { const n = num(v); return n == null ? null : n > 1e12 ? Math.floor(n / 1000) : n; };
const feedStamp = x => stamp(x?.header?.timestamp);
const codeTrip = v => typeof v === 'string' && v.length <= 160 ? v : null;
const sanitizedStops = t => (t?.stopTimeUpdate || []).slice(0, 100).flatMap(s => {
  const id = code(s.stopId);
  if (!id) return [];
  const event = x => { const actual=stamp(x?.time), delay=num(x?.delay); return {actual, delay, scheduled:actual != null && delay != null ? actual-delay : null}; };
  return [{id, sequence:num(s.stopSequence), arrival:event(s.arrival), departure:event(s.departure), relationship:s.scheduleRelationship || null}];
});

async function get(url) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    headers: { accept: 'application/json', 'user-agent': 'Vagonia/1.0 (mapa de trenes en directo)' },
  });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.json();
}

const code = c => (c == null || c === '' ? null : /^\d+$/.test(String(c)) ? String(Number(c)) : String(c));
const num = v => (v == null || v === '' || !Number.isFinite(+v) ? null : +v);
const inSpain = (lat, lon) => lat > 26 && lat < 47 && lon > -19 && lon < 8;
const STATUS = { STOPPED_AT: 'S', INCOMING_AT: 'I', IN_TRANSIT_TO: 'T' };
const hhmm = ts => new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ts * 1000));

export function normalize({ vp, tu, al, ld }, now = Date.now()) {
  const nowS = now / 1000;
  const trains = [];
  const quality = {invalid:0, stale:0, future:0, duplicate:0, noTime:0, feeds:{
    c:{available:!!vp, sourceTs:feedStamp(vp)}, l:{available:!!ld, sourceTs:null},
    updates:{available:!!tu, sourceTs:feedStamp(tu)}, alerts:{available:!!al, sourceTs:feedStamp(al)}
  }};
  const accept = (kind, ts, lat, lon) => {
    if (lat == null || lon == null || !inSpain(lat, lon)) { quality.invalid++; return false; }
    if (ts != null && nowS - ts > STALE_S[kind]) { quality.stale++; return false; }
    if (ts != null && ts - nowS > MAX_FUTURE_S) { quality.future++; return false; }
    if (ts == null) quality.noTime++;
    return true;
  };
  const seen = new Set();
  const push = t => { if (!seen.has(t.id)) { seen.add(t.id); trains.push(t); } else quality.duplicate++; };

  // Retrasos y cancelaciones de Cercanías (vienen en segundos, cuando vienen)
  const delays = {}, arrivals = {}, trips = {};
  let cancelled = 0;
  for (const e of tu?.entity || []) {
    const t = e.tripUpdate;
    if (!t?.trip) continue;
    if (t.trip.scheduleRelationship === 'CANCELED') { cancelled++; continue; }
    trips[t.trip.tripId] = sanitizedStops(t);
    let d = num(t.delay);
    for (const s of t.stopTimeUpdate || []) {
      d = num(s.arrival?.delay) ?? num(s.departure?.delay) ?? d;
      const at = num(s.arrival?.time) ?? num(s.departure?.time);
      if (at && s.stopId && !arrivals[t.trip.tripId]) arrivals[t.trip.tripId] = { stop: code(s.stopId), at };
    }
    if (d != null) delays[t.trip.tripId] = Math.round(d / 60);
  }

  for (const e of vp?.entity || []) {
    const v = e.vehicle;
    const lat = num(v?.position?.latitude), lon = num(v?.position?.longitude);
    const ts = stamp(v?.timestamp);
    if (!accept('c', ts ?? feedStamp(vp), lat, lon)) continue;
    const label = v.vehicle?.label || '';
    const id = v.vehicle?.id || label.split('-')[1] || e.id;
    const stop = code(v.stopId), arr = arrivals[v.trip?.tripId];
    const pl = label.match(/PLATF\.\((\w+)\)/);
    push({
      id: 'c' + id, k: 'c', line: label.split('-')[0] || null, num: String(id),
      lat, lon, st: STATUS[v.currentStatus] || null, stop,
      delay: delays[v.trip?.tripId] ?? null, ts,
      eta: arr && arr.stop === stop ? hhmm(arr.at) : null, etaTs: arr && arr.stop === stop ? arr.at : null,
      pl: pl ? pl[1] : null, trip:codeTrip(v.trip?.tripId), updates:trips[v.trip?.tripId] || [],
    });
  }

  for (const t of ld?.trenes || []) {
    const lat = num(t.latitud), lon = num(t.longitud);
    const ts = stamp(t.time);
    if (ts != null) quality.feeds.l.sourceTs = Math.max(ts, quality.feeds.l.sourceTs || 0);
    if (!accept('l', ts, lat, lon)) continue;
    if (!t.codComercial) { quality.invalid++; continue; }
    push({
      id: 'l' + t.codComercial, k: 'l', num: String(t.codComercial), prod: num(t.codProduct),
      lat, lon, delay: num(t.ultRetraso),
      orig: code(t.codOrigen), dest: code(t.codDestino), prev: code(t.codEstAnt), next: code(t.codEstSig),
      eta: typeof t.horaLlegadaSigEst === 'string' ? t.horaLlegadaSigEst.slice(11, 16) : null,
      acc: typeof t.accesible === 'boolean' ? t.accesible : null, ts,
      series: /^\d{6}$/.test(String(t.mat || '')) ? String(t.mat).slice(0,3) : null,
    });
  }

  const alerts = [];
  const texts = new Set();
  for (const e of al?.entity || []) {
    const tr = e.alert?.descriptionText?.translation || [];
    const text = (tr.find(x => x.language === 'es') || tr[0])?.text?.trim();
    if (!text || texts.has(text)) continue;
    texts.add(text);
    alerts.push({ t: text, stops: (e.alert.informedEntity || []).map(x => code(x.stopId)).filter(Boolean) });
  }

  for (const [k,v] of Object.entries(quality.feeds)) {
    const limit = STALE_S[k] || 300;
    v.state = !v.available ? 'offline' : v.sourceTs == null ? 'unknown' : nowS-v.sourceTs > limit ? 'stale' : v.sourceTs-nowS > MAX_FUTURE_S ? 'future' : 'fresh';
  }
  return { updated: now, ok: { c: !!vp, l: !!ld }, trains, alerts: alerts.slice(0, 80), cancelled, quality };
}

export default async function handler(req, res) {
  const r = await Promise.allSettled([get(SRC.vp), get(SRC.tu), get(SRC.al), get(SRC.ld)]);
  const [vp, tu, al, ld] = r.map(x => (x.status === 'fulfilled' ? x.value : null));
  const out = normalize({ vp, tu, al, ld });
  res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');
  res.status(out.ok.c || out.ok.l ? 200 : 502).json(out);
}
