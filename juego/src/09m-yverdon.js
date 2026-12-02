/* ============================================================
   09m-yverdon
   Época 17 (Yverdon hacia 1810, docs/era17-plan.md; en el viaje va entre Ámsterdam y el futuro: ORDEN_EPOCAS en
   01-balance): la geometría del mundo que comparten el motor y Lumbre 3D. El 3D la ESPEJARÁ en
   juego3d/src/yverdon/lugares.js (cuando exista epoca17.js).
   EL TABLERO ELEGIDO (la hoja de bocetos, «AAAAB», 2026-10-21): B, «el lago al frente, el castillo en la esquina»
   (juego3d/src/yverdon/tablero.js, TABLEROS.lago, su línea `motor`). El castillo de los Saboya en la esquina del fondo,
   con su puerta del oeste hacia la plaza; a su lado, la plaza con el ayuntamiento, el logis del instituto de niñas y el
   templo; al frente, el lago de Neuchâtel con su muelle y sus juncos; a la derecha, la colina de los castaños, por donde
   sale el paseo; al fondo, detrás del borde de y = 2, el Jura. Brújula: el norte es +y (adelante a la izquierda) y el
   oeste +x. Orientación (para la cámara, que mira desde +x +y): el fondo es la esquina de x + y chicas. 1 = una baldosa
   (8 m, como en la hoja).
   ============================================================ */
/* EL HÉROE: el castillo (el «carré savoyard» de Pedro II de Saboya, desde 1259), girado como su opción A: la huella no se
   camina. La PUERTA del oeste mira a +x, a la plaza: ahí llegan los niños con su cosa y se arma la lección; la del norte,
   a +y, hacia el lago */
const CASTILLO_YV = { x: 5.2, y: 6.3, x0: 2.5, x1: 7.4, y0: 3.2, y1: 8.95 };
const PUERTA_YV = { x: 7.55, y: 6.05 };                            // la puerta del oeste, sobre la plaza
const PUERTA_N_YV = { x: 5.95, y: 8.9 };                           // la del norte, hacia el lago
const CESTA_YV = { x: 8.7, y: 6.4 };                               // la cesta de las cosas del paseo, junto a la puerta
/* LA PLAZA (el suelo libre de la gente): tres rectángulos, el de la puerta, el del centro y el que baja hacia el lago */
const PLAZA_YV = [[7.3, 17.7, 5.45, 8.0], [7.3, 15.8, 8.0, 10.4], [3.3, 7.3, 9.4, 11.0]];
const AYUNTAMIENTO_YV = { x: 9.72, y: 5.35 };                      // el ayuntamiento (hacia 1770), con su frente a la plaza
const LOGIS_YV = { x: 12.76, y: 5.05 };                            // el logis del Aigle royal: el instituto de niñas
const TEMPLO_YV = { x: 15.8, y: 5.95 };                            // el templo (1757)
/* EL LAGO de Neuchâtel, el de 1810 (2,5 m más alto que hoy, antes de la corrección de las aguas del Jura): su orilla, por
   puntos; el agua es lo que queda adentro (más y que la orilla) */
const LAGO_YV = [[1.0, 13.7], [5.5, 13.9], [9.5, 14.55], [13.2, 15.6], [16.0, 16.5], [19.0, 17.2], [19, 20], [1, 20]];
const MUELLE_YV = { x: 7.55, y: 14.75, largo: 1.7 };               // el muelle de las barcas: se camina
const COLINA_YV = { x: 18.2, y: 13.6, rx: 3.8, ry: 4.8, H: 1.2 };   // la colina de los castaños, a la derecha: por ahí sale el paseo
/* los caminos: el que baja de la plaza a la orilla y el del paseo, que sube a la colina */
const CAMINO_LAGO_YV = [[7.6, 9.6], [6.6, 11.2], [6.9, 13.0], [7.2, 13.9]];
const CAMINO_PASEO_YV = [[14.4, 10.3], [15.4, 11.4], [16.2, 12.6], [16.6, 13.8]];
/* las anclas de los seis saberes (de la hoja, tablero B): el Emilio en una casa de la villa, junto a la plaza; el castillo
   en su puerta; el paseo al pie del camino de la colina; el ABC de la intuición al pie del castillo, del lado del lago; el
   instituto de niñas delante del logis, y el seminario de maestros junto a la orilla */
const EMILIO_YV = { x: 3.65, y: 10.6 };                            // 99 · el Emilio
const ANCLA_CASTILLO_YV = { x: 8.05, y: 6.35 };                    // 100 · el castillo: delante de su puerta
const PASEO_YV = { x: 15.0, y: 10.8 };                             // 101 · el paseo
const ABC_YV = { x: 6.0, y: 9.75 };                                // 102 · el ABC de la intuición
const NINAS_YV = { x: 12.76, y: 5.55 };                            // 103 · el instituto de niñas
const SEMINARIO_YV = { x: 10.0, y: 13.55 };                        // 104 · el seminario de maestros
/* donde nacen las cosas del paseo (la querencia del material): la orilla, junto a la casilla de los pescadores, y el
   camino de la colina, bajo los castaños */
