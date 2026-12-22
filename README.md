# Vagonia

**Todos los trenes de España moviéndose en directo sobre el mapa.**

Vagonia muestra en tiempo real la posición de los trenes de Renfe (Cercanías, larga y media distancia) con su retraso, la estación anterior y la siguiente, y los avisos de servicio. Puedes seguir un tren con la cámara y marcarlo como «mi tren» para que te avise si acumula más retraso.

## Cómo funciona

- `index.html`: la app completa (mapa con MapLibre GL, panel y ficha de cada tren). Sin pasos de compilación.
- `api/trenes.js`: función de Vercel que reúne los datos abiertos de Renfe en directo y los devuelve en un único formato. Renfe no permite leerlos directamente desde el navegador, así que esta función hace de intermediaria y cachea la respuesta 10 segundos.
- `api/estaciones.js`: traduce los códigos de estación a nombres (listado de estaciones de Renfe, cacheado un día).

La app pide datos nuevos cada 15 segundos y anima cada tren entre su posición anterior y la nueva, por eso se ven moverse con fluidez.

Si se abre sin servidor (por ejemplo, el `index.html` suelto), muestra una vista previa con datos reales capturados el 23 de diciembre de 2026.

## Publicar

1. Importa este repositorio en [Vercel](https://vercel.com/new). No hace falta configurar nada: Vercel detecta la carpeta `api/` sola.
2. Listo.

## Pruebas

```bash
npm test
```

## Fuentes de datos

- Trenes en tiempo real y estaciones: [Renfe Data](https://data.renfe.com) (datos abiertos).
- Mapa base: © [OpenStreetMap](https://www.openstreetmap.org/copyright), © [CARTO](https://carto.com/attributions).
- Trazado de las vías: [OpenRailwayMap](https://www.openrailwaymap.org).

Vagonia no es una aplicación oficial de Renfe.
