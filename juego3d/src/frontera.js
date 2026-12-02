/* ============================================================
   frontera
   Hasta dónde llega el 3D. El motor 2D sabe cruzar a todas sus épocas; el 3D, solo a las que ya tienen
   mundo (epocas/index.js). Cuando la partida está lista para cruzar a una época que todavía no existe en
   3D, el cruce se VE (los días pasan a toda velocidad: son los milenios) y llega la tarjeta de la época
   nueva, con lo que la espera, que se está construyendo, y el aviso de que es un demo en desarrollo. No se gasta nada y la
   partida sigue viva en la última época construida. Cuando la siguiente tenga mundo (su línea en
   epocas/index.js), el mismo reloj del dock cruza de verdad, sin tocar este archivo.
   La tarjeta es la del agradecimiento del motor (#gracias, abrirGracias): su botón de comentarios y la
   dirección escrita salen de CONTACTO_COMENTARIOS, como en el 2D.
   ============================================================ */
import { EPOCAS } from './epocas/index.js';

/* por época de partida: a cuál cruza, cuándo está lista (lo mismo que pide investigar() del motor),
   la tarjeta de llegada y lo que dice la consejera mientras la época nueva se construye */
const CRUCES = {
  1: {
    a: 2,
    listo: () => S.ganadoF && S.abuelaCap >= 3 && S.signo && memoriaLlena(),
    titulo: '🏺 Pasan los milenios…',
    desde: 9500, hasta: 3200,              // del primer campo sembrado a las primeras tablillas de Uruk (años a. C.; la ficha de la tablilla dice ~3200)
    cuerpo: `<p>El clan siembra, la aldea crece junto al río, y un día alguien presiona una caña en barro húmedo.
      La muesca del hueso se vuelve signo, y el signo se vuelve escritura: <b>Sumer</b>. Nace la casa de las tablillas.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Sumer se está construyendo con el mismo cuidado que el fogón.
      Tu partida queda guardada en la aldea, con el fuego encendido, y cuando la ciudad esté lista, este mismo reloj
      del dock te llevará río abajo.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en la aldea',
    consejo: 'Río abajo ya nace Sumer, y su casa de las tablillas se está levantando. Mientras tanto, el fuego sigue encendido: quédate el rato que quieras.',
  },
  2: {
    a: 3,
    listo: () => S.ganadoSum && S.enheduanna === 2 && S.apr >= BALANCE.investigacionSiglos,
    titulo: '🪷 Pasan los siglos…',
    desde: 2000, hasta: 1500,              // de la edubba de Nippur a la Casa de la Vida del Reino Nuevo (años a. C.)
    cuerpo: `<p>Los rollos viajan más lejos que las tablillas, y un río más grande que el Éufrates reparte limo y saber:
      <b>Egipto</b>. Junto al templo abre la Casa de la Vida, con el papiro, la tinta roja de los maestros y la cuerda que mide.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Egipto se está construyendo con el mismo cuidado que Sumer.
      Tu partida queda guardada en la edubba, y cuando la Casa de la Vida esté lista, este mismo reloj del dock te llevará
      río abajo.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en la edubba',
    consejo: 'Río abajo ya se levanta la Casa de la Vida. Mientras tanto, la edubba sigue abierta: quédate el rato que quieras.',
  },
  3: {
    a: 4,
    listo: () => S.ganadoEg && S.ptahhotep === 2 && S.apr >= BALANCE.investigacionAgora,
    titulo: '🏛️ Cruzan el mar…',
    desde: 1500, hasta: 430,               // de la Casa de la Vida del Reino Nuevo al ágora de Sócrates (años a. C.)
    cuerpo: `<p>Los rollos cruzan el mar y llegan a un puerto donde nadie dicta: en <b>Atenas</b> el maestro pregunta y el que
      aprende responde. En el ágora, bajo el pórtico, se conversa.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> El ágora se está construyendo con el mismo cuidado que Egipto.
      Tu partida queda guardada en la Casa de la Vida, y cuando Atenas esté lista, este mismo reloj del dock te llevará
      a través del mar.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en la Casa de la Vida',
    consejo: 'Del otro lado del mar ya se levanta el ágora. Mientras tanto, la Casa de la Vida sigue abierta: quédate el rato que quieras.',
  },
  4: {
    a: 5,
    listo: () => S.ganadoAg && S.socrates === 2 && S.apr >= BALANCE.investigacionAlejandria,
    titulo: '⛵ Pasa un siglo y medio…',
    desde: 400, hasta: 250,                // del ágora de Sócrates a la Biblioteca de Calímaco (años a. C.)
    cuerpo: `<p>Alejandro funda una ciudad en la boca del Nilo, y un rey quiere juntar ahí todos los libros del mundo:
      <b>Alejandría</b>. Los barcos traen rollos, el Museo paga a los sabios y un poeta inventa el catálogo.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Alejandría se está construyendo con el mismo cuidado que el ágora.
      Tu partida queda guardada en Atenas, y cuando la Biblioteca esté lista, este mismo reloj del dock te llevará por mar.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en el ágora',
    consejo: 'Del otro lado del mar ya se levanta la Biblioteca. Mientras tanto, el ágora sigue abierta: quédate el rato que quieras.',
  },
  5: {
    a: 14,                                 // Roma va entre Alejandría y Bagdad (ORDEN_EPOCAS, docs/era14-plan.md): su id es 14 porque nació después
    listo: () => S.ganadoAl && S.hipatia === 2 && S.apr >= BALANCE.investigacionRoma,
    titulo: '🏛️ Cruzan el mar…',
    desde: 250, hasta: -95,                // de la Biblioteca de Calímaco a la Roma de Quintiliano y su Institutio (los negativos son años d. C.)
    cuerpo: `<p>Los barcos del grano llevan el trigo del Nilo a Ostia, y con ellos viajan los libros y los maestros griegos:
      <b>Roma</b>. Bajo los pórticos del Foro, la escuela se vuelve un camino de tres escuelas, del ludus al rétor, y un
      maestro de Hispania escribe contra la férula.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Roma se está construyendo con el mismo cuidado que Alejandría.
      Tu partida queda guardada en la Biblioteca, y cuando el Foro esté listo, este mismo reloj del dock te llevará por mar.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Alejandría',
    consejo: 'Del otro lado del mar ya se levantan los pórticos del Foro. Mientras tanto, la Biblioteca sigue abierta: quédate el rato que quieras.',
  },
  14: {
    a: 6,
    listo: () => S.ganadoRo && S.quintiliano === 2 && S.apr >= BALANCE.investigacionBagdad,
    titulo: '🌙 Pasan siete siglos…',
    desde: -100, hasta: -800,              // de la Roma de Trajano a la Bagdad de Harún y al-Mamún (años d. C.)
    cuerpo: `<p>Cae Roma, y sus escuelas con ella; lo que se salvó de los libros griegos sigue copiándose en Siria y en Persia.
      Un califa traza una ciudad redonda junto al Tigris, llega el papel de China y en la Casa de la Sabiduría se traduce
      todo al árabe: <b>Bagdad</b>.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Bagdad se está construyendo con el mismo cuidado que Roma.
      Tu partida queda guardada en las escuelas de Roma, y cuando la Ciudad Redonda esté lista, este mismo reloj del dock te llevará.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Roma',
    consejo: 'Junto al Tigris ya se levanta la Ciudad Redonda. Mientras tanto, las escuelas de Roma siguen abiertas: quédate el rato que quieras.',
  },
  6: {
    a: 15,                                 // China va entre Bagdad y París (ORDEN_EPOCAS, docs/era15-plan.md): su id es 15 porque nació después
    listo: () => S.ganadoBa && S.hunayn === 2 && S.apr >= BALANCE.investigacionChina,
    titulo: '🏮 Pasan dos siglos por la Ruta de la Seda…',
    desde: -830, hasta: -1060,             // de la Bagdad de al-Mamún a la Kaifeng del examen de 1057 (años d. C.)
    cuerpo: `<p>El camino por el que el papel llegó a Bagdad se recorre al revés, por tierra y por mar, hasta la capital de los
      Song: <b>Kaifeng</b>, con su Pagoda de Hierro y su Puente Arcoíris. Ahí se llega a gobernar estudiando: hay una escuela en
      cada prefectura, los clásicos se imprimen y el examen se rinde con el nombre tapado.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Kaifeng se está construyendo con el mismo cuidado que Bagdad.
      Tu partida queda guardada en la Casa de la Sabiduría, y cuando la ciudad del examen esté lista, este mismo reloj del dock te llevará.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Bagdad',
    consejo: 'Al otro lado de la Ruta de la Seda ya se levanta Kaifeng. Mientras tanto, la Casa de la Sabiduría sigue abierta: quédate el rato que quieras.',
  },
  15: {
    a: 8,                                  // París sigue a China: los mismos años, al otro extremo de la Ruta de la Seda (ORDEN_EPOCAS)
    listo: () => S.ganadoCh && S.zhuxi === 2 && S.apr >= BALANCE.investigacionParis,
    titulo: '🔔 Al otro extremo de la Ruta de la Seda…',
    desde: -1100, hasta: -1120,            // de la Kaifeng de Li Qingzhao al París de Abelardo: casi los mismos años (d. C.)
    cuerpo: `<p>En los mismos años, al otro extremo de la Ruta de la Seda, lo que Bagdad tradujo al árabe empieza a pasar al latín
      en Toledo y sube hacia el norte. Junto al Sena, una abadía toca sus campanas a horas fijas, y de la escuela de la catedral
      nace la universidad: <b>París</b>.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> París se está construyendo con el mismo cuidado que Kaifeng.
      Tu partida queda guardada en las escuelas de Kaifeng, y cuando las campanas de París estén listas, este mismo reloj del dock te llevará.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Kaifeng',
    consejo: 'Junto al Sena ya suenan las campanas de París. Mientras tanto, las escuelas de Kaifeng siguen abiertas: quédate el rato que quieras.',
  },
  8: {
    a: 16,                                 // Florencia va entre París y Tenochtitlan (ORDEN_EPOCAS, docs/era16-plan.md): su id es 16 porque nació después
    listo: () => S.ganadoPa && S.abelardo === 2 && S.apr >= BALANCE.investigacionFlorencia,
    titulo: '🎨 Dos siglos, y los Alpes…',
    desde: -1257, hasta: -1470,            // del París de la Sorbona a la Florencia de Verrocchio y la bola de la linterna (años d. C.)
    cuerpo: `<p>Al otro lado de los Alpes, una ciudad de mercaderes y tejedores de lana cerró una cúpula que nadie sabía cómo
      cerrar: <b>Florencia</b>. Ahí los clientes empiezan a pagar por la mano del maestro, y si lo que vale es la destreza,
      enseñarla vale: en cada bottega, el aprendiz muele colores en la puerta y un día pinta mejor que el maestro.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Florencia se está construyendo con el mismo cuidado que París.
      Tu partida queda guardada en las escuelas de París, y cuando los talleres del Arno estén listos, este mismo reloj del dock te llevará.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en París',
    consejo: 'Al otro lado de los Alpes ya se pintan los retablos de Florencia. Mientras tanto, las escuelas de París siguen abiertas: quédate el rato que quieras.',
  },
  16: {
    a: 7,                                  // Tenochtitlan sigue a Florencia: los mismos años, del otro lado del océano (ORDEN_EPOCAS)
    listo: () => S.ganadoFl && S.vittorino === 2 && S.apr >= BALANCE.investigacionTenochtitlan,
    titulo: '🌋 Del otro lado del océano…',
    desde: -1470, hasta: -1470,            // la Florencia de Verrocchio y la Tenochtitlan de Axayácatl: los mismos años (d. C.)
    cuerpo: `<p>En esos mismos años, del otro lado del océano, en un mundo que Europa todavía no conoce, los mexicas tienen una
      ciudad sobre el agua, en un lago entre volcanes: <b>Tenochtitlan</b>. En cada barrio hay una escuela, y todos los niños van a ella.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Tenochtitlan se está construyendo con el mismo cuidado que Florencia.
      Tu partida queda guardada en los talleres de Florencia, y cuando la ciudad del lago esté lista, este mismo reloj del dock te llevará.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Florencia',
    consejo: 'En un lago entre volcanes ya se levanta Tenochtitlan. Mientras tanto, los talleres de Florencia siguen abiertos: quédate el rato que quieras.',
  },
  7: {
    a: 9,
    listo: () => S.ganadoTe && S.neza === 2 && S.apr >= BALANCE.investigacionAmsterdam,
    titulo: '🖨️ Dos siglos, y el océano de vuelta…',
    desde: -1430, hasta: -1650,            // de la Tenochtitlan de Nezahualcóyotl a la Ámsterdam de Blaeu y Comenio (años d. C.)
    cuerpo: `<p>Una máquina de Maguncia multiplica los libros (hacia 1600, en México, sale impresa la palabra antigua que
      copiaron los frailes), y en la ciudad de los canales la casa Blaeu tiene nueve prensas: <b>Ámsterdam</b>, donde en cada
      barrio hay una escuela con su cartilla.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Ámsterdam se está construyendo con el mismo cuidado que Tenochtitlan.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Tenochtitlan',
    consejo: 'En la ciudad de los canales ya giran las prensas. Mientras tanto, las escuelas del calpulli siguen abiertas: quédate el rato que quieras.',
  },
  /* YVERDON (era17-plan) va entre Ámsterdam y el futuro, y desde el 2026-10-21 tiene su mundo 3D (epocas/epoca17.js): `enViaje(17)` es
     verdadero y Ámsterdam cruza a Yverdon (esta misma entrada) y Yverdon al futuro (la 17) */
  9: enViaje(17) ? {
    a: 17,
    listo: () => S.ganadoAm && S.comenio === 2 && S.apr >= BALANCE.investigacionYverdon,
    titulo: '🌰 Pasa el siglo y medio…',
    desde: -1658, hasta: -1810,            // de la Ámsterdam del Orbis Pictus al castillo de Pestalozzi (años d. C.)
    cuerpo: `<p>La Ilustración descubre la infancia: el niño no es un adulto chico. En un castillo de los Saboya, a orillas del lago de
      Neuchâtel, Pestalozzi abre un instituto donde la lección empieza por la cosa misma: <b>Yverdon</b>.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> Yverdon se está construyendo con el mismo cuidado que Ámsterdam.
      Tu partida queda guardada en las imprentas de Ámsterdam, y cuando el castillo esté listo, este mismo reloj del dock te llevará.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Ámsterdam',
    consejo: 'Junto a un lago suizo ya se abren las salas del castillo. Mientras tanto, las imprentas de Ámsterdam siguen tirando: quédate el rato que quieras.',
  } : {
    a: 21,                                 // EL FUTURO va después de Ámsterdam (ORDEN_EPOCAS, docs/era21-plan.md): la última del viaje, en el valle del principio
    listo: () => S.ganadoAm && S.comenio === 2 && S.apr >= BALANCE.investigacionYverdon,   // si el viaje salta Yverdon, el cruce cuesta lo que costaba antes
    titulo: '🔥 Pasan casi cuatro siglos…',
    desde: -1658, hasta: -2026,            // de la Ámsterdam de Comenio a hoy (años d. C.)
    cuerpo: `<p>Entre las imprentas de Ámsterdam y hoy pasan la Ilustración, la Revolución Industrial, la escuela pública y el
      siglo XX. El viaje vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada y el círculo de piedras del fogón,
      donde hay escuela otra vez junto al fuego, y una inteligencia artificial que responde lo que se le pregunte.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> El valle de hoy se está construyendo con el mismo cuidado que Ámsterdam.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Ámsterdam',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, las imprentas de Ámsterdam siguen tirando: quédate el rato que quieras.',
  },
  /* NEW LANARK (era18-plan) va entre Yverdon y el futuro, y desde el 2026-11-16 tiene su mundo 3D (epocas/epoca18.js): `enViaje(18)`
     es verdadero y Yverdon cruza a New Lanark (esta misma entrada) y New Lanark al futuro (la 18) */
  17: enViaje(18) ? {
    a: 18,
    listo: () => S.ganadoYv && S.rousseau === 2 && S.apr >= BALANCE.investigacionNewLanark,
    titulo: '🏭 Pasan unos pocos años…',
    desde: -1810, hasta: -1816,            // del castillo de Pestalozzi a la aldea fábrica de Owen (años d. C.)
    cuerpo: `<p>Junto a las cascadas del Clyde, en Escocia, cuatro molinos de algodón movidos por el río, cientos de niños que trabajan
      y, al lado de la fábrica, una escuela nueva: <b>New Lanark</b>, la aldea de Robert Owen, el mismo que en 1818 visitará el castillo de
      Pestalozzi.</p>`,
    quedarse: 'Seguir en Yverdon',
    consejo: 'En Escocia ya suena la campana de la fábrica. Mientras tanto, el castillo sigue abierto: quédate el rato que quieras.',
  } : {
    a: 21,                                 // el futuro sigue a Yverdon (ORDEN_EPOCAS, era17-plan)
    listo: () => S.ganadoYv && S.rousseau === 2 && S.apr >= BALANCE.investigacionFuturo,
    titulo: '🔥 Pasan dos siglos…',
    desde: -1810, hasta: -2026,            // del castillo de Pestalozzi a hoy (años d. C.)
    cuerpo: `<p>Entre el castillo de Yverdon y hoy pasan la Revolución Industrial, la escuela pública y el siglo XX. El viaje vuelve al
      principio: <b>el valle de la Época 1</b>, con su cueva pintada y el círculo de piedras del fogón, donde hay escuela otra vez
      junto al fuego, y una inteligencia artificial que responde lo que se le pregunte.</p>
      <p><b>Hasta aquí llega Lumbre en 3D, por ahora.</b> El valle de hoy se está construyendo con el mismo cuidado que Yverdon.</p>
      <p>Es un demo y seguimos trabajando en su desarrollo. Cualquier cosa, puedes comunicarte conmigo.</p>`,
    quedarse: 'Seguir en Yverdon',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, el castillo sigue abierto: quédate el rato que quieras.',
  },
  /* LA EXPOSICIÓN DE PARÍS (era10-plan) va entre New Lanark y el futuro, y desde el 2026-11-29 tiene su mundo 3D (epocas/epoca10.js):
     `enViaje(10)` es verdadero y New Lanark cruza a París 1889 (esta misma entrada) y París al futuro (la 10) */
  18: enViaje(10) ? {
    a: 10,
    listo: () => S.ganadoNl && S.owen === 2 && S.apr >= BALANCE.investigacionExpo,
    titulo: '🗼 Pasan setenta años…',
    desde: -1816, hasta: -1889,            // de la aldea fábrica de Owen a la Exposición del centenario (años d. C.)
    cuerpo: `<p>En París, en el Campo de Marte, se levanta una torre de hierro de 300 metros para la Exposición Universal de 1889.
      La escuela ya no es obra de un patrón ni de una iglesia: <b>es del Estado</b>, gratuita y obligatoria en un país tras otro, y
      de la Escuela Normal salen los maestros que la llevan a todas partes.</p>`,
    quedarse: 'Seguir en New Lanark',
    consejo: 'En París ya se levanta la torre de la Exposición. Mientras tanto, la campana de New Lanark sigue sonando: quédate el rato que quieras.',
  } : {
    a: 21,                                 // el futuro sigue a New Lanark (ORDEN_EPOCAS, era18-plan)
    listo: () => S.ganadoNl && S.owen === 2 && S.apr >= BALANCE.investigacionFuturoNl,
    titulo: '🔥 Pasan dos siglos…',
    desde: -1816, hasta: -2026,            // de la aldea fábrica de New Lanark a hoy (años d. C.)
    cuerpo: `<p>Entre New Lanark y hoy pasan la escuela pública, las leyes que la hacen obligatoria y el siglo XX. El viaje vuelve al
      principio: <b>el valle de la Época 1</b>, con su cueva pintada y el círculo de piedras del fogón, donde hay escuela otra vez
      junto al fuego, y una inteligencia artificial que responde lo que se le pregunte.</p>`,
    quedarse: 'Seguir en New Lanark',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, la campana de New Lanark sigue sonando: quédate el rato que quieras.',
  },
  /* SANTINIKETAN (era11-santiniketan-plan) va entre París 1889 y el futuro, y desde el 2026-11-29 tiene su mundo 3D (epocas/epoca11.js):
     `enViaje(11)` es verdadero y París cruza a Santiniketan (esta misma entrada) y Santiniketan al futuro (la 11) */
  10: enViaje(11) ? {
    a: 11,
    listo: () => S.ganadoEx && S.sarmiento === 2 && S.apr >= BALANCE.investigacionSanti,
    titulo: '🌳 Pasan treinta y tres años…',
    desde: -1889, hasta: -1922,            // de la Exposición de París a la escuela de Tagore (años d. C.)
    cuerpo: `<p>En Bengala, a un par de horas de Calcuta en tren, un poeta saca la escuela del edificio: <b>Santiniketan</b>, la escuela de
      Rabindranath Tagore, donde las clases son bajo los árboles, en la tierra roja, y el aula no se compra: se planta.</p>`,
    quedarse: 'Seguir en París',
    consejo: 'En Bengala ya se sientan los niños bajo los árboles. Mientras tanto, la torre sigue encendida: quédate el rato que quieras.',
  } : {
    a: 21,                                 // el futuro sigue a la Exposición de París (ORDEN_EPOCAS, era10-plan)
    listo: () => S.ganadoEx && S.sarmiento === 2 && S.apr >= BALANCE.investigacionFuturoEx,
    titulo: '🔥 Pasa un siglo…',
    desde: -1889, hasta: -2026,            // de la Exposición de 1889 a hoy (años d. C.)
    cuerpo: `<p>Entre la Exposición de París y hoy pasa el siglo XX entero. El viaje vuelve al principio: <b>el valle de la Época 1</b>,
      con su cueva pintada y el círculo de piedras del fogón, donde hay escuela otra vez junto al fuego, y una inteligencia artificial
      que responde lo que se le pregunte.</p>`,
    quedarse: 'Seguir en París',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, la torre sigue encendida: quédate el rato que quieras.',
  },
  11: enViaje(12) ? {
    a: 12,                                 // Conwy sigue a Santiniketan (ORDEN_EPOCAS, era12-plan): mientras no tenga mundo 3D, la frontera lo dice y la partida sigue
    listo: () => S.ganadoSn && S.tagore === 2 && S.apr >= BALANCE.investigacionConwy,
    titulo: '🚂 Pasan diecisiete años…',
    desde: -1922, hasta: -1939,            // de la escuela de Tagore a la evacuación de 1939 (años d. C.)
    cuerpo: `<p>En Gales empieza la guerra, y las ciudades mandan a sus niños en tren a pueblos que no los conocen. En <b>Conwy</b>, al pie
      del castillo, un pueblo entero le hace sitio a una ciudad. <i>Esta época habla de la guerra y del Holocausto; no hay violencia en
      pantalla.</i></p>`,
    quedarse: 'Seguir en Santiniketan',
    consejo: 'En Gales ya llegan los trenes con los niños. Mientras tanto, la arboleda sigue creciendo: quédate el rato que quieras.',
  } : {
    a: 21,                                 // el futuro sigue a Santiniketan (ORDEN_EPOCAS, era11-santiniketan-plan)
    listo: () => S.ganadoSn && S.tagore === 2 && S.apr >= BALANCE.investigacionFuturoSn,
    titulo: '🔥 Pasa el siglo…',
    desde: -1922, hasta: -2026,            // de la escuela de Tagore a hoy (años d. C.)
    cuerpo: `<p>Entre Santiniketan y hoy pasa el resto del siglo XX. El viaje vuelve al principio: <b>el valle de la Época 1</b>, con su
      cueva pintada y el círculo de piedras del fogón, donde hay escuela otra vez junto al fuego, y una inteligencia artificial que
      responde lo que se le pregunte.</p>`,
    quedarse: 'Seguir en Santiniketan',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, la arboleda sigue creciendo: quédate el rato que quieras.',
  },
  12: enViaje(13) ? {
    a: 13,                                 // Angicos sigue a Conwy (ORDEN_EPOCAS, era13-plan); desde el 2026-11-30 tiene mundo 3D (epocas/epoca13.js) y se cruza de verdad
    listo: () => S.ganadoCw && S.isaacs === 2 && S.apr >= BALANCE.investigacionAngicos,
    titulo: '🗣️ Pasan dieciocho años…',
    desde: -1945, hasta: -1963,            // del tren de vuelta de 1945 a las 40 horas de Angicos (años d. C.)
    cuerpo: `<p>En el sertón de Brasil, estudiantes de Natal y Paulo Freire enseñan a leer a un pueblo entero en cuarenta horas, con las
      palabras de su propia vida: <b>Angicos</b>, 1963.</p>`,
    quedarse: 'Seguir en Conwy',
    consejo: 'En el sertón ya se encienden las salas de los círculos. Mientras tanto, el tren sigue saliendo del puente: quédate el rato que quieras.',
  } : {
    a: 21,                                 // el futuro sigue a Conwy (ORDEN_EPOCAS, era12-plan)
    listo: () => S.ganadoCw && S.isaacs === 2 && S.apr >= BALANCE.investigacionFuturoCw,
    titulo: '🔥 Pasa el siglo…',
    desde: -1945, hasta: -2026,            // del tren de vuelta de 1945 a hoy (años d. C.)
    cuerpo: `<p>Después de la guerra el mundo escribe que toda persona tiene derecho a la educación. El viaje vuelve al principio: <b>el
      valle de la Época 1</b>, con su cueva pintada y el círculo de piedras del fogón, donde hay escuela otra vez junto al fuego, y una
      inteligencia artificial que responde lo que se le pregunte.</p>`,
    quedarse: 'Seguir en Conwy',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, el tren sigue saliendo del puente: quédate el rato que quieras.',
  },
  13: enViaje(19) ? {
    a: 19,                                 // el MIT sigue a Angicos (ORDEN_EPOCAS, era19-plan); desde el 2026-11-30 tiene mundo 3D (epocas/epoca19.js) y se cruza de verdad
    listo: () => S.ganadoAn && S.freireAn === 2 && S.apr >= BALANCE.investigacionMit,
    titulo: '🐢 Pasan veinte años…',
    desde: -1963, hasta: -1983,            // de la hora 40 de Angicos a la sala de la tortuga (años d. C.)
    cuerpo: `<p>En Cambridge, a orillas del Charles, las máquinas entran al aula y la dan vuelta: el niño programa a la computadora, y
      el error es información. <b>El MIT</b>, y su tortuga.</p>`,
    quedarse: 'Seguir en Angicos',
    consejo: 'En Cambridge ya dibuja la tortuga. Mientras tanto, las salas de los círculos siguen encendidas: quédate el rato que quieras.',
  } : {
    a: 21,                                 // el futuro sigue a Angicos (ORDEN_EPOCAS, era13-plan)
    listo: () => S.ganadoAn && S.freireAn === 2 && S.apr >= BALANCE.investigacionFuturoAn,
    titulo: '🔥 Pasa el siglo…',
    desde: -1963, hasta: -2026,            // de la hora 40 de Angicos a hoy (años d. C.)
    cuerpo: `<p>Después de Angicos vinieron el golpe, el exilio y un mundo que siguió alfabetizando. El viaje vuelve al principio: <b>el valle
      de la Época 1</b>, con su cueva pintada y el círculo de piedras del fogón, donde hay escuela otra vez junto al fuego, y una
      inteligencia artificial que responde lo que se le pregunte.</p>`,
    quedarse: 'Seguir en Angicos',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, las salas de los círculos siguen encendidas: quédate el rato que quieras.',
  },
  19: enViaje(20) ? {
    a: 20,                                 // Montevideo sigue al MIT (ORDEN_EPOCAS, era20-plan): mientras no tenga mundo 3D, la frontera lo dice y la partida sigue
    listo: () => S.ganadoMit && S.papert === 2 && S.apr >= BALANCE.investigacionMvd,
    titulo: '🌐 Pasan unos años…',
    desde: -1993, hasta: -1995,            // del CD-ROM de 1993 a la web en el barrio de 1995, donde empieza Montevideo (era20-plan; años d. C.): Ceibal (2007) llega dentro de la época
    cuerpo: `<p>La red llega a los barrios por el cibercafé de la esquina, y después de la tortuga viene el gato. En Montevideo, junto al
      Río de la Plata, cada casa tiene algo distinto: una laptop, un celular, la tele o nada. <b>Compartir es fácil; que llegue a todos, no.</b></p>`,
    quedarse: 'Seguir en el MIT',
    consejo: 'En Montevideo ya se reparten las laptops. Mientras tanto, la tortuga sigue dibujando: quédate el rato que quieras.',
  } : {
    a: 21,                                 // el futuro sigue al MIT si el viaje salta Montevideo (ORDEN_EPOCAS, era19-plan)
    listo: () => S.ganadoMit && S.papert === 2 && S.apr >= BALANCE.investigacionFuturoMit,
    titulo: '🔥 Pasa el siglo…',
    desde: -1993, hasta: -2026,            // del CD-ROM a hoy (años d. C.)
    cuerpo: `<p>Después de la tortuga vinieron la red y las pantallas en todas partes. El viaje vuelve al principio: <b>el valle de la Época
      1</b>, con su cueva pintada y el círculo de piedras del fogón, donde hay escuela otra vez junto al fuego, y una inteligencia
      artificial que responde lo que se le pregunte.</p>`,
    quedarse: 'Seguir en el MIT',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, la tortuga sigue dibujando: quédate el rato que quieras.',
  },
  20: {
    a: 21,                                 // el futuro sigue a Montevideo, la última época histórica (ORDEN_EPOCAS, era20-plan)
    listo: () => S.ganadoMvd && S.resnick === 2 && S.apr >= BALANCE.investigacionFuturoMvd,
    titulo: '🔥 Dos años después, una máquina empezó a responder en palabras',
    desde: -2020, hasta: -2022,            // de la vuelta a clases al 30 de noviembre de 2022 (años d. C.): el cielo da pocas vueltas
    cuerpo: `<p>El 30 de noviembre de 2022 una máquina empezó a responder en palabras. La pregunta del niño de la vereda sigue escrita en su
      barra de búsqueda. El viaje vuelve al principio: <b>el valle de la Época 1</b>, con su cueva pintada y el círculo de piedras del
      fogón, donde hay escuela otra vez junto al fuego.</p>`,
    quedarse: 'Seguir en Montevideo',
    consejo: 'En el valle del principio ya se levanta la escuela, alrededor del fuego. Mientras tanto, las ventanas del barrio siguen encendidas: quédate el rato que quieras.',
  },
};

/* op.pasarDias(vueltas, ms, alTerminar, alAvanzar): el cielo da esas vueltas de día completas (juego3d.js) */
export function crearFrontera(op = {}) {
  let cruzando = false;
  for (const id of (LUMBRE.saltar || [])) if (EPOCAS[id]) console.warn(`Lumbre 3D: la época ${id} ya tiene mundo 3D (epocas/index.js), pero jugar.html todavía la salta (LUMBRE.saltar): sácala de ahí para que el viaje pase por ella`);
  if (S.frontera3d && EPOCAS[S.frontera3d]) { delete S.frontera3d; guardar(); }   // la frontera avanzó: esa época ya tiene mundo 3D
  const frente = () => { const x = CRUCES[S.era]; return x && !EPOCAS[x.a] ? x : null; };

  function llegar(x) {
    const h = document.querySelector('#gracias h2'), c = document.getElementById('gracias-cuerpo');
    h.textContent = x.titulo; c.innerHTML = x.cuerpo;
    document.getElementById('b-gracias-cerrar').textContent = x.quedarse;
    abrirGracias();
    S.frontera3d = x.a; guardar(); renderHUD();
  }

  /* EL CRUCE SE VE PASAR, siempre (2026-09-29, con Sumer en 3D): siete segundos, el cielo da seis vueltas y
     los años corren. Si la época siguiente TIENE mundo 3D, a mitad del viaje el valle se oscurece, el motor
     cruza de verdad (investigar() del 2D) y el mundo nuevo se arma bajo el velo; si no lo tiene, al final
     llega su tarjeta, no se gasta nada y la partida sigue donde estaba (la primera vez con el viaje; las
     siguientes, directo a la tarjeta). */
  const investigar0 = window.investigar;
  window.investigar = function () {
    const x = CRUCES[S.era];
    if (!x) return investigar0();
    if (!x.listo() || cruzando) return;
    const conMundo = !!EPOCAS[x.a];
    if (!conMundo && S.frontera3d === x.a) { llegar(x); return; }
    cruzando = true;
    if (typeof cerrarSuperficies === 'function') cerrarSuperficies();
    sfx.logro();
    const velo = document.createElement('div'); velo.id = 'milenios';
    velo.innerHTML = `<div class="m-titulo">${x.titulo}</div><div class="m-anio"></div>`;
    document.body.appendChild(velo);
    const anio = velo.querySelector('.m-anio');
    let cruzo = false;
    const avanzar = k => {
      const e0 = Math.min(1, k / 0.75), e = e0 * e0 * (3 - 2 * e0), paso = Math.abs(x.hasta - x.desde) < 100 ? 1 : 50, a = e0 >= 1 ? x.hasta : Math.round((x.desde + (x.hasta - x.desde) * e) / paso) * paso;   // el año llega a su valor antes de desvanecerse (los agentes leían años a medio camino)
      anio.textContent = a > 0 ? `${a.toLocaleString('es')} a. C.` : `${(-a || 1).toLocaleString('es')} d. C.`;
      velo.style.opacity = String(Math.min(1, k * 6, (1 - k) * 5));
      /* una mancha oscura y suave tras el título y los años: sobre un prado claro («Pasan dos siglos…», de Yverdon al futuro) el texto
         crema casi no se leía (jugando como Luis, 2026-10-22) */
      const mancha = 'radial-gradient(ellipse 70% 32% at 50% 50%, rgba(18, 24, 40, .62) 0%, rgba(18, 24, 40, .46) 55%, rgba(18, 24, 40, 0) 100%)';
      velo.style.background = mancha;
      if (conMundo) {                                   // el valle se apaga a mitad del viaje y renace el otro
        const oscuro = Math.max(0, 1 - Math.abs(k - 0.5) / 0.22), pleno = `rgba(12, 14, 22, ${(0.94 * oscuro).toFixed(3)})`;
        velo.style.background = `linear-gradient(${pleno}, ${pleno}), ${mancha}`;
        if (!cruzo && k >= 0.5) { cruzo = true; investigar0(); }
      }
    };
    const fin = () => { cruzando = false; velo.remove(); if (!cruzo && conMundo) investigar0(); if (!conMundo) llegar(x); };
    if (op.pasarDias) { avanzar(0); op.pasarDias(6, 7000, fin, avanzar); } else fin();
  };

  /* la consejera ya no manda al reloj una vez vista la llegada: la época nueva todavía no está */
  const consejo0 = window.consejoActual;
  window.consejoActual = function () {
    const c = consejo0(), x = frente();
    if (c && x && S.frontera3d === x.a && c.g && c.g.chip === 'chip-inv') return { f: c.f, t: x.consejo, g: null };
    return c;
  };

  return { frente, get cruzando() { return cruzando; } };
}
