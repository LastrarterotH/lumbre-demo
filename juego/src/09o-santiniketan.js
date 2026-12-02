/* ============================================================
   09o-santiniketan
   Época 11 (la Escuela Nueva, 1900-1930, vista desde la escuela de Tagore en Santiniketan, Bengala, hacia 1922-1925;
   docs/era11-santiniketan-plan.md; en el viaje va entre París 1889 y el futuro: ORDEN_TODAS en 01-balance): la geometría
   que comparten el motor y Lumbre 3D, y los datos del gesto, PLANTAR EL AULA.
   EL TABLERO: el A de la hoja juego3d/bocetos/santiniketan.html (juego3d/src/santiniketan/tablero.js, TABLEROS.A), 16 × 16
   baldosas, x e y de 2 a 18 (la y del motor es la z del 3D); la cámara mira desde +x +y, así que el fondo es la esquina de
   x + y chicas. El templo de vidrio y la Chhatimtala (con la clase de la llegada), en alto sobre la meseta, en la esquina del
   fondo; la khoai del gesto (4 × 3 celdas de 2 baldosas) al centro; el camino de Bolpur entra por el borde izquierdo y cruza
   el tablero al pie de la meseta. Es el ESPEJO de juego3d/src/santiniketan/lugares.js (la única fuente de las anclas del 3D,
   que avisa en la consola si no coinciden). Solo geometría. 1 = una baldosa.
   ============================================================ */
const TEMPLO_SN = { x: 5.3, y: 3.65, w: 4.7, d: 3.3, alto: 3.4 };   // el Upasana Griha (1891), el templo de vidrio: el héroe, sobre la meseta
const CHHATIM_SN = [{ x: 8.93, y: 3.98 }, { x: 10.03, y: 3.22 }];  // los dos chhatim de 1863, sobre su plataforma (la Chhatimtala), a la derecha del templo
const CLASE_SN = { x: 9.2, y: 4.57 };                             // la clase de la llegada, sentada bajo el primer chhatim
const CAMPANA_SN = { x: 12.75, y: 7.3 };                          // el poste de la campana de la escuela (saber 2), al pie de los dormitorios
/* LA KHOAI: la grilla de los 12 hoyos (4 columnas × 3 filas de celdas de 2 baldosas), con sus centros; la columna 0 es la del
   lado del templo y la fila 0 la del fondo */
const KHOAI_SN = { x0: 9.4, y0: 9.6, paso: 2.0 };
function hoyoXY(i) { if (i >= 12) { const k = i - 12; return { x: SURUL_SN.x0 + k * SURUL_SN.paso, y: SURUL_SN.y }; } const c = i % 4, f = Math.floor(i / 4); return { x: KHOAI_SN.x0 + c * KHOAI_SN.paso, y: KHOAI_SN.y0 + f * KHOAI_SN.paso }; }
const SURUL_SN = { x0: 2.65, y: 14.6, paso: 1.2 };                // la fila de Surul (saber 6): cuatro hoyos más, en fila, junto a Sriniketan (entre el taller y el instituto)
const TALLER_SN = { x: 4.75, y: 11.0 };                           // 113 · Kala Bhavana y los oficios de Sriniketan
const FERIA_SN = { x: 12.45, y: 16.95 };                          // la Poush Mela de invierno: los puestos entre Singha Sadan y la biblioteca
const ESTANQUE_SN = { x: 12.1, y: 5.65, r: 0.7 };                 // el estanque con sus escalones, al pie de la meseta: el agua del riego
const FIESTAS_SN = { x: 9.55, y: 17.05 };                         // 114 · Singha Sadan: el escenario de las fiestas, con el columpio de las lluvias
const VISVA_SN = { x: 15.3, y: 17.1 };                            // 115 · la biblioteca de Visva-Bharati
const SRINIKETAN_SN = { x: 4.5, y: 17.05 };                       // 116 · el instituto de la aldea, camino de Surul
const ESCUELA_SN = { x: 14.6, y: 6.15 };                          // 112 · la escuela bajo los árboles: los dormitorios
const ASHRAM_SN = { x: 14.4, y: 3.25 };                           // 111 · el áshram: la casa Santiniketan de 1863, de dos pisos
const BOLPUR_SN = { x: 2.2, y: 7.9 };                             // el camino de la estación de Bolpur, que entra por el borde izquierdo: por ahí llegan Tagore y los visitantes
const ESPERA_TAGORE_SN = { x: 2.6, y: 7.9 };                      // Tagore, de vuelta de un viaje, al llegar por el camino de Bolpur
const LUGAR_TAGORE_SN = { x: 7.8, y: 9.0 };                       // donde se queda, recibido: junto a la khoai
const BAUL_SN = { x: 17.25, y: 13.3 };                            // el secreto: el baul junto a un fuego chico, bajo el mango del borde derecho, lejos de los puestos (noche de invierno)
const FICHA_BAUL_SN = { emoji: '🪕', titulo: 'Un fuego chico al borde de la feria', rol: 'una noche de invierno', linea: 'Lejos de los puestos, alguien con ropa de retazos canta bajito. A su lado, una ektara de una sola cuerda.' };
const HOGARES_SN = [[2.2, 7.9], [17.7, 7.9], [17.45, 15.6], [7.2, 17.8], [14.4, 4.4]];
function enTemploSn(x, y, m = 0) { const T = TEMPLO_SN; return Math.abs(x - T.x) < T.w / 2 + m && Math.abs(y - T.y) < T.d / 2 + m; }
function enEstanqueSn(x, y, m = 0) { return Math.hypot(x - ESTANQUE_SN.x, y - ESTANQUE_SN.y) < ESTANQUE_SN.r + m; }
function enKhoaiSn(x, y, m = 0) { const K = KHOAI_SN; return x > K.x0 - 1.0 - m && x < K.x0 + 3 * K.paso + 1.0 + m && y > K.y0 - 1.0 - m && y < K.y0 + 2 * K.paso + 1.0 + m; }
/* las semillas: nacen bajo los árboles grandes (los chhatim, y después los de la khoai) y en los bancales cosechados */
const SEMILLAS_SN = [{ x: 9.1, y: 4.5, r: 0.45 }, { x: 10.25, y: 4.2, r: 0.3 }];

/* EL GESTO: PLANTAR EL AULA. Lo que se planta en cada hoyo */
const PLANTAS_SN = {
  arbol: { k: 'arbol', ic: '🌳', n: 'árbol', costo: 3, dice: 'tarda, y después es un aula: un corro entero bajo su copa' },
  bancal: { k: 'bancal', ic: '🌱', n: 'bancal', costo: 1, dice: 'rinde ya: cosecha cada estación, para el taller y la feria' }
};
const ETAPAS_ARBOL_SN = ['brote', 'joven', 'grande'];
/* la política que gana (el bot y la consejera): el bosquecillo apretado del lado del templo (las columnas 0 y 1, que se tocan y
   hacen kunja), y los bancales al sol del otro lado (la columna 3 y, con Sriniketan, la fila de Surul); la columna 2, a la
   sombra del bosquecillo, al final */
const BOSQUE_SN = [0, 4, 8, 1, 5, 9];
const SOL_SN = [3, 7, 11, 12, 13, 14, 15, 2, 6, 10];
/* las seis estaciones bengalíes (ritu): la de las lluvias es la de plantar */
const RITU_LLUVIAS_SN = 1;   // barsha
const RITU_FERIA_SN = 4;     // shit: el frío trae la Poush Mela
