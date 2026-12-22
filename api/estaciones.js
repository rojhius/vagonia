// Vagonia · /api/estaciones
// Listado de estaciones de Renfe (datos abiertos) con nombre y coordenadas,
// para traducir los códigos de estación que llegan en los datos en directo.

const URL = 'https://data.renfe.com/api/3/action/datastore_search?resource_id=783e0626-6fa8-4ac7-a880-fa53144654ff&limit=5000';

const SMALL = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'i', 'en', 'a', 'o', 'do', 'da', 'das', 'dos', 'les']);
const KEEP = new Set(['AV', 'AVE', 'TGV', 'II', 'III']);

export function pretty(name) {
  let i = 0;
  return String(name || '').trim().toLowerCase().replace(/[\p{L}'’.]+/gu, w => {
    const first = i++ === 0;
    if (KEEP.has(w.toUpperCase())) return w.toUpperCase();
    const m = w.match(/^([dl])['’](.+)/); // d'Urgell, l'Hospitalet
    if (m) return (first ? m[1].toUpperCase() : m[1]) + "'" + m[2][0].toUpperCase() + m[2].slice(1);
    if (!first && SMALL.has(w)) return w;
    return w[0].toUpperCase() + w.slice(1);
  });
}

export function build(records) {
  const out = {};
  for (const s of records || []) {
    const c = Number(s.CODIGO);
    if (!c) continue;
    out[c] = [pretty(s.DESCRIPCION), +(+s.LATITUD).toFixed(4), +(+s.LONGITUD).toFixed(4)];
  }
  return out;
}

export default async function handler(req, res) {
  try {
    const r = await fetch(URL, { signal: AbortSignal.timeout(10000), headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error('Renfe ' + r.status);
    const j = await r.json();
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
    res.status(200).json(build(j.result?.records));
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=60');
    res.status(502).json({});
  }
}
