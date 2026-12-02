/* ============================================================
   09p-conwy
   Época 12 (la radio y la Segunda Guerra Mundial, 1930-1948, vista desde Conwy, en la costa norte de Gales, desde septiembre de
   1939; docs/era12-plan.md; en el viaje va entre Santiniketan y el futuro: ORDEN_TODAS en 01-balance): la geometría que
   comparten el motor y Lumbre 3D, y los datos del gesto, HACER SITIO («¿Dónde vivirá?», nunca «asignar»).
   EL TABLERO: el A de la hoja `juego3d/bocetos/conwy.html` (`juego3d/src/conwy/tablero.js`, `TABLEROS.A`), elegido: 16 × 16
   baldosas, x e y de 2 a 18 (la y del motor es la z del 3D); la cámara mira desde +x +y. El castillo de Eduardo I a lo largo
   del borde izquierdo del fondo, el estuario detrás con los dos puentes, la vía que baja del puente tubular a la estación, el
   pueblo bajando hacia la cámara: la escuela, la capilla y la granja arriba, el correo y la radio, la sala del pueblo y las
   nueve casas que reciben en tres calles. Las anclas son las de la hoja (sus «Aquí: … en (x, z)»). 1 = una baldosa.
   ============================================================ */
const CASTILLO_CW = { x: 4.0, y: 5.6, x0: 1.9, x1: 6.1, y0: 2.0, y1: 10.7, alto: 3.3 };   // el héroe sobre su roca (no se camina); rótulo en (5,9, 6,0)
const ROTULO_CASTILLO_CW = { x: 5.9, y: 6.0 };
const TUBULAR_CW = { x: 6.6, y: 1.9 };                            // el portal del puente tubular: por ahí entra el tren
const VIA_CW = [6.25, 6.99];                                      // las dos vías (x), del portal al borde del frente
const ESTACION_CW = { x: 4.84, y: 12.6 };                         // 118 · la estación (la evacuación), rótulo en (5,4, 13,9)
const ANDEN_CW = { x: 5.5, y: 11.7 };                             // el andén: donde bajan los niños de cada tren
const ESCUELA_CW = { x: 10.0, y: 4.0, rx: 10.0, ry: 5.6 };        // 119 · la escuela (el turno doble), con su antena (117)
const CAPILLA_CW = { x: 13.35, y: 4.05, rx: 13.4, ry: 5.3 };      // la capilla galesa: su sacristía es el aula de la etapa 2 del turno doble
const GRANJA_CW = { x: 16.2, y: 4.45, rx: 16.3, ry: 5.7 };        // 121 · la granja de la ladera (entrenar a millones: la filmina y el tractor)
const CORREOS_CW = { x: 14.2, y: 8.4, rx: 13.9, ry: 9.1 };        // 120 · el correo (lo que dicen los niños: sus cartas)
const RADIO_CW = { x: 16.75, y: 7.95, rx: 16.9, ry: 8.8 };        // 117 · la casa de la radio (la radio escolar)
const SECRETO_CW = { x: 17.1, y: 6.9 };                           // el secreto: la radio sola, de noche en invierno, habla en polaco
const HORSA_CW = { x: 10.6, y: 6.5 };                             // 122 · la barraca HORSA (la secundaria para todos), entre la escuela y la sala (conwy/lugares.js)
const SALA_CW = { x: 9.9, y: 8.2, rx: 9.2, ry: 9.6 };             // la sala del pueblo: ¿dónde vivirá? (el modal #alojar)
const READING_CW = { x: 9.9, y: 10.05 };                          // Lady Reading, la consejera, ante la sala
const ESPERA_ISAACS_CW = { x: 17.25, y: 10.55 };                  // Susan Isaacs llega por la calle mayor, desde el borde derecho
const LUGAR_ISAACS_CW = { x: 11.0, y: 10.2 };                     // donde se queda, recibida: junto a la sala
const GWRYCH_CW = { x: 14.7, y: 2.75 };                           // los jóvenes de Gwrych: por el camino de la costa (y ≈ 2,75) a la granja
const BUZON_CW = { x: 8.05, y: 17.25 };                           // el buzón rojo: las cartas (el material)
const HERENCIA_CW = { x: 8.75, y: 6.3 };                          // el estante de la herencia
const MURALLA_CW = [[2.25, 15.35], [5.45, 15.35]];
const HOGARES_CW = [[8.6, 12.2], [11.2, 12.4], [14.6, 12.3], [11.4, 14.7], [14.8, 17.2]];
/* LAS NUEVE CASAS QUE RECIBEN (la hoja: tipo, centro y puerta, en tres calles). Lo que ofrece cada una (hasta tres iconos) y
   sus camas (🐉 se habla galés: el dragón de la bandera; 🇬🇧 se habla inglés). La tienda es «la casa grande»: muchas camas y poca gente para tantos niños. La granja y la casa galesa hablan
   galés (no calzan con el niño que habla solo inglés) */
