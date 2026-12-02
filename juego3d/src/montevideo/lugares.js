/* ============================================================
   montevideo/lugares
   LAS ANCLAS DE MONTEVIDEO (época id 20, la red y la pandemia, 1995-2020: que llegue a todos): la única fuente de la geometría
   del tablero para el 3D (valle.js, piezas.js y epocas/epoca20.js la importan de aquí) y el ESPEJO de juego/src/09s-montevideo.js
   (epoca20.js avisa en la consola si no coinciden).
   Es el tablero A de la hoja juego3d/bocetos/montevideo.html (montevideo/tablero.js, TABLEROS.A): el barrio en primer plano con
   la escuela al centro de su hilera; detrás, la avenida de los saberes (la biblioteca, la casa que será estudio, la plaza con
   wifi); al fondo, en la esquina, el Palacio Salvo sobre la plaza Independencia, y la rambla que da la vuelta por los dos bordes
   del fondo con su muro de granito, el Río de la Plata detrás, el Cerro al otro lado del agua y el puerto con sus grúas.
   1 = una baldosa; x, y del motor = x, z del mundo; el fondo es la esquina de x + y chicas.
   Las anclas de los saberes del motor son a veces el CENTRO de la pieza (la biblioteca, la plaza con wifi) y a veces el sitio
   del rótulo (la escuela, la casa que será estudio, el cibercafé): las piezas guardan su centro en CENTROS (abajo).
   ============================================================ */

/* ---------- el espejo de 09s-montevideo.js (si el motor no está, valen estos) ---------- */
export const SALVO = { x: 6.6, y: 5.15, w: 2.6, d: 2.2 };          // el Palacio Salvo (1928): el héroe (no se camina)
export const PLAZA = { x: 6.6, y: 7.9 };                           // la plaza Independencia
export const CIBER = { x: 16.0, y: 14.55 };                        // 135 · el cibercafé de la esquina
export const ESCUELA = { x: 11.35, y: 12.6 };                      // 136 · la escuela con su antena (abre #red)
export const BIBLIO = { x: 9.6, y: 7.35 };                         // 137 · la biblioteca (Wikipedia)
export const WIFI = { x: 15.3, y: 7.1 };                           // 138 · la plaza con wifi (Scratch y el remix)
export const ESTUDIO = { x: 12.1, y: 8.15 };                       // 139 · la casa que será estudio (la escuela en casa)
export const VUELTA = { x: 10.4, y: 14.6 };                        // 140 · la calle que baja de la puerta de la escuela (la vuelta)
export const HERENCIA = { x: 15.75, y: 7.35 };                     // Resnick, como herencia: el remix
export const BRECHNER = { x: 11.65, y: 12.4 };                     // Miguel Brechner, hasta el cierre de las escuelas
export const MAESTRA = { x: 7.8, y: 15.9 };                        // Inés, la maestra del barrio, desde el cierre
export const CASAS = { x: 7.55, y: 13.6 };                         // el rótulo del gesto: las 12 casas
export const CIERRE = { x: 9.6, y: 13.03 };                        // el niño en el cordón con su XO: la pregunta del cierre
export const SECRETO = { x: 1.76, y: 9.6 };                        // las ofrendas a Iemanjá: el altar de atrás, junto a los tambores, en la playa de la rambla (el secreto)
export const MATERIAL = { x: 11.3, y: 12.9 };                      // los datos: la vereda de la escuela
export const ESPERA_RESNICK = { x: 15.3, y: 9.25 };                // Resnick llega por la avenida de los saberes
export const LUGAR_RESNICK = { x: 15.0, y: 7.9 };                  // y se queda junto a la plaza con wifi
/* EL BARRIO DEL GESTO (BARRIO_MVD): la escuela en (x, y), sin giro; cada casa en su sitio local */
export const BARRIO = {
  x: 10.4, y: 11.55,
  casas: [
    { id: 'A1', p: [-3.05, 0] }, { id: 'A2', p: [-2.05, 0] }, { id: 'A3', p: [2.05, 0] }, { id: 'A4', p: [3.05, 0] },
    { id: 'B1', p: [-4.35, 3] }, { id: 'B2', p: [-3.35, 3] }, { id: 'B3', p: [-2.35, 3] }, { id: 'B4', p: [-1.35, 3] },
    { id: 'C1', p: [1.35, 3] }, { id: 'C2', p: [2.35, 3] }, { id: 'C3', p: [3.35, 3] }, { id: 'C4', p: [4.35, 3] },
  ],
  grupo: 'C2', orilla: ['A1', 'A4', 'B1', 'C4'],
  lineas: [
    { a: 'A1', b: 'A2', desde: 0 }, { a: 'B3', b: 'B4', desde: 0 }, { a: 'C2', b: 'C3', desde: 0 },
    { a: 'A2', b: 'B3', desde: 136 }, { a: 'A3', b: 'C2', desde: 136 }, { a: 'C1', b: 'C2', desde: 136 }, { a: 'B2', b: 'B3', desde: 136 },
    { a: 'B4', b: 'C1', desde: 137 }, { a: 'A3', b: 'A4', desde: 137 },
    { a: 'B1', b: 'B2', desde: 138 }, { a: 'C3', b: 'C4', desde: 138 },
  ],
  conexion: {
    llegada: { A1: 'tele', A2: 'radio', A3: 'tele', A4: 'nada', B1: 'nada', B2: 'tele', B3: 'radio', B4: 'tele', C1: 'tele', C2: 'celular', C3: 'radio', C4: 'nada' },
    ceibal: { A1: 'tele', A2: 'laptop', A3: 'tele', A4: 'nada', B1: 'nada', B2: 'tele', B3: 'laptop', B4: 'tele', C1: 'tele', C2: 'laptop', C3: 'radio', C4: 'nada' },
    media: { A1: 'tele', A2: 'laptop', A3: 'laptop', A4: 'celular', B1: 'nada', B2: 'compartido', B3: 'laptop', B4: 'laptop', C1: 'laptop', C2: 'laptop', C3: 'celular', C4: 'radio' },
    y2020: { A1: 'tele', A2: 'laptop', A3: 'laptop', A4: 'laptop', B1: 'nada', B2: 'compartido', B3: 'laptop', B4: 'laptop', C1: 'laptop', C2: 'laptop', C3: 'celular', C4: 'tele' },
  },
};
export const enSalvo = (x, y, m = 0) => Math.abs(x - SALVO.x) < SALVO.w / 2 + m && Math.abs(y - SALVO.y) < SALVO.d / 2 + m;
export const enRio = (x, y) => x < 3.1 || y < 3.1;

