# Vagonia

**Todos los trenes de España moviéndose en directo, en 3D.** → [vagonia.vercel.app](https://vagonia.vercel.app)

Vagonia muestra en tiempo real los trenes de Renfe (Cercanías, larga y media distancia) sobre un globo terráqueo y un mapa 3D con estética de cine.

## Qué incluye

- **Globo y ciclo día/noche real**: la app empieza con la Tierra girando; el cielo, la luz sobre los edificios y la sombra de la noche siguen la posición real del sol.
- **Trenes en directo** con estelas de luz, velocidad real calculada y colores según el retraso.
- **Maquetas 3D realistas** (three.js): tren de alta velocidad con morro aerodinámico y Cercanías de dos pisos, con faros, pilotos y vagones que siguen la curva de la vía. Vía dibujada con raíles y traviesas, y edificios en 3D.
- **Vista de cabina**, **Ver de cerca** y **Modo cine** (la cámara vuela sola de un tren a otro), con **sonido ambiente** opcional.
- **Panel de llegadas por estación** con letras giratorias, hora prevista y andén de Cercanías.
- **Mi estación** y **Mi tren**: avisos de retrasos e incidencias mientras la app está abierta.
- **Repetición del día**: las 24 horas de trenes en uno, tres o diez minutos.
- **Estadísticas en directo**: puntualidad, trenes por ciudad, los más retrasados y la gráfica de la jornada.
- **Compartir un tren** como imagen, con enlace directo (`/?tren=…`), y enlaces a una vista concreta del mapa.
- **Idiomas**: castellano, catalán e inglés. Portada, pantalla completa e instalable como app.

## Cómo funciona

- `index.html`: la app (MapLibre GL 5). Sin pasos de compilación.
- `js/trains3d.js`: maquetas 3D con three.js. `js/i18n.js`: traducciones.
- `api/trenes.js` y `api/estaciones.js`: funciones de Vercel que leen los datos abiertos de Renfe (Renfe no permite leerlos directamente desde el navegador).
- `scripts/captura.py` + `.github/workflows/captura.yml`: cada 10 minutos GitHub Actions guarda una foto de los trenes en la rama `data` (solo hoy y ayer) para la repetición y la gráfica del día. Vercel no despliega esa rama (`vercel.json`).

## Publicar

Importa el repositorio en [Vercel](https://vercel.com/new). No hace falta configurar nada.

## Pruebas

```bash
npm test
```

## Fuentes de datos

- Trenes en tiempo real y estaciones: [Renfe Data](https://data.renfe.com) (datos abiertos).
- Mapa base: © [OpenStreetMap](https://www.openstreetmap.org/copyright), © [CARTO](https://carto.com/attributions).
- Trazado de las vías a escala de país: [OpenRailwayMap](https://www.openrailwaymap.org).

Vagonia no es una aplicación oficial de Renfe.

## Mejora premium
- Mapa 2D independiente de WebGL (CARTO/OpenStreetMap), satélite general NASA GIBS Blue Marble y relieve regional Mapzen Terrain Tiles, con alternativa automática si el mapa 3D no carga. Las maquetas de cerca conservan el modo urbano original.
- Recorrido: /api/recorrido combina la hora publicada de GTFS-RT y horario estático GTFS oficial cuando puede vincular el viaje inequívocamente. Si falta el horario o la geometría, exhibe solo las paradas comunicadas y un trazado esquemático claramente identificado. No se inventan horarios ni vías. Renfe Data, CC BY 4.0: https://data.renfe.com/dataset/horarios-cercanias y https://data.renfe.com/dataset/horarios-viaje-alta-velocidad-larga-media-distancia.
- Posiciones fuera de España, antiguas y timestamps futuros se descartan; los saltos de GPS se ponen en cuarentena hasta confirmar un nuevo anclaje. Velocidad estimada, basada en dos observaciones; los resultados incoherentes no se muestran. Las tasas de puntualidad y retraso del encabezado corresponden a LD/MD con retraso informado, no a toda la flota.
- Cartografía: © OpenStreetMap/CARTO; NASA Earthdata GIBS Blue Marble Next Generation (imagen histórica de baja resolución, no satélite en directo); Terrain Tiles, Mapzen, https://registry.opendata.aws/terrain-tiles/ y créditos https://github.com/tilezen/joerd/blob/master/docs/attribution.md.
- Maquetas diferenciadas según serie oficial publicada o categoría confirmada por horario: familia AVE, Avant, Alvia y Regional, Cercanías y LD/MD genéricos si no consta la familia. Son representaciones, no composiciones verificadas. Referencia de las series: https://grupo.renfe.com/es/es/conoce-renfe/nuestros-trenes
- Centro de control: recuento, mapa de densidad de posiciones, retrasos informados y calidad de fuentes; evolución por zona aproximada calculada a partir de las capturas históricas existentes. Nunca se rellena un dato ausente.