const CASAS_CW = [
  { k: 'libros1', tipo: 'libros', x: 9.6, y: 11.45, px: 9.6, py: 12.0 },
  { k: 'granja1', tipo: 'granja', x: 12.9, y: 11.45, px: 13.1, py: 12.0 },
  { k: 'galesa1', tipo: 'galesa', x: 16.2, y: 11.45, px: 16.2, py: 12.0 },
  { k: 'hermanos1', tipo: 'hermanos', x: 9.4, y: 13.95, px: 9.4, py: 14.5 },
  { k: 'tienda', tipo: 'tienda', x: 13.4, y: 13.95, px: 13.6, py: 14.5 },
  { k: 'libros2', tipo: 'libros', x: 16.4, y: 13.95, px: 16.4, py: 14.5 },
  { k: 'galesa2', tipo: 'galesa', x: 9.5, y: 16.45, px: 9.5, py: 17.0 },
  { k: 'granja2', tipo: 'granja', x: 12.8, y: 16.45, px: 13.0, py: 17.0 },
  { k: 'hermanos2', tipo: 'hermanos', x: 15.9, y: 16.45, px: 15.9, py: 17.0 }
];
const TIPO_CASA_CW = {
  granja: { n: 'la granja', ic: ['🐄', '🐉'], camas: 1, ofrece: ['campo', 'gales'], dice: 'el campo, los animales; se habla galés' },
  libros: { n: 'la casa de los libros', ic: ['📖', '🇬🇧'], camas: 1, ofrece: ['libros', 'ingles'], dice: 'estantes llenos y alguien que lee con él; se habla inglés' },
  galesa: { n: 'la casa galesa', ic: ['🐉', '🫖'], camas: 2, ofrece: ['gales'], dice: '«Croeso»: una familia que recibe con los brazos abiertos; se habla galés' },
  hermanos: { n: 'la casa con sitio para hermanos', ic: ['👫', '🇬🇧'], camas: 2, ofrece: ['juntos', 'ingles'], dice: 'dos camas en el mismo cuarto; se habla inglés' },
  tienda: { n: 'la casa grande de la tienda', ic: ['🛒', '🇬🇧'], camas: 3, ofrece: ['ingles'], dice: 'muchas camas sobre la tienda y poca gente para tantos niños: con uno está bien; con dos o más, cada uno extraña; se habla inglés' }
};
/* LO QUE NECESITA CADA NIÑO (uno o dos iconos) y lo que calza */
const NECESIDADES_CW = {
  hermanos: { ic: '👫', n: 'viene con su hermana o hermano', calza: 'juntos' },
  campo: { ic: '🐄', n: 'nunca vio el campo', calza: 'campo' },
  lee: { ic: '📖', n: 'todavía no lee bien', calza: 'libros' },
  ingles: { ic: '🗣️', n: 'habla solo inglés', calza: 'ingles' }
};
/* EL DESEO, lo que el niño mismo dice (con Susan Isaacs se pregunta; se ve al tocar su tarjeta, no en la tarjeta) */
const DESEOS_CW = [
  { k: 'granja', n: 'quiere aprender a ordeñar' },
  { k: 'libros', n: 'quiere que alguien le lea de noche' },
  { k: 'hermanos', n: 'no quiere dormir solo' },
  { k: 'tienda', n: 'extraña el ruido de su calle' },
  { k: 'galesa', n: 'quiere aprender a decir «gracias» en galés' }
];
/* LOS NOMBRES: cada niño con su género (f/m, alternados), y ninguno se repite en la partida (`nuevoNinoCw` los toma en orden con
   `S.nomCw`: 7 y 30 son coprimos, así que las primeras treinta tomas son todas distintas; un tren entero trae unas veinte) */
const NOMBRES_CW = [['Joan', 'f'], ['Billy', 'm'], ['Margaret', 'f'], ['Tommy', 'm'], ['Doreen', 'f'], ['Ronnie', 'm'], ['Patricia', 'f'], ['Kenneth', 'm'], ['Sheila', 'f'], ['Albert', 'm'],
  ['Irene', 'f'], ['Frank', 'm'], ['Jean', 'f'], ['Harold', 'm'], ['Betty', 'f'], ['Stanley', 'm'], ['Maureen', 'f'], ['Eric', 'm'], ['Audrey', 'f'], ['Dennis', 'm'],
  ['Brenda', 'f'], ['Jimmy', 'm'], ['Mavis', 'f'], ['Alfie', 'm'], ['Peggy', 'f'], ['George', 'm'], ['Vera', 'f'], ['Arthur', 'm'], ['Edna', 'f'], ['Norman', 'm']];