/* ---------- lo que suma el 3D (no está en el motor) ---------- */
/* LA PLAYA DE LA RAMBLA (licencia: el tablero es un Montevideo comprimido; la de las ofrendas del 2 de febrero es la playa Ramírez):
   una playa chica de arena del lado del agua del muro de la izquierda, con su escalera. zc: su centro a lo largo del muro; largo y
   ancho (lo que entra la arena seca desde la cara del muro); escalera: el centro del tramo del muro que se abre (el 11.º de los 24
   de la rambla de la izquierda, de z 10,67 a 11,33: así la playa queda a la vista también en el celular). No se camina: es agua para la grilla. */
export const PLAYA = { zc: 10.8, largo: 5.4, ancho: 2.1, escalera: 18 - 16 * 10.5 / 24 };
/* la línea del muro de la rambla de la izquierda (RAMBLAS[0]: x = c + curva · ((z − medio) / mitad)²); su cara del lado del agua, 0,09 más afuera */
export const muroIzq = z => 2.55 + 0.3 * Math.pow((z - 10) / 8, 2);
/* EL MONUMENTO A IEMANJÁ, en la vereda de la rambla, junto a la punta de atrás de la playa (inaugurado en 1994 por iniciativa del
   movimiento afroumbandista, dato de la Intendencia de Montevideo) */
