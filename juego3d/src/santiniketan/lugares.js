/* ============================================================
   santiniketan/lugares
   LAS ANCLAS DE SANTINIKETAN (época id 11, la escuela de Tagore, hacia 1922-1925): la única fuente de la geometría del
   tablero para el 3D (valle.js, piezas.js, maquetas.js y epocas/epoca11.js la importan de aquí) y el ESPEJO de
   juego/src/09o-santiniketan.js (epoca11.js avisa en la consola si no coinciden). Es el tablero A de la hoja
   juego3d/bocetos/santiniketan.html (santiniketan/tablero.js, TABLEROS.A): el templo de vidrio con la Chhatimtala, en alto
   sobre la meseta de laterita, en la esquina del fondo; la khoai del gesto al centro (4 × 3 celdas de 2 baldosas); el camino
   de Bolpur que entra por el borde izquierdo (z ≈ 7,9) y cruza el tablero al pie de la meseta; los edificios de los seis
   saberes alrededor. 1 = una baldosa; x, y del motor = x, z del mundo; el fondo es la esquina de x + y chicas.
   CAMBIOS RESPECTO DE LA HOJA (para que quepa lo que el motor tiene y la hoja no): la fila de Surul (los hoyos 12-15, que se
   abren con el saber 6) va entre Kala Bhavana y Sriniketan, junto a Sriniketan, donde la hoja ponía la feria; la Poush Mela
   pasa al hueco del frente entre Singha Sadan y la biblioteca, y el depósito de semillas al pie del camino de la izquierda;
   el estanque del riego (que la hoja A no tenía) va al pie de la meseta, junto a los dormitorios; el baul, al borde derecho,
   bajo el mango, lejos de los puestos (el plan: «lejos de los puestos, bajo un árbol del borde»).
   ============================================================ */

/* el relieve (para valle.js): la meseta del templo, el río Kopai detrás del borde del fondo, la losa */
export const MESETA = { x0: 1.1, x1: 11.2, z0: 0.9, z1: 7.1, h: 0.6, b: 0.3 };
export const RIO = { lado: 'z', k0: 0.9, r0: -0.7, r1: -2.0 };
export const LOSA = { x0: -2.4, z0: -3.2 };
/* los caminos de tierra roja de la hoja (polilíneas [x, z] y su ancho), más el de Surul */
export const CAMINOS = [
  { p: [[-2.4, 7.9], [17.7, 7.9]], w: 0.85 },        // el camino de Bolpur, al pie de la meseta
  { p: [[5.3, 7.0], [5.3, 7.9]], w: 1.1 },           // la escalera del templo
  { p: [[10.0, 6.3], [10.0, 7.9]], w: 0.8 },         // la rampa de la Chhatimtala
  { p: [[7.2, 7.9], [7.2, 18]], w: 0.7 },            // el de la izquierda de la khoai
  { p: [[7.2, 15.6], [18, 15.6]], w: 0.7 },          // el del frente
  { p: [[17.45, 7.9], [17.45, 15.6]], w: 0.55 },     // el de la derecha
  { p: [[14.4, 4.4], [14.4, 7.9]], w: 0.55 },        // el de la casa Santiniketan
];

/* EL HÉROE: el Upasana Griha (1891) sobre la meseta, con la Chhatimtala a su derecha y, bajo el primer chhatim, la clase de la
   llegada. TEMPLO es el centro del plinto (4,7 × 3,3); el grupo del templo de templo.js va en (TEMPLO.x, alto de la meseta, TEMPLO.y) */
export const TEMPLO = { x: 5.3, y: 3.65, w: 4.7, d: 3.3, alto: 3.4 };
export const CHHATIMTALA = { x: 9.45, y: 3.7, w: 2.0, d: 1.7 };
export const CHHATIM = [{ x: 8.93, y: 3.98 }, { x: 10.03, y: 3.22 }];
export const CLASE = { x: 9.2, y: 4.57 };
export const ESCALERA = { x: 5.3, y: 7.15 };
/* LA KHOAI: 4 columnas × 3 filas de celdas de 2 baldosas (la columna 0, la del lado del templo; la fila 0, la del fondo) y la
   fila de Surul (cuatro celdas de 1,2 en fila, junto a Sriniketan). hoyoXY(i) como en el motor */
