/* ============================================================
   09s-montevideo
   Época 20 (la red y la pandemia, 1995-2020, vista desde Montevideo; docs/era20-plan.md; en el viaje va entre el MIT y el
   futuro, y es la ÚLTIMA época histórica: ORDEN_TODAS en 01-balance): la geometría que comparten el motor y Lumbre 3D, y los
   datos del gesto, QUE LLEGUE A TODOS.
   EL TABLERO: el A de la hoja `juego3d/bocetos/montevideo.html` (`juego3d/src/montevideo/tablero.js`, `TABLEROS.A`), elegido:
   el barrio en primer plano con la escuela al centro de su hilera; detrás, la avenida de los saberes; al fondo, en la esquina,
   el Palacio Salvo sobre su plaza, y la rambla que da la vuelta por los dos bordes del fondo, con el río detrás. Las anclas son
   las de la hoja (x y z del tablero; la y del motor es la z). 1 = una baldosa. EL BARRIO (`BARRIO_MVD`) es el `BARRIO` de la
   hoja, en el mismo marco: la escuela en `BARRIO_MVD.x, y` (rotación 0), y cada casa en su sitio local; el modal #red usa la
   misma disposición, así que la casa de la esquina del modal es la de la esquina del tablero.
   ============================================================ */
const SALVO_MVD = { x: 6.6, y: 5.15, w: 2.6, d: 2.2 };              // el Palacio Salvo (1928): el héroe (no se camina)
const PLAZA_MVD = { x: 6.6, y: 7.9 };                               // la plaza Independencia
const CIBER_MVD = { x: 16.0, y: 14.55 };                            // 135 · el cibercafé de la esquina (la web en el barrio)
const ESCUELA_MVD = { x: 11.35, y: 12.6 };                          // 136 · la escuela con su antena (Ceibal): abre el modal #red
const BIBLIO_MVD = { x: 9.6, y: 7.35 };                             // 137 · la biblioteca (Wikipedia)
const WIFI_MVD = { x: 15.3, y: 7.1 };                               // 138 · la plaza con wifi (Scratch y el remix)
const ESTUDIO_MVD = { x: 12.1, y: 8.15 };                           // 139 · la casa que será estudio (la escuela en casa)
const VUELTA_MVD = { x: 10.4, y: 14.6 };                            // 140 · la calle que baja de la puerta de la escuela (la vuelta)
const HERENCIA_MVD = { x: 15.75, y: 7.35 };                         // Resnick, como herencia: el árbol de los remixes
const BRECHNER_MVD = { x: 11.65, y: 12.4 };                         // Miguel Brechner, el consejero hasta el cierre de las escuelas
const MAESTRA_MVD = { x: 7.8, y: 15.9 };                            // Inés, la maestra del barrio, desde el cierre
const CASAS_MVD = { x: 7.55, y: 13.6 };                             // el rótulo del gesto: las 12 casas
const CIERRE_MVD = { x: 9.6, y: 13.03 };                            // el niño en el cordón con su XO: la pregunta del cierre
const SECRETO_MVD = { x: 1.76, y: 9.6 };                            // las ofrendas a Iemanjá: el altar de atrás, en la playa de la rambla de la izquierda (el secreto)
const MATERIAL_MVD = { x: 11.3, y: 12.9 };                          // los datos: la vereda de la escuela (también el cibercafé y la plaza)
const ESPERA_RESNICK_MVD = { x: 15.3, y: 9.25 };                    // Resnick llega por la avenida de los saberes
const LUGAR_RESNICK_MVD = { x: 15.0, y: 7.9 };                      // y se queda junto a la plaza con wifi
const FICHA_MONUMENTO_IEMANJA_MVD = { emoji: '🐚', titulo: 'El monumento a Iemanjá', rol: 'en la rambla, desde 1994', linea: 'De bronce, frente a la playa. Lo impulsó el movimiento afroumbandista y se inauguró en 1994; cada 2 de febrero la fiesta se arma en la playa de enfrente.' };
const FICHA_IEMANJA_MVD = { emoji: '🌊', titulo: 'La playa de la rambla', rol: 'una tarde de verano', linea: 'Gente de blanco en la arena, velas, flores, sandías y tambores; ya de noche, las ofrendas del 2 de febrero se van al agua en barquitos con velas.' };
function enSalvoMvd(x, y, m = 0) { const D = SALVO_MVD; return Math.abs(x - D.x) < D.w / 2 + m && Math.abs(y - D.y) < D.d / 2 + m; }
function enRioMvd(x, y) { return x < 3.1 || y < 3.1; }   // el Río de la Plata, detrás de la rambla de los dos bordes del fondo

