// Pruebas de las funciones de servidor con datos con el mismo formato que publica Renfe.
// Ejecutar: node --test test/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from '../api/trenes.js';
import { pretty, build } from '../api/estaciones.js';
import handler from '../api/trenes.js';

const NOW = 1797981130 * 1000;
const vp = { header: { gtfsRealtimeVersion: '2.0', timestamp: '1797981122' }, entity: [
  { id: 'VP_C1-22132', vehicle: { trip: { tripId: '2056X22132C1' }, position: { latitude: 43.36655, longitude: -5.854991 }, currentStatus: 'STOPPED_AT', timestamp: '1797981118', stopId: '15211', vehicle: { id: '22132', label: 'C1-22132-PLATF.(1)' } } },
  { id: 'VP_C8b-27643', vehicle: { trip: { tripId: '1056X27643C8b' }, position: { latitude: 40.688354, longitude: -4.0204725 }, currentStatus: 'IN_TRANSIT_TO', timestamp: '1797981122', stopId: '12002', vehicle: { id: '27643', label: 'C8b-27643' } } },
  { id: 'VP_OLD', vehicle: { trip: { tripId: 'x' }, position: { latitude: 40.4, longitude: -3.7 }, currentStatus: 'STOPPED_AT', timestamp: '1797970000', stopId: '1', vehicle: { id: '1', label: 'C5-1' } } },
  { id: 'VP_BAD', vehicle: { trip: { tripId: 'y' }, position: { latitude: 0, longitude: 0 }, timestamp: '1797981122', vehicle: { id: '2', label: 'C5-2' } } },
]};
const tu = { entity: [
  { id: 'TUCANCEL_2056X22358C3', tripUpdate: { trip: { tripId: '2056X22358C3', scheduleRelationship: 'CANCELED' } } },
  { id: 'TUUPDATE_2056X22132C1', tripUpdate: { trip: { tripId: '2056X22132C1', scheduleRelationship: 'SCHEDULED' }, stopTimeUpdate: [{ arrival: { time: '1797981120' }, stopId: '15218' }] } },
  { id: 'TUUPDATE_1056X27643C8b', tripUpdate: { trip: { tripId: '1056X27643C8b' }, stopTimeUpdate: [{ arrival: { delay: 420, time: '1797981120' }, stopId: '12002' }] } },
]};
const al = { entity: [
  { id: 'AVISO_1', alert: { informedEntity: [{ stopId: '18002' }], descriptionText: { translation: [{ text: 'Ascensor fuera de servicio.', language: 'es' }] } } },
  { id: 'AVISO_2', alert: { informedEntity: [{ stopId: '18003' }], descriptionText: { translation: [{ text: 'Ascensor fuera de servicio.', language: 'es' }] } } },
]};
const ld = { fechaActualizacion: '2026-12-23T00:13:41', trenes: [
  { accesible: false, codComercial: '13946', codDestino: '56310', codEstAnt: '56305', codEstSig: '56308', codOrigen: '05000', codProduct: 16, horaLlegadaSigEst: '2026-12-23T00:21:10', latitud: 37.01427, longitud: -2.5329592, mat: '599010', p: '4', time: 1797981131, ultRetraso: '6' },
  { accesible: true, codComercial: '00622', codDestino: '08223', codEstAnt: '23004', codEstSig: '08223', codOrigen: '71801', codProduct: 11, horaLlegadaSigEst: '2026-12-23T00:30:00', latitud: 42.4174, longitud: -8.6362, time: 1797981127, ultRetraso: '92' },
]};

test('normaliza Cercanías: posición, línea, estado, retraso y descarta datos viejos o inválidos', () => {
  const o = normalize({ vp, tu, al, ld }, NOW);
  const c = o.trains.filter(t => t.k === 'c');
  assert.equal(c.length, 2);
  assert.deepEqual(
    { ...c[0], ts: undefined, trip: undefined, updates: undefined },
    { id: 'c22132', k: 'c', line: 'C1', num: '22132', lat: 43.36655, lon: -5.854991, st: 'S', stop: '15211', delay: null, ts: undefined, trip: undefined, updates: undefined, eta: null, etaTs: null, pl: '1' });
  assert.equal(c[1].line, 'C8b');
  assert.equal(c[1].st, 'T');
  assert.equal(c[1].delay, 7, 'delay en segundos → minutos');
  assert.equal(c[1].etaTs, 1797981120, 'hora prevista en la parada a la que va');
  assert.match(c[1].eta, /^\d\d:\d\d$/);
  assert.equal(c[1].pl, null);
  assert.equal(o.cancelled, 1);
});

test('normaliza larga y media distancia con códigos de estación sin ceros iniciales', () => {
  const l = normalize({ vp, tu, al, ld }, NOW).trains.filter(t => t.k === 'l');
  assert.equal(l.length, 2);
  assert.equal(l[0].orig, '5000');
  assert.equal(l[0].delay, 6);
  assert.equal(l[0].eta, '00:21');
  assert.equal(l[1].num, '00622');
  assert.equal(l[1].dest, '8223');
  assert.equal(l[1].acc, true);
});

test('avisos sin duplicados y fuentes caídas marcadas', () => {
  const o = normalize({ vp: null, tu: null, al, ld }, NOW);
  assert.equal(o.alerts.length, 1);
  assert.deepEqual(o.alerts[0].stops, ['18002']);
  assert.deepEqual(o.ok, { c: false, l: true });
  assert.equal(o.trains.length, 2);
});

test('nombres de estación legibles', () => {
  assert.equal(pretty('MADRID-CHAMARTÍN-CLARA CAMPOAMOR'), 'Madrid-Chamartín-Clara Campoamor');
  assert.equal(pretty('VILANOVA I LA GELTRÚ'), 'Vilanova i la Geltrú');
  assert.equal(pretty("L'HOSPITALET DE L'INFANT"), "L'Hospitalet de l'Infant");
  assert.equal(pretty('ANTEQUERA AV'), 'Antequera AV');
  assert.equal(pretty('ELCHE/ELX AV'), 'Elche/Elx AV');
  assert.equal(pretty('A CORUÑA'), 'A Coruña');
  const b = build([{ CODIGO: 5000, DESCRIPCION: 'GRANADA', LATITUD: 37.184, LONGITUD: -3.6092 }]);
  assert.deepEqual(b, { 5000: ['Granada', 37.184, -3.6092] });
});

test('el handler responde aunque falle una fuente', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async url => {
    if (url.includes('largorecorrido')) return { ok: false, status: 500 };
    const body = url.includes('vehicle') ? vp : url.includes('trip') ? tu : al;
    return { ok: true, json: async () => body };
  };
  const res = { h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; } };
  try { await handler({}, res); } finally { globalThis.fetch = real; }
  assert.equal(res.code, 200);
  assert.deepEqual(res.body.ok, { c: true, l: false });
  assert.match(res.h['Cache-Control'], /s-maxage=10/);
});