/* LA CONCORDANCIA: cada niño con su género, los hermanos en plural (masculino si uno es varón). Una sola fuente para todo texto */
function nomCw(x) { return x.par ? `${x.nom} y ${x.nom2}` : x.nom; }
function plCw(x) { return !!x.par; }
function fCw(x) { return x.par ? x.g === 'f' && x.g2 === 'f' : x.g === 'f'; }
function oCw(x, raiz) { return raiz + (fCw(x) ? 'a' : 'o') + (plCw(x) ? 's' : ''); }   // oCw(x, 'recibid') → recibida, recibidos…
function vCw(x, sing, plur) { return plCw(x) ? plur : sing; }
function loCw(x) { return (fCw(x) ? 'la' : 'lo') + (plCw(x) ? 's' : ''); }
function suHermanoCw(x) { return x.g2 === 'f' ? `su hermana ${x.nom2}` : `su hermano ${x.nom2}`; }   // el que viene con él (en la tarjeta de hermanos)
/* LAS CARTAS DEL AÑO: una vez por año llega una al pueblo (en vez del aviso de cada estación). Ninguna habla de plata */
const CARTAS_ANO_CW = {
  1940: '✉️ <b>Llega una carta de Liverpool, 1940.</b> Una madre escribe que su hijo le contó que en Conwy hay vacas de verdad, y le pide a la familia que lo recibió que no lo deje subirse al toro.',
  1941: '✉️ <b>Llega una carta de la escuela de Liverpool, 1941.</b> Los que se quedaron en la ciudad mandan dibujos del puerto; piden que les manden dibujos del castillo.',
  1942: '✉️ <b>Llega una carta, 1942.</b> Un padre que está lejos escribe a su hija a la casa del pueblo: que haga caso, que estudie, que en Navidad le manda una postal.',
  1943: '✉️ <b>Llega una carta, 1943.</b> Una niña que volvió a Liverpool le escribe a su familia de Conwy en galés, con dos faltas, y firma «diolch»: gracias.',
  1944: '✉️ <b>Llega una carta del condado, 1944.</b> Con la ley nueva, los que cumplan once años seguirán en la escuela: la secundaria será gratis para todos.',
  1945: '✉️ <b>Llega una carta, 1945.</b> La guerra termina y el tren de vuelta saldrá pronto. Algunas familias de Liverpool preguntan si sus hijos pueden quedarse hasta terminar el año escolar.'
};
/* LA LEYENDA de los iconos del modal (#alojar): una línea chica bajo las casas */
const LEYENDA_CW = '🐄 el campo · 📖 libros · 🗣️ solo inglés · 🇬🇧 se habla inglés · 🐉 se habla galés · 🫖 una familia galesa que recibe con los brazos abiertos · 👫 sitio para hermanos · 🛒 la casa grande, sobre la tienda';
/* los trenes: cuántas tarjetas trae cada uno (una tarjeta de hermanos son dos niños). La segunda ola llega con los bombardeos de
   Liverpool de mayo de 1941 (solo como el tren que la trae) */
const TRENES_CW = [4, 3, 3, 3, 2];
/* LO QUE NECESITA CADA TARJETA, tren por tren (tercera ronda: la escasez desde el primer tren). Cada tren trae más niños que casas que
   les calcen: tres que necesitan libros para dos casas de libros; uno que nunca vio el campo y habla solo inglés (la granja habla galés);
   el que necesita libros cuando ya no quedan. Una tarjeta de hermanos son dos niños */
const NECES_TRENES_CW = [
  [['lee'], ['lee', 'ingles'], ['hermanos', 'ingles'], ['lee']],
  [['campo'], ['campo', 'ingles'], ['ingles']],
  [['hermanos'], [], ['lee']],
  [['campo'], ['hermanos', 'campo'], ['lee', 'ingles']],
  [[], ['ingles']]
];
const FICHA_RADIO_SECRETO_CW = { emoji: '📻', titulo: 'La radio escolar, sola', rol: 'una noche del oscurecimiento', linea: 'El dial encendido en el aula vacía. La voz habla en una lengua que nadie del pueblo entiende.' };
function enCastilloCw(x, y, m = 0) { const C = CASTILLO_CW; return x > C.x0 - m && x < C.x1 + m && y > C.y0 - m && y < C.y1 + m; }
function enCasaCw(x, y, m = 0) { return CASAS_CW.some(c => Math.abs(x - c.x) < 0.75 + m && Math.abs(y - c.y) < 0.55 + m); }
