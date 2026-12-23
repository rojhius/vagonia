// Vagonia · Idiomas (castellano, catalán, inglés)
// La interfaz se escribe en castellano y este traductor cambia al vuelo cualquier texto
// que aparezca en pantalla: frases fijas (W) y frases con datos (P, expresiones regulares).
(function () {
  const W = {
    ca: {
      'Todos los trenes de España, en directo': 'Tots els trens d’Espanya, en directe',
      'Ver los trenes en directo': 'Veure els trens en directe',
      'Conectando con Renfe…': 'Connectant amb Renfe…', 'Conectando…': 'Connectant…',
      'trenes ahora': 'trens ara', 'Cercanías': 'Rodalies', 'Larga y media': 'Llarga i mitjana', 'puntuales': 'puntuals', 'retraso medio': 'retard mitjà',
      'Retrasos': 'Retards', 'Avisos': 'Avisos', 'Modo cine': 'Mode cinema', 'Todos': 'Tots', 'Solo con retraso': 'Només amb retard',
      'Estadísticas': 'Estadístiques', 'Repetición del día': 'Repetició del dia', 'España': 'Espanya', 'Madrid': 'Madrid', 'Barcelona': 'Barcelona', 'Valencia': 'València', 'Sevilla': 'Sevilla', 'Málaga': 'Màlaga', 'Bilbao': 'Bilbao', 'Asturias': 'Astúries',
      'De madrugada circulan pocos trenes: el mapa se llena a partir de las 6:00': 'De matinada circulen pocs trens: el mapa s’omple a partir de les 6:00',
      'Puntual': 'Puntual', '+6 a 15 min': '+6 a 15 min', '+15 min': '+15 min',
      'Más retrasados ahora': 'Més endarrerits ara', 'Resultados': 'Resultats', 'Avisos de servicio': 'Avisos de servei',
      'Ningún tren ni estación coincide con tu búsqueda.': 'Cap tren ni estació coincideix amb la cerca.',
      'Ahora mismo no hay trenes con retraso en esta vista.': 'Ara mateix no hi ha trens amb retard en aquesta vista.',
      'No hay avisos activos.': 'No hi ha avisos actius.',
      'Datos abiertos de': 'Dades obertes de', 'Vagonia no es una app oficial de Renfe.': 'Vagonia no és una app oficial de Renfe.',
      ', actualizados cada 15 segundos. Entre una actualización y otra, el movimiento de los trenes se interpola. Vagonia no es una app oficial de Renfe.': ', actualitzades cada 15 segons. Entre una actualització i una altra, el moviment dels trens s’interpola. Vagonia no és una app oficial de Renfe.',
      'Larga y media distancia': 'Llarga i mitjana distància', 'Origen → destino': 'Origen → destinació',
      'Sin dato': 'Sense dada', 'Renfe no publica el retraso de este tren ahora mismo': 'Renfe no publica el retard d’aquest tren ara mateix',
      'Circula en hora': 'Circula a l’hora', 'de retraso acumulado': 'de retard acumulat',
      'Última estación': 'Darrera estació', 'Próxima estación': 'Propera estació', 'Parado en la estación': 'Aturat a l’estació', 'Entrando en la estación': 'Entrant a l’estació',
      'Velocidad': 'Velocitat', 'Accesible': 'Accessible', 'Sí': 'Sí', 'No': 'No', 'Calculando…': 'Calculant…', 'Parado': 'Aturat',
      'Ver de cerca': 'Veure de prop', 'Vista de cabina': 'Vista de cabina', 'Compartir este tren': 'Compartir aquest tren',
      'Seguir en el mapa': 'Seguir al mapa', 'Siguiendo en el mapa': 'Seguint al mapa',
      'Es mi tren: avísame si se retrasa': 'És el meu tren: avisa’m si s’endarrereix', 'Es mi tren · te avisaré si se retrasa': 'És el meu tren · t’avisaré si s’endarrereix',
      'Más rápido': 'Més ràpid', 'Retraso': 'Retard', 'Próxima parada': 'Propera parada', 'Salir · Esc': 'Sortir · Esc', 'Sonido': 'So', 'Sonido activado': 'So activat',
      'Estadísticas en directo': 'Estadístiques en directe', 'trenes circulando': 'trens circulant', 'puntualidad larga y media': 'puntualitat llarga i mitjana',
      'viajes de Cercanías cancelados': 'viatges de Rodalies cancel·lats', 'Cercanías por ciudad': 'Rodalies per ciutat',
      'Larga y media distancia según su retraso': 'Llarga i mitjana distància segons el retard', 'Puntuales (≤ 5 min)': 'Puntuals (≤ 5 min)',
      '+16 a 30 min': '+16 a 30 min', 'Más de 30 min': 'Més de 30 min', 'Los más retrasados': 'Els més endarrerits', 'Ningún tren con retraso ahora.': 'Cap tren amb retard ara.',
      'La jornada de hoy': 'La jornada d’avui', 'Cargando…': 'Carregant…', 'Sin Cercanías circulando ahora.': 'Cap tren de Rodalies circulant ara.',
      'La gráfica del día se irá llenando: Vagonia guarda una foto de los trenes cada 10 minutos.': 'La gràfica del dia s’anirà omplint: Vagonia desa una foto dels trens cada 10 minuts.',
      'No se han podido cargar los datos de la jornada.': 'No s’han pogut carregar les dades de la jornada.',
      'PRÓXIMAS LLEGADAS': 'PROPERES ARRIBADES', 'Hora': 'Hora', 'Tren': 'Tren', 'Procedencia / servicio': 'Procedència / servei', 'Andén': 'Andana', 'Estado': 'Estat',
      'En andén': 'A l’andana', 'Llegando': 'Arribant', 'En camino': 'En camí', 'Es mi estación': 'És la meva estació', 'Es mi estación · quitar': 'És la meva estació · treure',
      'Trenes que se dirigen ahora a esta estación según Renfe. El andén solo lo publica Cercanías.': 'Trens que es dirigeixen ara a aquesta estació segons Renfe. L’andana només la publica Rodalies.',
      'Ahora mismo no hay trenes de camino a esta estación.': 'Ara mateix no hi ha trens de camí a aquesta estació.', 'Mi estación': 'La meva estació',
      'Est.': 'Est.', 'Ver próximas llegadas': 'Veure properes arribades',
      'Repetición · datos guardados, no en directo': 'Repetició · dades desades, no en directe', 'Hoy': 'Avui', 'Ayer': 'Ahir',
      'Día en 1 min': 'Dia en 1 min', 'Día en 3 min': 'Dia en 3 min', 'Día en 10 min': 'Dia en 10 min', 'Volver al directo': 'Tornar al directe',
      'Vista previa · datos de muestra': 'Vista prèvia · dades de mostra', 'Vista previa con datos de muestra': 'Vista prèvia amb dades de mostra',
      'En directo · actualizado hace un momento': 'En directe · actualitzat fa un moment',
      'Los datos de Cercanías no responden ahora mismo.': 'Les dades de Rodalies no responen ara mateix.',
      'Los datos de larga y media distancia no responden ahora mismo.': 'Les dades de llarga i mitjana distància no responen ara mateix.',
      'Cargando la repetición…': 'Carregant la repetició…', 'Preparando la tarjeta…': 'Preparant la targeta…', 'No se ha podido crear la imagen.': 'No s’ha pogut crear la imatge.',
      'Imagen descargada y enlace copiado.': 'Imatge descarregada i enllaç copiat.', 'Imagen descargada.': 'Imatge descarregada.',
      'Todavía no hay trenes cargados.': 'Encara no hi ha trens carregats.', 'El tren ha dejado de emitir su posición.': 'El tren ha deixat d’emetre la seva posició.',
      'Has dejado de seguir este tren.': 'Has deixat de seguir aquest tren.',
      'Listo: te avisaremos si este tren suma 5 minutos más de retraso.': 'Fet: t’avisarem si aquest tren suma 5 minuts més de retard.',
      'Listo: verás el aviso aquí mientras tengas Vagonia abierta.': 'Fet: veuràs l’avís aquí mentre tinguis Vagonia oberta.',
      'Guardada como tu estación: te avisaremos de retrasos e incidencias mientras Vagonia esté abierta.': 'Desada com la teva estació: t’avisarem de retards i incidències mentre Vagonia estigui oberta.',
      'Todavía no hay datos guardados. Vagonia guarda una foto de todos los trenes cada 10 minutos: vuelve dentro de un rato.': 'Encara no hi ha dades desades. Vagonia desa una foto de tots els trens cada 10 minuts: torna d’aquí a una estona.',
      'Aún hay muy pocos datos guardados de ese día: vuelve dentro de un rato.': 'Encara hi ha molt poques dades d’aquell dia: torna d’aquí a una estona.',
      'No se han podido cargar los datos de ese día.': 'No s’han pogut carregar les dades d’aquell dia.',
      'Mi tren': 'El meu tren', 'Ver en el mapa': 'Veure al mapa', 'Dejar de seguir': 'Deixar de seguir',
      'Ahora no aparece en circulación: puede haber terminado su recorrido o no haber salido todavía.': 'Ara no apareix en circulació: pot haver acabat el recorregut o no haver sortit encara.',
      'Tren, línea o estación': 'Tren, línia o estació', 'Buscar un tren, una línea o una estación': 'Cercar un tren, una línia o una estació',
      'Pantalla completa': 'Pantalla completa', 'Leyenda': 'Llegenda', 'Ir a': 'Anar a', 'Tipo de tren': 'Tipus de tren', 'Pausa': 'Pausa', 'Reproducir': 'Reproduir',
      'Momento del día': 'Moment del dia', 'Día': 'Dia', 'Duración de la repetición': 'Durada de la repetició', 'Panel de llegadas': 'Panell d’arribades',
      'Mapa de trenes en directo': 'Mapa de trens en directe', 'Portada de Vagonia': 'Portada de Vagonia', 'Idioma': 'Idioma',
      'Tu navegador no puede dibujar el mapa en 3D (necesita WebGL activado).': 'El teu navegador no pot dibuixar el mapa en 3D (necessita WebGL activat).',
      'AHORA': 'ARA', 'Menú': 'Menú', 'Efectos de cine': 'Efectes de cinema', 'en directo': 'en directe', 'LARGA Y MEDIA DISTANCIA': 'LLARGA I MITJANA DISTÀNCIA', 'RETRASO': 'RETARD', 'VELOCIDAD': 'VELOCITAT', 'PRÓXIMA PARADA': 'PROPERA PARADA', 'datos abiertos de Renfe': 'dades obertes de Renfe',
    },
    en: {
      'Todos los trenes de España, en directo': 'Every train in Spain, live',
      'Ver los trenes en directo': 'See the trains live',
      'Conectando con Renfe…': 'Connecting to Renfe…', 'Conectando…': 'Connecting…',
      'trenes ahora': 'trains now', 'Cercanías': 'Commuter', 'Larga y media': 'Long & mid-distance', 'puntuales': 'on time', 'retraso medio': 'average delay',
      'Retrasos': 'Delays', 'Avisos': 'Alerts', 'Modo cine': 'Cinema mode', 'Todos': 'All', 'Solo con retraso': 'Delayed only',
      'Estadísticas': 'Statistics', 'Repetición del día': 'Day replay', 'España': 'Spain', 'Madrid': 'Madrid', 'Barcelona': 'Barcelona', 'Valencia': 'Valencia', 'Sevilla': 'Seville', 'Málaga': 'Málaga', 'Bilbao': 'Bilbao', 'Asturias': 'Asturias',
      'De madrugada circulan pocos trenes: el mapa se llena a partir de las 6:00': 'Few trains run overnight: the map fills up from 6:00',
      'Puntual': 'On time', '+6 a 15 min': '+6 to 15 min', '+15 min': '+15 min',
      'Más retrasados ahora': 'Most delayed now', 'Resultados': 'Results', 'Avisos de servicio': 'Service alerts',
      'Ningún tren ni estación coincide con tu búsqueda.': 'No train or station matches your search.',
      'Ahora mismo no hay trenes con retraso en esta vista.': 'No delayed trains in this view right now.',
      'No hay avisos activos.': 'No active alerts.',
      'Datos abiertos de': 'Open data from',
      ', actualizados cada 15 segundos. Entre una actualización y otra, el movimiento de los trenes se interpola. Vagonia no es una app oficial de Renfe.': ', updated every 15 seconds. Between updates, train movement is interpolated. Vagonia is not an official Renfe app.',
      'Larga y media distancia': 'Long & mid-distance', 'Origen → destino': 'Origin → destination',
      'Sin dato': 'No data', 'Renfe no publica el retraso de este tren ahora mismo': 'Renfe is not publishing this train’s delay right now',
      'Circula en hora': 'Running on time', 'de retraso acumulado': 'of accumulated delay',
      'Última estación': 'Last station', 'Próxima estación': 'Next station', 'Parado en la estación': 'Stopped at the station', 'Entrando en la estación': 'Arriving at the station',
      'Velocidad': 'Speed', 'Accesible': 'Accessible', 'Sí': 'Yes', 'No': 'No', 'Calculando…': 'Calculating…', 'Parado': 'Stopped',
      'Ver de cerca': 'Close-up', 'Vista de cabina': 'Cab view', 'Compartir este tren': 'Share this train',
      'Seguir en el mapa': 'Follow on the map', 'Siguiendo en el mapa': 'Following on the map',
      'Es mi tren: avísame si se retrasa': 'My train: alert me if it’s delayed', 'Es mi tren · te avisaré si se retrasa': 'My train · I’ll alert you if it’s delayed',
      'Más rápido': 'Fastest', 'Retraso': 'Delay', 'Próxima parada': 'Next stop', 'Salir · Esc': 'Exit · Esc', 'Sonido': 'Sound', 'Sonido activado': 'Sound on',
      'Estadísticas en directo': 'Live statistics', 'trenes circulando': 'trains running', 'puntualidad larga y media': 'long & mid-distance punctuality',
      'viajes de Cercanías cancelados': 'commuter trips cancelled', 'Cercanías por ciudad': 'Commuter trains by city',
      'Larga y media distancia según su retraso': 'Long & mid-distance by delay', 'Puntuales (≤ 5 min)': 'On time (≤ 5 min)',
      '+16 a 30 min': '+16 to 30 min', 'Más de 30 min': 'Over 30 min', 'Los más retrasados': 'Most delayed', 'Ningún tren con retraso ahora.': 'No delayed trains now.',
      'La jornada de hoy': 'Today', 'Cargando…': 'Loading…', 'Sin Cercanías circulando ahora.': 'No commuter trains running now.',
      'La gráfica del día se irá llenando: Vagonia guarda una foto de los trenes cada 10 minutos.': 'The day chart fills up over time: Vagonia saves a snapshot of the trains every 10 minutes.',
      'No se han podido cargar los datos de la jornada.': 'Couldn’t load today’s data.',
      'PRÓXIMAS LLEGADAS': 'NEXT ARRIVALS', 'Hora': 'Time', 'Tren': 'Train', 'Procedencia / servicio': 'From / service', 'Andén': 'Platform', 'Estado': 'Status',
      'En andén': 'At platform', 'Llegando': 'Arriving', 'En camino': 'On its way', 'Es mi estación': 'My station', 'Es mi estación · quitar': 'My station · remove',
      'Trenes que se dirigen ahora a esta estación según Renfe. El andén solo lo publica Cercanías.': 'Trains heading to this station now, according to Renfe. Platforms are only published for commuter trains.',
      'Ahora mismo no hay trenes de camino a esta estación.': 'No trains heading to this station right now.', 'Mi estación': 'My station',
      'Est.': 'Stn.', 'Ver próximas llegadas': 'See next arrivals',
      'Repetición · datos guardados, no en directo': 'Replay · saved data, not live', 'Hoy': 'Today', 'Ayer': 'Yesterday',
      'Día en 1 min': 'Day in 1 min', 'Día en 3 min': 'Day in 3 min', 'Día en 10 min': 'Day in 10 min', 'Volver al directo': 'Back to live',
      'Vista previa · datos de muestra': 'Preview · sample data', 'Vista previa con datos de muestra': 'Preview with sample data',
      'En directo · actualizado hace un momento': 'Live · updated just now',
      'Los datos de Cercanías no responden ahora mismo.': 'Commuter data isn’t responding right now.',
      'Los datos de larga y media distancia no responden ahora mismo.': 'Long & mid-distance data isn’t responding right now.',
      'Cargando la repetición…': 'Loading replay…', 'Preparando la tarjeta…': 'Preparing the card…', 'No se ha podido crear la imagen.': 'Couldn’t create the image.',
      'Imagen descargada y enlace copiado.': 'Image downloaded and link copied.', 'Imagen descargada.': 'Image downloaded.',
      'Todavía no hay trenes cargados.': 'No trains loaded yet.', 'El tren ha dejado de emitir su posición.': 'The train has stopped reporting its position.',
      'Has dejado de seguir este tren.': 'You’re no longer following this train.',
      'Listo: te avisaremos si este tren suma 5 minutos más de retraso.': 'Done: we’ll alert you if this train adds 5 more minutes of delay.',
      'Listo: verás el aviso aquí mientras tengas Vagonia abierta.': 'Done: you’ll see the alert here while Vagonia is open.',
      'Guardada como tu estación: te avisaremos de retrasos e incidencias mientras Vagonia esté abierta.': 'Saved as your station: we’ll alert you to delays and incidents while Vagonia is open.',
      'Todavía no hay datos guardados. Vagonia guarda una foto de todos los trenes cada 10 minutos: vuelve dentro de un rato.': 'No saved data yet. Vagonia saves a snapshot of every train every 10 minutes: check back in a while.',
      'Aún hay muy pocos datos guardados de ese día: vuelve dentro de un rato.': 'There’s still very little saved data for that day: check back in a while.',
      'No se han podido cargar los datos de ese día.': 'Couldn’t load that day’s data.',
      'Mi tren': 'My train', 'Ver en el mapa': 'Show on map', 'Dejar de seguir': 'Stop following',
      'Ahora no aparece en circulación: puede haber terminado su recorrido o no haber salido todavía.': 'Not running right now: it may have finished its journey or not departed yet.',
      'Tren, línea o estación': 'Train, line or station', 'Buscar un tren, una línea o una estación': 'Search for a train, line or station',
      'Pantalla completa': 'Full screen', 'Leyenda': 'Legend', 'Ir a': 'Go to', 'Tipo de tren': 'Train type', 'Pausa': 'Pause', 'Reproducir': 'Play',
      'Momento del día': 'Time of day', 'Día': 'Day', 'Duración de la repetición': 'Replay length', 'Panel de llegadas': 'Arrivals board',
      'Mapa de trenes en directo': 'Live train map', 'Portada de Vagonia': 'Vagonia cover', 'Idioma': 'Language',
      'Tu navegador no puede dibujar el mapa en 3D (necesita WebGL activado).': 'Your browser can’t draw the 3D map (WebGL must be enabled).',
      'AHORA': 'NOW', 'Menú': 'Menu', 'Efectos de cine': 'Cinematic effects', 'en directo': 'live', 'LARGA Y MEDIA DISTANCIA': 'LONG & MID-DISTANCE', 'RETRASO': 'DELAY', 'VELOCIDAD': 'SPEED', 'PRÓXIMA PARADA': 'NEXT STOP', 'datos abiertos de Renfe': 'Renfe open data',
    },
  };
  const EXTRA={
    'Mapa ligero de trenes':['Mapa lleuger de trens','Lightweight train map'],'Vista del mapa':['Vista del mapa','Map view'],
    'Mapa 2D':['Mapa 2D','2D map'],'Satélite':['Satèl·lit','Satellite'],'Relieve 3D':['Relleu 3D','3D terrain'],
    'Mapa 2D activo automáticamente':['Mapa 2D actiu automàticament','2D map enabled automatically'],
    'Relieve 3D no disponible en este navegador':['Relleu 3D no disponible en aquest navegador','3D terrain unavailable in this browser'],
    'Satélite general NASA Blue Marble':['Satèl·lit general NASA Blue Marble','NASA Blue Marble satellite overview'],
    'Satélite general':['Satèl·lit general','Satellite overview'],'Acercar':['Apropar','Zoom in'],'Alejar':['Allunyar','Zoom out'],
    'Mapa esquemático mientras se carga el mapa base':['Mapa esquemàtic mentre es carrega el mapa base','Schematic map while the basemap loads'],
    'Vista de cabina necesita el mapa 3D':['La vista de cabina necessita el mapa 3D','Cab view needs the 3D map'],
    'Modo cine necesita el mapa 3D':['El mode cinema necessita el mapa 3D','Cinema mode needs the 3D map'],
    'Puntuales LD/MD':['Puntuals LD/MD','On time LD/MD'],'Retraso medio LD/MD':['Retard mitjà LD/MD','Mean delay LD/MD'],
    'Recorrido ferroviario':['Recorregut ferroviari','Railway itinerary'],'Parada anterior':['Parada anterior','Previous stop'],
    'Estación actual':['Estació actual','Current station'],'Próxima estación':['Propera estació','Next station'],
    'Parada posterior':['Parada posterior','Later stop'],'Parada informada':['Parada informada','Reported stop'],
    'Programada':['Programada','Scheduled'],'Actualizada':['Actualitzada','Updated'],
    'Horario programado de Renfe y actualizaciones disponibles':['Horari programat de Renfe i actualitzacions disponibles','Renfe timetable and available updates'],
    'Consultando el horario completo de Renfe…':['Consultant l’horari complet de Renfe…','Loading full Renfe timetable…'],
    'Horario completo no disponible; solo paradas publicadas por Renfe':['Horari complet no disponible; només parades publicades per Renfe','Full timetable unavailable; showing reported stops only'],
    'Trazado esquemático entre estaciones':['Traçat esquemàtic entre estacions','Schematic line between stations'],
    'Trazado publicado de la ruta':['Traçat publicat de la ruta','Published route shape'],
    'Ver recorrido en el mapa':['Veure recorregut al mapa','Show itinerary on map'],'Sin paradas informadas':['Sense parades informades','No reported stops'],
    'Sin parada':['Sense parada','Skipped stop'],'Velocidad estimada GPS':['Velocitat estimada GPS','GPS-estimated speed'],
    'Posición incoherente · última válida':['Posició incoherent · darrera vàlida','Inconsistent position · last valid one'],
    'Posición corregida':['Posició corregida','Position re-anchored'],'Posición actualizada':['Posició actualitzada','Updated position'],
    'Hora de posición no confirmada':['Hora de posició no confirmada','Position timestamp unconfirmed'],
    'Hay fuentes desactualizadas; revisa la hora de los datos.':['Hi ha fonts desactualitzades; revisa l’hora de les dades.','Some feeds are stale; check the data timestamp.'],
    'Alta velocidad · Familia AVE':['Alta velocitat · Família AVE','High speed · AVE family'],
    'Media distancia rápida · Familia Avant':['Mitjana distància ràpida · Família Avant','Fast mid-distance · Avant family'],
    'Larga distancia · Familia Alvia':['Llarga distància · Família Alvia','Long distance · Alvia family'],
    'Media distancia · Familia Regional':['Mitjana distància · Família Regional','Regional family'],
    'Cercanías · Maqueta genérica':['Rodalies · Maqueta genèrica','Commuter · Generic model'],
    'Larga y media · Maqueta genérica':['Llarga i mitjana · Maqueta genèrica','Long & mid-distance · Generic model'],
    'Representación visual de la familia, no de la composición exacta':['Representació visual de la família, no de la composició exacta','Visual representation of the family, not the exact consist'],
    'Centro de control':['Centre de control','Control centre'],'Centro de control ferroviario':['Centre de control ferroviari','Railway control centre'],
    'Trenes con posición':['Trens amb posició','Trains with positions'],'Retraso medio informado':['Retard mitjà informat','Mean reported delay'],
    'Trenes con retraso informado':['Trens amb retard informat','Trains with reported delay data'],
    'Densidad de trenes':['Densitat de trens','Train density'],'Posiciones publicadas, agrupadas en celdas aproximadas':['Posicions publicades, agrupades en cel·les aproximades','Reported positions in approximate grid cells'],
    'Mapa esquemático de densidad ferroviaria':['Mapa esquemàtic de densitat ferroviària','Schematic rail density map'],
    'Situación por zona':['Situació per zona','Area overview'],'Zona aproximada por proximidad al núcleo ferroviario · Solo retrasos disponibles':['Zona aproximada per proximitat al nucli ferroviari · Només retards disponibles','Approximate nearest rail hub · Available delay values only'],
    'Zona':['Zona','Area'],'Trenes':['Trens','Trains'],'Con dato':['Amb dada','Reported'],'Retraso min':['Retard min','Delay min'],'Puntuales':['Puntuals','On time'],
    'Calidad de las fuentes':['Qualitat de les fonts','Feed quality'],'Hora de origen, no de descarga':['Hora d’origen, no de descàrrega','Source timestamp, not download time'],
    'Posiciones Cercanías':['Posicions Rodalies','Commuter positions'],'Posiciones larga y media':['Posicions llarga i mitjana','Long & mid-distance positions'],
    'Horarios Cercanías':['Horaris Rodalies','Commuter timetable'],'Desactualizada':['Desactualitzada','Stale'],'Hora incoherente':['Hora incoherent','Inconsistent timestamp'],'Sin conexión':['Sense connexió','Offline'],'Hora no informada':['Hora no informada','Timestamp missing'],
    'Sin metadatos de origen en esta captura':['Sense metadades d’origen en aquesta captura','No source metadata in this snapshot'],
    'Posiciones antiguas descartadas':['Posicions antigues descartades','Stale positions discarded'],'Saltos GPS en cuarentena':['Salts GPS en quarantena','GPS jumps quarantined'],'Registros inválidos o futuros':['Registres invàlids o futurs','Invalid or future-dated records'],
    'Evolución del retraso medio':['Evolució del retard mitjà','Mean delay trend'],'Zona del histórico':['Zona de l’històric','History area'],
    'Todas las zonas':['Totes les zones','All areas'],'Capturas reales de la jornada cada 10 minutos · No es un pronóstico':['Captures reals de la jornada cada 10 minuts · No és una previsió','Actual snapshots every 10 minutes · Not a forecast'],
    'Cargando historial…':['Carregant historial…','Loading history…'],'No hay suficientes capturas guardadas para esta zona':['No hi ha prou captures desades per a aquesta zona','Not enough saved snapshots for this area'],
    'No se publicaron retrasos para esta zona en las capturas guardadas':['No es van publicar retards per a aquesta zona en les captures desades','No delay data for this area in saved snapshots'],
    'Renfe Data · CC BY 4.0 · Los indicadores excluyen los datos que Renfe no publica':['Renfe Data · CC BY 4.0 · Els indicadors exclouen les dades que Renfe no publica','Renfe Data · CC BY 4.0 · Metrics exclude unpublished values'],
    'Otras zonas':['Altres zones','Other areas']
  };
  for (const [k,v] of Object.entries(EXTRA)){W.ca[k]=v[0];W.en[k]=v[1];}
  const P = {
    ca: [
      [/^Serie comunicada: (.+) · Representación visual de la familia, no de la composición exacta$/, 'Sèrie comunicada: $1 · Representació visual de la família, no de la composició exacta'],
      [/^Datos Renfe · (.+)$/, 'Dades Renfe · $1'],
      [/^Promedio positivo de los retrasos informados · (\d+) capturas con datos$/, 'Mitjana positiva dels retards informats · $1 captures amb dades'],
      [/^Tren (\S+) de Cercanías$/, 'Tren $1 de Rodalies'],
      [/^Cercanías (.+) · línea (.+)$/, 'Rodalies $1 · línia $2'],
      [/^(.+) · Cercanías (.+)$/, '$1 · Rodalies $2'],
      [/^Cercanías (.+)$/, 'Rodalies $1'],
      [/^CERCANÍAS (.+)$/, 'RODALIES $1'],
      [/^(.+) · hacia (.+)$/, '$1 · cap a $2'], [/^(.+) · parado en (.+)$/, '$1 · aturat a $2'], [/^(.+) · llegando a (.+)$/, '$1 · arribant a $2'],
      [/^Hacia (.+)$/, 'Cap a $1'], [/^Parado en (.+)$/, 'Aturat a $1'], [/^Llegando a (.+)$/, 'Arribant a $1'],
      [/^En directo · actualizado hace (\d+) s$/, 'En directe · actualitzat fa $1 s'],
      [/^Reconectando… última actualización hace (\d+) s$/, 'Reconnectant… darrera actualització fa $1 s'],
      [/^([\d.]+) trenes circulando ahora mismo$/, '$1 trens circulant ara mateix'],
      [/^Llegada prevista a las (.+)$/, 'Arribada prevista a les $1'],
      [/^(\d+) de (\d+)$/, '$1 de $2'],
      [/^ · tren en andén(.*)$/, ' · tren a l’andana$1'], [/^ · en camino(.*)$/, ' · en camí$1'], [/^ · 1 aviso$/, ' · 1 avís'], [/^ · (\d+) avisos$/, ' · $1 avisos'],
      [/^Trenes circulando a lo largo del día \(máximo: (\d+)\)\.$/, 'Trens circulant al llarg del dia (màxim: $1).'],
      [/^Aviso en (.+?): (.*)$/s, 'Avís a $1: $2'],
      [/^(.+) hacia (.+) acumula ahora (.+) de retraso\.$/, '$1 cap a $2 acumula ara $3 de retard.'],
      [/^(.+) acumula ahora (.+) de retraso \(antes (.+)\)\.$/, '$1 acumula ara $2 de retard (abans $3).'],
      [/^Mi tren · (.+)$/, 'El meu tren · $1'],
      [/^Vista previa con datos reales de Renfe capturados el (.+)\. Publicada en Vercel, Vagonia se actualiza en directo\.$/, 'Vista prèvia amb dades reals de Renfe capturades el $1. Publicada a Vercel, Vagonia s’actualitza en directe.'],
    ],
    en: [
      [/^Serie comunicada: (.+) · Representación visual de la familia, no de la composición exacta$/, 'Reported series: $1 · Visual representation of the family, not the exact consist'],
      [/^Datos Renfe · (.+)$/, 'Renfe data · $1'],
      [/^Promedio positivo de los retrasos informados · (\d+) capturas con datos$/, 'Mean non-negative reported delay · $1 snapshots with data'],
      [/^Tren (\S+) de Cercanías$/, 'Commuter train $1'],
      [/^Cercanías (.+) · línea (.+)$/, 'Commuter rail $1 · line $2'],
      [/^(.+) · Cercanías (.+)$/, '$1 · Commuter rail $2'],
      [/^Cercanías (.+)$/, 'Commuter rail $1'],
      [/^CERCANÍAS (.+)$/, 'COMMUTER $1'],
      [/^Tren (\S+)$/, 'Train $1'],
      [/^(.+) · hacia (.+)$/, '$1 · to $2'], [/^(.+) · parado en (.+)$/, '$1 · stopped at $2'], [/^(.+) · llegando a (.+)$/, '$1 · arriving at $2'],
      [/^Hacia (.+)$/, 'To $1'], [/^Parado en (.+)$/, 'Stopped at $1'], [/^Llegando a (.+)$/, 'Arriving at $1'],
      [/^En directo · actualizado hace (\d+) s$/, 'Live · updated $1 s ago'],
      [/^Reconectando… última actualización hace (\d+) s$/, 'Reconnecting… last update $1 s ago'],
      [/^([\d.]+) trenes circulando ahora mismo$/, '$1 trains running right now'],
      [/^Llegada prevista a las (.+)$/, 'Expected arrival at $1'],
      [/^(\d+) de (\d+)$/, '$1 of $2'],
      [/^ · tren en andén(.*)$/, ' · train at platform$1'], [/^ · en camino(.*)$/, ' · on its way$1'], [/^ · 1 aviso$/, ' · 1 alert'], [/^ · (\d+) avisos$/, ' · $1 alerts'],
      [/^Trenes circulando a lo largo del día \(máximo: (\d+)\)\.$/, 'Trains running throughout the day (peak: $1).'],
      [/^Aviso en (.+?): (.*)$/s, 'Alert at $1: $2'],
      [/^(.+) hacia (.+) acumula ahora (.+) de retraso\.$/, '$1 to $2 is now $3 late.'],
      [/^(.+) acumula ahora (.+) de retraso \(antes (.+)\)\.$/, '$1 is now $2 late (was $3).'],
      [/^Mi tren · (.+)$/, 'My train · $1'],
      [/^Vista previa con datos reales de Renfe capturados el (.+)\. Publicada en Vercel, Vagonia se actualiza en directo\.$/, 'Preview with real Renfe data captured on $1. Once published, Vagonia updates live.'],
      [/^Puntual$/, 'On time'],
    ],
  };
  const pick = () => { try { const s = localStorage.getItem('vagonia.lang'); if (s) return s; } catch {} const n = (navigator.language || 'es').toLowerCase(); return n.startsWith('ca') ? 'ca' : n.startsWith('en') ? 'en' : 'es'; };
  let lang = pick();
  function tr(str) {
    if (lang === 'es' || str == null) return str;
    const raw = String(str), k = raw.trim(); if (!k) return raw;
    const w = W[lang][k]; if (w != null) return raw.replace(k, w);
    for (const [re, rep] of P[lang]) if (re.test(k)) return raw.replace(k, k.replace(re, rep));
    return raw;
  }
  const orig = new WeakMap(), origAttr = new WeakMap(), ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const skip = n => { const p = n.parentElement; return !p || /^(SCRIPT|STYLE)$/.test(p.tagName) || p.closest('.flap,#alRows,[data-noi18n]'); };
  function doText(n) {
    if (skip(n)) return;
    const src = orig.has(n) && n.data === orig.get(n).out ? orig.get(n).src : n.data;
    const out = tr(src);
    if (out !== n.data) n.data = out;
    orig.set(n, {src, out});
  }
  function doEl(el) {
    let o = origAttr.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      if (!o) { o = {}; origAttr.set(el, o); }
      const cur = el.getAttribute(a);
      if (o[a] == null || cur !== o[a].out) o[a] = {src: cur};
      const out = tr(o[a].src); o[a].out = out;
      if (out !== cur) el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(root.tagName)) return;
    doEl(root);
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = it.nextNode(); n; n = it.nextNode()) n.nodeType === 3 ? doText(n) : doEl(n);
  }
  let busy = false;
  const mo = new MutationObserver(list => {
    if (busy || lang === 'es') return;
    busy = true;
    try {
      for (const m of list) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doEl(m.target);
        else m.addedNodes.forEach(walk);
      }
    } finally { busy = false; }
  });
  function apply() {
    document.documentElement.lang = lang;
    busy = true;
    try {
      // vuelve al castellano original y traduce al idioma elegido
      const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let n = it.nextNode(); n; n = it.nextNode()) {
        if (n.nodeType === 3) { const o = orig.get(n); if (o && n.data === o.out) n.data = o.src; orig.delete(n); }
        else { const o = origAttr.get(n); if (o) for (const a in o) if (n.getAttribute(a) === o[a].out) n.setAttribute(a, o[a].src); origAttr.delete(n); }
      }
      if (lang !== 'es') walk(document.body);
    } finally { busy = false; }
  }
  window.i18n = {
    tr, get lang() { return lang; },
    set(l) { lang = l; try { localStorage.setItem('vagonia.lang', l); } catch {} apply(); window.dispatchEvent(new Event('langchange')); },
    start() { mo.observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS}); apply(); },
  };
})();