/* EL BARRIO DEL GESTO (el `BARRIO` de la hoja): doce casas en tres hileras; la escuela al centro de la de atrás */
const BARRIO_MVD = {
  x: 10.4, y: 11.55,
  casas: [
    { id: 'A1', p: [-3.05, 0] }, { id: 'A2', p: [-2.05, 0] }, { id: 'A3', p: [2.05, 0] }, { id: 'A4', p: [3.05, 0] },
    { id: 'B1', p: [-4.35, 3] }, { id: 'B2', p: [-3.35, 3] }, { id: 'B3', p: [-2.35, 3] }, { id: 'B4', p: [-1.35, 3] },
    { id: 'C1', p: [1.35, 3] }, { id: 'C2', p: [2.35, 3] }, { id: 'C3', p: [3.35, 3] }, { id: 'C4', p: [4.35, 3] },
  ],
  grupo: 'C2', orilla: ['A1', 'A4', 'B1', 'C4'],
  /* las líneas (quién le pasa a quién) y con qué saber aparece cada una: las once de la hoja, sin cruces */
  lineas: [
    { a: 'A1', b: 'A2', desde: 0 }, { a: 'B3', b: 'B4', desde: 0 }, { a: 'C2', b: 'C3', desde: 0 },                       // las de 1995: hermanos y vecinos
    { a: 'A2', b: 'B3', desde: 136 }, { a: 'A3', b: 'C2', desde: 136 }, { a: 'C1', b: 'C2', desde: 136 }, { a: 'B2', b: 'B3', desde: 136 },   // el grupo de la clase (Ceibal)
    { a: 'B4', b: 'C1', desde: 137 }, { a: 'A3', b: 'A4', desde: 137 },                                                     // Wikipedia une casas que no se hablaban
    { a: 'B1', b: 'B2', desde: 138 }, { a: 'C3', b: 'C4', desde: 138 },                                                     // Scratch y la galería
  ],
  /* la conexión de cada casa en cada momento (la hoja: llegada, media, 2020) */
  conexion: {
    llegada: { A1: 'tele', A2: 'radio', A3: 'tele', A4: 'nada', B1: 'nada', B2: 'tele', B3: 'radio', B4: 'tele', C1: 'tele', C2: 'celular', C3: 'radio', C4: 'nada' },
    ceibal: { A1: 'tele', A2: 'laptop', A3: 'tele', A4: 'nada', B1: 'nada', B2: 'tele', B3: 'laptop', B4: 'tele', C1: 'tele', C2: 'laptop', C3: 'radio', C4: 'nada' },
    media: { A1: 'tele', A2: 'laptop', A3: 'laptop', A4: 'celular', B1: 'nada', B2: 'compartido', B3: 'laptop', B4: 'laptop', C1: 'laptop', C2: 'laptop', C3: 'celular', C4: 'radio' },
    y2020: { A1: 'tele', A2: 'laptop', A3: 'laptop', A4: 'laptop', B1: 'nada', B2: 'compartido', B3: 'laptop', B4: 'laptop', C1: 'laptop', C2: 'laptop', C3: 'celular', C4: 'tele' },
  },
};
function casaMvdXY(id) { const c = BARRIO_MVD.casas.find(c => c.id === id); return { x: BARRIO_MVD.x + c.p[0], y: BARRIO_MVD.y + c.p[1] }; }   // la puerta de cada casa en el tablero
const ICONO_CON_MVD = { laptop: '💻', celular: '📱', compartido: '📱', tele: '📺', radio: '📻', nada: '🚪' };
/* LO QUE MANDA LA MAESTRA, en orden (se repite): una lección, un proyecto, una tarea; con Scratch, algunos proyectos piden 💻, y una
   tarea o un mapa para completar no van por la tele ni la radio (hay que escribirlos: el papel o la laptop) */
const ENVIOS_MVD = [
  { k: 'leccion', n: 'una lección', ic: '📘' }, { k: 'tarea', n: 'una tarea', ic: '✏️', papel: true }, { k: 'cuento', n: 'un cuento para leer', ic: '📖' },
  { k: 'proyecto', n: 'un proyecto de Scratch', ic: '🐱', laptop: true }, { k: 'leccion', n: 'una lección', ic: '📘' }, { k: 'video', n: 'un video de la maestra', ic: '🎬' },
  { k: 'tarea', n: 'una tarea', ic: '✏️', papel: true }, { k: 'mapa', n: 'un mapa para completar', ic: '🗺️', papel: true }, { k: 'proyecto', n: 'un proyecto de Scratch', ic: '🐱', laptop: true },
];