const COSAS_ORILLA_YV = { x: 5.9, y: 13.2, r: 0.7 };
const COSAS_COLINA_YV = { x: 16.6, y: 12.2, r: 0.9 };
const ESPERA_ROUSSEAU_YV = { x: 14.6, y: 10.7 };                   // Rousseau llega, como llega una herencia, por el camino del paseo
const LUGAR_ROUSSEAU_YV = { x: 16.2, y: 11.7 };                    // donde se queda, recibido: en el camino de la colina
const TORRE_YV = { x: 3.6, y: 4.6 };                               // la torre del fondo del castillo: el secreto (una noche de invierno)
/* las puertas de las casas: adonde se va de noche (las casas las pone el 3D) */
const HOGARES_YV = [[3.3, 10.55], [3.3, 12.0], [9.9, 13.25], [14.35, 13.5], [15.3, 15.4], [12.0, 12.3]];
function distPoliYv(P, x, y) {
  let d = 1e9;
  for (let i = 0; i < P.length; i++) {
    const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L)) : 0;
    d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t));
  }
  return d;
}
function dentroYv(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
/* la distancia a la orilla del lago: positiva adentro del agua */
function distLagoYv(x, y) { const d = distPoliYv(LAGO_YV, x, y); return dentroYv(LAGO_YV, x, y) ? d : -d; }
function enMuelleYv(x, y) { return Math.abs(x - MUELLE_YV.x) < 0.25 && y > MUELLE_YV.y - MUELLE_YV.largo / 2 - 0.3 && y < MUELLE_YV.y + MUELLE_YV.largo / 2; }
function enAguaYv(x, y, m = 0) { return distLagoYv(x, y) > -m && !enMuelleYv(x, y); }
function enCastilloYv(x, y, m = 0) { return x > CASTILLO_YV.x0 - m && x < CASTILLO_YV.x1 + m && y > CASTILLO_YV.y0 - m && y < CASTILLO_YV.y1 + m; }
function enPlazaYv(x, y, m = 0) { return PLAZA_YV.some(([x0, x1, y0, y1]) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m); }
function enColinaYv(x, y, m = 0) { const u = (x - COLINA_YV.x) / (COLINA_YV.rx + m), v = (y - COLINA_YV.y) / (COLINA_YV.ry + m); return u * u + v * v < 1; }
/* los edificios de la plaza (el ayuntamiento, el logis y el templo, con su frente a +y): no se pisan */
function enEdificioYv(x, y, m = 0) { return [AYUNTAMIENTO_YV, LOGIS_YV, TEMPLO_YV].some(E => Math.abs(x - E.x) < 0.95 + m && y > E.y - 1.7 - m && y < E.y + 0.1 + m); }

/* EL GESTO (era17-plan): LA LECCIÓN DE COSAS. Las reglas viven en 14-reglas (el bloque de Yverdon, al final); aquí, sus
   datos, como PARTES_FL y ENCARGOS_FL en 09l-florencia.
   LOS PASOS: la lección se arma con tres, en orden. Empezar por la cosa (mirarla o tocarla); después lo que esa cosa
   enseña (el número: contarla; la forma: dibujarla); al final, la palabra (nombrarla). Pestalozzi lo escribió así en
   «Cómo enseña Gertrudis a sus hijos» (1801): número, forma y palabra, y todo empieza por mirar (la Anschauung). */
const PASOS_YV = {
  mirar: { k: 'mirar', ic: '👁️', n: 'Mirar', g: 'cosa' },
  tocar: { k: 'tocar', ic: '✋', n: 'Tocar', g: 'cosa' },
  contar: { k: 'contar', ic: '🔢', n: 'Contar', g: 'medio' },
  dibujar: { k: 'dibujar', ic: '✏️', n: 'Dibujar', g: 'medio' },
  nombrar: { k: 'nombrar', ic: '🗣️', n: 'Nombrar', g: 'palabra' }
};
const ORDEN_PASOS_YV = ['mirar', 'tocar', 'contar', 'dibujar', 'nombrar'];
/* LAS COSAS DEL PASEO. `medio`: lo que la cosa enseña (lo que tiene número se cuenta; lo que tiene forma se dibuja); la
   ficha lo dice, con un número o con una forma. `primero`: cómo la empieza un niño solo (con Rousseau). `palabras`: su
   nombre en las lenguas de los niños (el momento de las tres lenguas) */
const COSAS_YV = {
  castana: { k: 'castana', n: 'la castaña', ic: '🌰', que: 'una rama con tres erizos y cinco castañas', medio: 'contar', primero: 'tocar',
    palabras: { de: 'die Kastanie', fr: 'la châtaigne', es: 'la castaña' } },
  hoja: { k: 'hoja', n: 'la hoja', ic: '🍁', que: 'una hoja grande de plátano de sombra, con sus nervios abiertos como una mano', medio: 'dibujar', primero: 'mirar',
    palabras: { de: 'das Blatt', fr: 'la feuille', es: 'la hoja' } },
  piedra: { k: 'piedra', n: 'las piedras', pl: true, ic: '🪨', que: 'tres piedras lisas de la orilla, una chica, una mediana y una grande', medio: 'contar', primero: 'tocar',
    palabras: { de: 'der Stein', fr: 'la pierre', es: 'la piedra' } },
  caracol: { k: 'caracol', n: 'el caracol', ic: '🐌', que: 'una concha vacía de caracol, con su espiral', medio: 'dibujar', primero: 'mirar',
    palabras: { de: 'die Schnecke', fr: 'l\'escargot', es: 'el caracol' } },
  pluma: { k: 'pluma', n: 'la pluma', ic: '🪶', que: 'una pluma de garza de los juncos, con la forma de su eje y sus barbas', medio: 'dibujar', primero: 'mirar',
    palabras: { de: 'die Feder', fr: 'la plume', es: 'la pluma' } },
  manzana: { k: 'manzana', n: 'la manzana', ic: '🍎', que: 'una manzana partida por la mitad, con cinco semillas adentro', medio: 'contar', primero: 'tocar',
    palabras: { de: 'der Apfel', fr: 'la pomme', es: 'la manzana' } },
  flor: { k: 'flor', n: 'la flor', ic: '🌼', que: 'una flor del prado con sus cinco pétalos', medio: 'contar', primero: 'mirar',
    palabras: { de: 'die Blume', fr: 'la fleur', es: 'la flor' } }
};
/* la concordancia de la cosa (`pl`: son varias, «las piedras»): «se cuenta» / «se cuentan», «la contó» / «las contó» */
const cosaYv = (C, sg, pl) => C && C.pl ? pl : sg;
const loYv = C => C && C.pl ? 'las' : 'la';
/* lo que trae el paseo en cada estación (primavera, verano, otoño, invierno), por turno: la mitad se cuenta y la mitad se
   dibuja, para que el paso del medio sea una elección de verdad */
const COSAS_ESTACION_YV = [['flor', 'caracol', 'piedra', 'pluma'], ['piedra', 'hoja', 'flor', 'pluma'], ['castana', 'hoja', 'manzana', 'caracol'], ['castana', 'pluma', 'piedra', 'hoja']];
/* LOS NIÑOS: venían de Suiza, de los Estados alemanes, de Francia y de España (en 1825, de los cuatro que se fueron con
   Pestalozzi al cerrar, dos eran españoles: Dias y Blind, Cahiers Pestalozzi 8, 2024); los maestros hablaban alemán en una
   ciudad que hablaba francés, y se enseñaban las dos lenguas. Los nombres son de la época; ninguno es un personaje real.
   `l`: su lengua; las niñas llegan con el instituto de niñas */
const LENGUAS_YV = { de: 'alemán', fr: 'francés', es: 'español' };
const NINOS_YV = [['Hans', 'de'], ['Louis', 'fr'], ['José', 'es'], ['Jakob', 'de'], ['Henri', 'fr'], ['Konrad', 'de'], ['Manuel', 'es'], ['Auguste', 'fr'],
  ['Heinrich', 'de'], ['Frédéric', 'fr'], ['Ulrich', 'de'], ['Francisco', 'es'], ['Charles', 'fr'], ['Gottlieb', 'de'], ['Jean-Pierre', 'fr'], ['Matthias', 'de']];
const NINAS_YV_N = [['Anna', 'de'], ['Marie', 'fr'], ['Elisabeth', 'de'], ['Louise', 'fr'], ['Henriette', 'fr'], ['Verena', 'de'], ['Julie', 'fr'], ['Sophie', 'fr']];
/* LOS VISITANTES: llegan por lo bien que se enseña (`en`: las lecciones enteras que hacen falta), miran una lección y se
   van a fundar lo suyo. No es otro gesto: es lo que pasa cuando el gesto sale bien */
const VISITANTES_YV = [
  { k: 'froebel', n: 'Friedrich Fröbel', ic: '🧸', año: 1808, en: 6 },
  { k: 'prusia', n: 'los maestros que manda Prusia', ic: '🎓', año: 1809, en: 16, pl: true },
  { k: 'owen', n: 'Robert Owen', ic: '🏭', año: 1818, en: 30 }
];
