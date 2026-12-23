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

const STALE_S = 20 * 60; // descarta posiciones de hace más de 20 minutos

async function get(url) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    headers: { accept: 'application/json', 'user-agent': 'Vagonia/1.0 (mapa de trenes en directo)' },
  });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.json();
}

const code = c => (c == null || c === '' ? null : String(Number(c)));
const num = v => (v == null || v === '' || isNaN(+v) ? null : +v);
const inSpain = (lat, lon) => lat > 26 && lat < 47 && lon > -19 && lon < 8;
const STATUS = { STOPPED_AT: 'S', INCOMING_AT: 'I', IN_TRANSIT_TO: 'T' };
const hhmm = ts => new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ts * 1000));

export function normalize({ vp, tu, al, ld }, now = Date.now()) {
  const nowS = now / 1000;
  const trains = [];
  const seen = new Set();
  const push = t => { if (!seen.has(t.id)) { seen.add(t.id); trains.push(t); } };

  // Retrasos y cancelaciones de Cercanías (vienen en segundos, cuando vienen)
  const delays = {}, arrivals = {};
  let cancelled = 0;
  for (const e of tu?.entity || []) {
    const t = e.tripUpdate;
    if (!t?.trip) continue;
    if (t.trip.scheduleRelationship === 'CANCELED') { cancelled++; continue; }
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
    if (lat == null || lon == null || !inSpain(lat, lon)) continue;
    const ts = num(v.timestamp);
    if (ts && nowS - ts > STALE_S) continue;
    const label = v.vehicle?.label || '';
    const id = v.vehicle?.id || label.split('-')[1] || e.id;
    const stop = code(v.stopId), arr = arrivals[v.trip?.tripId];
    const pl = label.match(/PLATF\.\((\w+)\)/);
    push({
      id: 'c' + id, k: 'c', line: label.split('-')[0] || null, num: String(id),
      lat, lon, st: STATUS[v.currentStatus] || null, stop,
      delay: delays[v.trip?.tripId] ?? null, ts,
      eta: arr && arr.stop === stop ? hhmm(arr.at) : null, etaTs: arr && arr.stop === stop ? arr.at : null,
      pl: pl ? pl[1] : null,
    });
  }

  for (const t of ld?.trenes || []) {
    const lat = num(t.latitud), lon = num(t.longitud);
    if (lat == null || lon == null || !inSpain(lat, lon)) continue;
    const ts = num(t.time);
    if (ts && nowS - ts > STALE_S) continue;
    push({
      id: 'l' + t.codComercial, k: 'l', num: String(t.codComercial), prod: num(t.codProduct),
      lat, lon, delay: num(t.ultRetraso),
      orig: code(t.codOrigen), dest: code(t.codDestino), prev: code(t.codEstAnt), next: code(t.codEstSig),
      eta: typeof t.horaLlegadaSigEst === 'string' ? t.horaLlegadaSigEst.slice(11, 16) : null,
      acc: typeof t.accesible === 'boolean' ? t.accesible : null, ts,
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

  return { updated: now, ok: { c: !!vp, l: !!ld }, trains, alerts: alerts.slice(0, 80), cancelled };
}

export default async function handler(req, res) {
  const r = await Promise.allSettled([get(SRC.vp), get(SRC.tu), get(SRC.al), get(SRC.ld)]);
  const [vp, tu, al, ld] = r.map(x => (x.status === 'fulfilled' ? x.value : null));
  const out = normalize({ vp, tu, al, ld });
  res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');
  res.status(out.ok.c || out.ok.l ? 200 : 502).json(out);
}