export const MONUMENTO = { x: 2.72, y: 8.1 };   // pegado al muro: los que pasean por la rambla lo rodean (epoca20, fR)
/* la casa de la orilla del borde del frente (era la del secreto viejo, la ventana de una noche de invierno): ahora, una casa más */
export const CASA_ORILLA = { x: 4.6, y: 17.15 };
/* el sitio de cada casa en el tablero (el centro de su huella) */
export const casaXY = id => { const c = BARRIO.casas.find(q => q.id === id); return { x: BARRIO.x + c.p[0], y: BARRIO.y + c.p[1] }; };
/* LOS CENTROS DE LAS PIEZAS (donde va el origen de cada una; el motor guarda la mayoría de las veces el rótulo) */
export const CENTROS = {
  ciber: { x: 16.0, y: 14.55 }, escuela: { x: BARRIO.x, y: BARRIO.y }, biblio: { x: 9.6, y: 7.35 }, wifi: { x: 15.3, y: 7.1 },
  estudio: { x: 12.1, y: 7.4 }, vuelta: { x: 10.4, y: 14.6 },
};
/* el Salvo entero (4,0 × 3,0 con sus torretas) y la plaza (3,9 × 1,8): no se camina por el Salvo; la plaza sí */
export const SALVO_CAJA = { x0: 4.55, x1: 8.65, z0: 3.6, z1: 6.75 };
export const PLAZA_CAJA = { x0: 4.65, x1: 8.55, z0: 7.0, z1: 8.8 };
/* LAS CALLES Y LAS VEREDAS del tablero A (las del barrio, en su marco, más las de la ciudad) */
const LB = (lx, lz) => [BARRIO.x + lx, BARRIO.y + lz];
export const CALLES = [
  { p: [[3.5, 3.0], [3.5, 18]], w: 0.5, k: 'costa' },                 // la calle de la rambla, por la izquierda
  { p: [[9.0, 3.5], [18, 3.5]], w: 0.5, k: 'costa' },                 // y por el fondo
  { p: [[8.7, 9.25], [18, 9.25]], w: 0.8, k: 'avenida' },             // la avenida de los saberes
  { p: [LB(-6.6, 1.6), LB(6.6, 1.6)], w: 1.1, k: 'barrio' },          // la calle de la escuela
  { p: [LB(-6.6, 4.35), LB(6.6, 4.35)], w: 0.9, k: 'barrio' },        // la del frente
  { p: [LB(0, 1.6), LB(0, 4.35)], w: 1.2, k: 'barrio' },              // la que baja de la puerta de la escuela
];
export const VEREDAS = [
  { p: [LB(-5.4, 0.75), LB(5.4, 0.75)], w: 0.5 }, { p: [LB(-5.2, 3.65), LB(-0.6, 3.65)], w: 0.5 }, { p: [LB(0.6, 3.65), LB(5.2, 3.65)], w: 0.5 },
  { p: [[8.7, 8.7], [18, 8.7]], w: 0.3 }, { p: [[8.7, 9.8], [18, 9.8]], w: 0.3 },
];
/* las manzanas del barrio: el suelo de baldosa bajo cada hilera */
export const MANZANAS = [[-3.65, -0.45, 3.65, 0.5], [-4.95, 2.55, -0.75, 3.4], [0.75, 2.55, 4.95, 3.4]].map(([a, b, c, d]) => [LB(a, b), LB(c, b), LB(c, d), LB(a, d)]);
/* LAS RAMBLAS (costa de tablero.js): el muro sigue la curva; el agua empieza bajo su cara de afuera */
export const RAMBLAS = [
  { eje: 'z', c: 2.55, t0: 2.0, t1: 18, curva: 0.3, lado: -1, faroles: 6, bancos: 3 },
  { eje: 'x', c: 2.55, t0: 2.0, t1: 18, curva: 0.3, lado: -1, faroles: 6, bancos: 2 },
];
/* la puerta de la escuela, la vereda donde se sienta el niño y la ruta de la maestra hasta cada casa (por las calles) */
export const PUERTA_ESCUELA = { x: BARRIO.x, y: BARRIO.y + 1.3 };
export const NINO = { x: BARRIO.x - 0.55, y: BARRIO.y + 1.13 };
export const EMISORA = { x: 16.9, y: 11.0 };                        // el mástil de la tele y la radio (desde el cierre)
export const FILA_COMIDA = { x: BARRIO.x + 0.55, y: BARRIO.y + 1.05 };   // la mesa de la puerta (escuelaCerrada)
/* la ruta de la maestra desde la puerta de la escuela hasta la puerta de una casa: baja por la calle del medio y dobla */
export function rutaMaestra(id) {
  const c = BARRIO.casas.find(q => q.id === id), [lx, lz] = c.p, x = BARRIO.x, y = BARRIO.y;
  if (lz < 1) return [[x, y + 1.3], [x, y + 1.6], [x + lx, y + 1.6], [x + lx, y + lz + 0.6]];   // la hilera de la escuela: por la calle de la escuela
  const lado = lx < 0 ? -0.6 : 0.6;
  return [[x, y + 1.3], [x, y + 1.6], [x + lado, y + 1.6], [x + lado, y + 4.35], [x + lx, y + 4.35], [x + lx, y + lz + 0.6]];
}

export function verificarEspejo() {
  if (typeof SALVO_MVD === 'undefined') return;
  const pares = [[SALVO, SALVO_MVD], [PLAZA, PLAZA_MVD], [CIBER, CIBER_MVD], [ESCUELA, ESCUELA_MVD], [BIBLIO, BIBLIO_MVD], [WIFI, WIFI_MVD], [ESTUDIO, ESTUDIO_MVD],
    [VUELTA, VUELTA_MVD], [HERENCIA, HERENCIA_MVD], [BRECHNER, BRECHNER_MVD], [MAESTRA, MAESTRA_MVD], [CASAS, CASAS_MVD], [CIERRE, CIERRE_MVD], [SECRETO, SECRETO_MVD],
    [MATERIAL, MATERIAL_MVD], [ESPERA_RESNICK, ESPERA_RESNICK_MVD], [LUGAR_RESNICK, LUGAR_RESNICK_MVD]];
  for (const [a, b] of pares) if (JSON.stringify(a) !== JSON.stringify(b)) console.warn('montevideo/lugares no coincide con 09s-montevideo', a, b);
  if (typeof BARRIO_MVD !== 'undefined' && (BARRIO_MVD.x !== BARRIO.x || BARRIO_MVD.y !== BARRIO.y || JSON.stringify(BARRIO_MVD.casas) !== JSON.stringify(BARRIO.casas))) console.warn('montevideo/lugares: el barrio no coincide con BARRIO_MVD');
}
