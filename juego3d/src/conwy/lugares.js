/* ============================================================
   conwy/lugares
   LAS ANCLAS DE CONWY (época id 12, la radio y la Segunda Guerra Mundial, desde septiembre de 1939): la única fuente de la
   geometría del tablero para el 3D (valle.js, piezas.js, maquetas.js y epocas/epoca12.js la importan de aquí) y el ESPEJO de
   juego/src/09p-conwy.js (epoca12.js avisa en la consola si no coinciden). Es el tablero A de la hoja juego3d/bocetos/conwy.html
   (conwy/tablero.js, TABLEROS.A): el castillo de Eduardo I sobre su roca a lo largo del borde izquierdo del fondo; el estuario
   detrás, con los dos puentes, que se abre al mar a la derecha; la vía que baja del portal del puente tubular a la estación y
   sigue hasta el borde del frente; el pueblo bajando hacia la cámara: la escuela, la capilla y la granja arriba, el correo y la
   casa de la radio, la sala del pueblo y las nueve casas que reciben en tres calles. 1 = una baldosa; x, y del motor = x, z
   del mundo; el fondo es la esquina de x + y chicas.
   CAMBIO RESPECTO DE LA HOJA: la barraca HORSA (saber 6, que la hoja no tenía) va entre la escuela y la sala, al este del
   estante de la herencia; el roble de la hoja en (11,3, 6,4) sobra.
   ============================================================ */

/* el relieve y el agua (para valle.js): la losa, el estuario (z de −1,95 a 1,5, y el mar a la derecha desde x = 12,6), la loma
   de la granja, el castillo sobre su roca (con su giro de la hoja) */
export const LOSA = { x0: -2.6, z0: -3.6 };
export const ESTUARIO = [[[-9, -1.95], [30, -1.95], [30, 1.5], [-9, 1.5]], [[12.6, -9], [30, -9], [30, 1.5], [12.6, 1.5]]];
export const LOMA = { x: 16.3, z: 4.8, alto: 0.42, r0: 1.4, r1: 3.0 };
export const CALLES = [
  { p: [[7.75, 2.75], [18, 2.75]], w: 0.7 },       // el camino de la costa (por ahí bajan los de Gwrych a la granja)
  { p: [[7.75, 2.75], [7.75, 18]], w: 0.72 },      // el camino de la estación, junto a la vía
  { p: [[7.75, 10.55], [18, 10.55]], w: 0.8 },     // la calle mayor (por ahí llega Susan Isaacs)
  { p: [[7.75, 13.07], [18, 13.07]], w: 0.58 },
  { p: [[7.75, 15.56], [18, 15.56]], w: 0.58 },
  { p: [[11.95, 2.75], [11.95, 10.55]], w: 0.56 },
];