export const KHOAI = { x0: 9.4, y0: 9.6, paso: 2.0, centro: { x: 12.4, y: 11.6 }, w: 8.8, d: 6.8 };
export const SURUL = { x0: 2.65, y: 14.6, paso: 1.2 };
export function hoyoXY(i) { if (i >= 12) { const k = i - 12; return { x: SURUL.x0 + k * SURUL.paso, y: SURUL.y }; } const c = i % 4, f = Math.floor(i / 4); return { x: KHOAI.x0 + c * KHOAI.paso, y: KHOAI.y0 + f * KHOAI.paso }; }
/* los seis saberes: el centro de su pieza, su giro y su escala (los de la hoja) y su huella en la etapa 3 (w × d antes de girar) */
export const SABERES = {
  ashram: { i: 111, x: 14.4, y: 3.25, ry: 0, esc: 0.85, w: 3.8, d: 2.4 },                 // la casa Santiniketan de 1863
  escuela: { i: 112, x: 14.6, y: 6.15, ry: 0, esc: 0.8, w: 4.1, d: 2.3 },                  // la escuela bajo los árboles: los dormitorios
  taller: { i: 113, x: 4.75, y: 11.0, ry: Math.PI / 2, esc: 0.78, w: 5.0, d: 3.6 },        // Kala Bhavana y los oficios
  fiestas: { i: 114, x: 9.55, y: 17.05, ry: 0, esc: 0.8, w: 3.5, d: 2.2 },                 // Singha Sadan y las fiestas de las estaciones
  visva: { i: 115, x: 15.3, y: 17.1, ry: 0, esc: 0.8, w: 3.4, d: 1.8 },                   // la biblioteca de Visva-Bharati
  sriniketan: { i: 116, x: 4.5, y: 17.05, ry: 0, esc: 0.78, w: 5.4, d: 2.3 },             // el instituto de la aldea, camino de Surul
};
export const ASHRAM = { x: 14.4, y: 3.25 };
export const ESCUELA = { x: 14.6, y: 6.15 };
export const CAMPANA = { x: 12.75, y: 7.3 };           // el poste de la campana, al pie de los dormitorios, junto al camino
export const TALLER = { x: 4.75, y: 11.0 };
export const FIESTAS = { x: 9.55, y: 17.05 };
export const VISVA = { x: 15.3, y: 17.1 };
export const SRINIKETAN = { x: 4.5, y: 17.05 };
export const FERIA = { x: 12.45, y: 16.95 };          // la Poush Mela de invierno: los puestos entre Singha Sadan y la biblioteca
export const ESTANQUE = { x: 12.1, y: 5.65, r: 0.7 };  // el estanque con sus escalones, al pie de la meseta: el agua del riego
export const DEPOSITO_SEMILLAS = { x: 7.85, y: 16.45 }; // el saco y el cesto de las semillas (adorno: las luces nacen bajo los árboles)
export const HERENCIAS = { x: 17.2, y: 16.7 };
/* la gente que espera o se queda */
export const BOLPUR = { x: 2.2, y: 7.9 };              // por donde entra el camino de la estación de Bolpur (el borde izquierdo)
export const ESPERA_TAGORE = { x: 2.6, y: 7.9 };       // Tagore, de vuelta de un viaje, al llegar por el camino de Bolpur
export const LUGAR_TAGORE = { x: 7.8, y: 9.0 };        // recibido, se queda junto a la khoai
export const PRATIMA = { x: 6.6, y: 13.4 };            // Pratima Devi, la consejera, entre el taller y la khoai
export const BAUL = { x: 17.25, y: 13.3 };             // el secreto: el baul y su fuego chico, al borde derecho, bajo el mango
export const MANGO = { x: 17.5, y: 12.0 };
export const HOGARES = [[2.2, 7.9], [17.7, 7.9], [17.45, 15.6], [7.2, 17.8], [14.4, 4.4]];
/* la querencia de las semillas: bajo los dos chhatim (el motor suma los árboles grandes de la khoai) */
export const SEMILLAS = [{ x: 9.1, y: 4.5, r: 0.45 }, { x: 10.25, y: 4.2, r: 0.3 }];

export const enTemplo = (x, y, m = 0) => Math.abs(x - TEMPLO.x) < TEMPLO.w / 2 + m && Math.abs(y - TEMPLO.y) < TEMPLO.d / 2 + m;
export const enEstanque = (x, y, m = 0) => Math.hypot(x - ESTANQUE.x, y - ESTANQUE.y) < ESTANQUE.r + m;
export const enKhoai = (x, y, m = 0) => x > KHOAI.x0 - 1.0 - m && x < KHOAI.x0 + 3 * KHOAI.paso + 1.0 + m && y > KHOAI.y0 - 1.0 - m && y < KHOAI.y0 + 2 * KHOAI.paso + 1.0 + m;

export function verificarEspejo() {
  if (typeof TEMPLO_SN === 'undefined') return;
  const pares = [[{ x: TEMPLO.x, y: TEMPLO.y }, { x: TEMPLO_SN.x, y: TEMPLO_SN.y }], [CHHATIM, CHHATIM_SN], [CLASE, CLASE_SN], [CAMPANA, CAMPANA_SN], [{ x0: KHOAI.x0, y0: KHOAI.y0, paso: KHOAI.paso }, KHOAI_SN],
    [SURUL, SURUL_SN], [TALLER, TALLER_SN], [FERIA, FERIA_SN], [ESTANQUE, ESTANQUE_SN], [FIESTAS, FIESTAS_SN], [VISVA, VISVA_SN], [SRINIKETAN, SRINIKETAN_SN], [ESCUELA, ESCUELA_SN],
    [ASHRAM, ASHRAM_SN], [BOLPUR, BOLPUR_SN], [ESPERA_TAGORE, ESPERA_TAGORE_SN], [LUGAR_TAGORE, LUGAR_TAGORE_SN], [BAUL, BAUL_SN], [HOGARES, HOGARES_SN], [SEMILLAS, SEMILLAS_SN]];
  for (const [a, b] of pares) if (JSON.stringify(a) !== JSON.stringify(b)) console.warn('santiniketan/lugares no coincide con 09o-santiniketan', a, b);
  if (typeof window.hoyoXY === 'function') for (let i = 0; i < 16; i++) { const a = hoyoXY(i), b = window.hoyoXY(i); if (Math.abs(a.x - b.x) > 1e-6 || Math.abs(a.y - b.y) > 1e-6) console.warn('santiniketan/lugares: el hoyo', i, 'no coincide', a, b); }
}
