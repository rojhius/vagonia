"""Vagonia · captura de posiciones para la repetición del día.

Lo ejecuta GitHub Actions cada 10 minutos. Lee /api/trenes de la web publicada
y añade una foto compacta al archivo del día (hora de Madrid) en la carpeta indicada.
Solo se conservan hoy y ayer.
"""
import json, os, sys, urllib.request
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

API = os.environ.get('VAGONIA_API', 'https://vagonia.vercel.app/api/trenes')
out = sys.argv[1] if len(sys.argv) > 1 else 'data'
dia_dir = os.path.join(out, 'dia')
os.makedirs(dia_dir, exist_ok=True)

req = urllib.request.Request(API, headers={'user-agent': 'vagonia-captura/1.0', 'cache-control': 'no-cache'})
with urllib.request.urlopen(req, timeout=40) as r:
    j = json.load(r)

t = int(j['updated'] / 1000)
snap = {'t': t, 'n': j.get('cancelled', 0), 'c': [
    [x['id'], round(x['lon'] * 1e4), round(x['lat'] * 1e4), -999 if x.get('delay') is None else x['delay'], x.get('line') or '']
    for x in j['trains']]}

hoy = datetime.fromtimestamp(t, ZoneInfo('Europe/Madrid')).date()
path = os.path.join(dia_dir, f'{hoy}.json')
dia = {'d': str(hoy), 's': []}
if os.path.exists(path):
    with open(path) as f:
        dia = json.load(f)
if not dia['s'] or dia['s'][-1]['t'] != t:
    dia['s'].append(snap)
with open(path, 'w') as f:
    json.dump(dia, f, separators=(',', ':'))

ayer = hoy - timedelta(days=1)
dias = []
for name in sorted(os.listdir(dia_dir)):
    d = name.removesuffix('.json')
    if d in (str(hoy), str(ayer)):
        dias.append(d)
    else:
        os.remove(os.path.join(dia_dir, name))
with open(os.path.join(out, 'dias.json'), 'w') as f:
    json.dump(dias, f)
print(f'{hoy}: {len(dia["s"])} fotos, {len(snap["c"])} trenes en la última')