/* EL HÉROE: el castillo (su caja no se camina) y su rótulo */
export const CASTILLO = { x: 4.0, y: 5.6, x0: 1.9, x1: 6.1, y0: 2.0, y1: 10.7, alto: 3.3, ry: Math.PI / 2 };
export const ROTULO_CASTILLO = { x: 5.9, y: 6.0 };
export const MURALLA = [[2.25, 15.35], [5.45, 15.35]];
/* la vía y el tren: el portal del puente tubular, las dos vías (x) y la estación con su andén */
export const TUBULAR = { x: 6.6, y: 1.9 };
export const VIA = [6.25, 6.99];
export const ESTACION = { x: 4.84, y: 12.6 };
export const ANDEN = { x: 5.5, y: 11.7 };
/* el pueblo: los edificios de los saberes (centro y rótulo) */
export const ESCUELA = { x: 10.0, y: 4.0, rx: 10.0, ry: 5.6 };     // 119 · el turno doble (con la antena de la radio escolar, 117)
export const CAPILLA = { x: 13.35, y: 4.05, rx: 13.4, ry: 5.3 };
export const GRANJA = { x: 16.2, y: 4.45, rx: 16.3, ry: 5.7 };     // 121 · entrenar a millones
export const CORREOS = { x: 14.2, y: 8.4, rx: 13.9, ry: 9.1 };     // 120 · lo que dicen los niños (sus cartas)
export const RADIO = { x: 16.75, y: 7.95, rx: 16.9, ry: 8.8 };     // 117 · la radio escolar
export const SECRETO = { x: 17.1, y: 6.9 };                         // la radio sola, de noche en invierno (la rendija ámbar)
export const HORSA = { x: 10.6, y: 6.5 };                           // 122 · la barraca HORSA (la secundaria para todos), junto a la escuela
export const SALA = { x: 9.9, y: 8.2, rx: 9.2, ry: 9.6 };           // la sala del pueblo: ¿dónde vivirá? (el modal #alojar)
export const READING = { x: 9.9, y: 10.05 };                        // Lady Reading, la consejera, ante la sala
export const ESPERA_ISAACS = { x: 17.25, y: 10.55 };                // Susan Isaacs llega por la calle mayor, desde el borde derecho
export const LUGAR_ISAACS = { x: 11.0, y: 10.2 };                   // donde se queda, recibida: junto a la sala
export const GWRYCH = { x: 14.7, y: 2.75 };                         // los jóvenes de Gwrych, por el camino de la costa
export const BUZON = { x: 8.05, y: 17.25 };                         // el buzón rojo: las cartas
export const HERENCIA = { x: 8.75, y: 6.3 };
export const HOGARES = [[8.6, 12.2], [11.2, 12.4], [14.6, 12.3], [11.4, 14.7], [14.8, 17.2]];
/* LAS NUEVE CASAS QUE RECIBEN: tipo, centro y puerta (el escalón donde se sienta el que extraña su casa), en tres calles */
export const CASAS = [
  { k: 'libros1', tipo: 'libros', x: 9.6, y: 11.45, px: 9.6, py: 12.0 },
  { k: 'granja1', tipo: 'granja', x: 12.9, y: 11.45, px: 13.1, py: 12.0 },
  { k: 'galesa1', tipo: 'galesa', x: 16.2, y: 11.45, px: 16.2, py: 12.0 },
  { k: 'hermanos1', tipo: 'hermanos', x: 9.4, y: 13.95, px: 9.4, py: 14.5 },
  { k: 'tienda', tipo: 'tienda', x: 13.4, y: 13.95, px: 13.6, py: 14.5 },
  { k: 'libros2', tipo: 'libros', x: 16.4, y: 13.95, px: 16.4, py: 14.5 },
  { k: 'galesa2', tipo: 'galesa', x: 9.5, y: 16.45, px: 9.5, py: 17.0 },
  { k: 'granja2', tipo: 'granja', x: 12.8, y: 16.45, px: 13.0, py: 17.0 },
  { k: 'hermanos2', tipo: 'hermanos', x: 15.9, y: 16.45, px: 15.9, py: 17.0 },
];

export const enCastillo = (x, y, m = 0) => x > CASTILLO.x0 - m && x < CASTILLO.x1 + m && y > CASTILLO.y0 - m && y < CASTILLO.y1 + m;
export const enCasa = (x, y, m = 0) => CASAS.some(c => Math.abs(x - c.x) < 0.75 + m && Math.abs(y - c.y) < 0.55 + m);

export function verificarEspejo() {
  if (typeof CASTILLO_CW === 'undefined') return;
  const sin = ({ ry, ...r }) => r;
  const pares = [[sin(CASTILLO), CASTILLO_CW], [ROTULO_CASTILLO, ROTULO_CASTILLO_CW], [TUBULAR, TUBULAR_CW], [VIA, VIA_CW], [ESTACION, ESTACION_CW], [ANDEN, ANDEN_CW],
    [ESCUELA, ESCUELA_CW], [CAPILLA, CAPILLA_CW], [GRANJA, GRANJA_CW], [CORREOS, CORREOS_CW], [RADIO, RADIO_CW], [SECRETO, SECRETO_CW], [HORSA, HORSA_CW], [SALA, SALA_CW],
    [READING, READING_CW], [ESPERA_ISAACS, ESPERA_ISAACS_CW], [LUGAR_ISAACS, LUGAR_ISAACS_CW], [GWRYCH, GWRYCH_CW], [BUZON, BUZON_CW], [HERENCIA, HERENCIA_CW],
    [MURALLA, MURALLA_CW], [HOGARES, HOGARES_CW], [CASAS, CASAS_CW]];
  for (const [a, b] of pares) if (JSON.stringify(a) !== JSON.stringify(b)) console.warn('conwy/lugares no coincide con 09p-conwy', a, b);
}
