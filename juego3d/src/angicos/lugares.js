/* ============================================================
   angicos/lugares
   LAS ANCLAS DE ANGICOS (época id 13, la posguerra: televisión y alfabetización, vista desde Angicos, en el sertón del Rio
   Grande do Norte, en el verano de 1963: las 40 horas de Freire): la única fuente de la geometría del tablero para el 3D
   (valle.js, piezas.js, maquetas.js y epocas/epoca13.js la importan de aquí) y el ESPEJO de juego/src/09q-angicos.js (epoca13.js
   avisa en la consola si no coinciden). Es el tablero A de la hoja juego3d/bocetos/angicos.html (angicos/tablero.js,
   TABLEROS.A): la calle de tierra sube en diagonal desde la esquina del frente hasta la plaza de la Matriz, al fondo, con el
   Pico do Cabugi detrás; a media calle, la sala del círculo; los cuatro círculos del gesto (la casa, el árbol, la cárcel, el
   patio) y el MURAL de las familias silábicas. 1 = una baldosa; x, y del motor = x, z del mundo; el fondo es la esquina de
   x + y chicas. Las anclas son las de la hoja: este archivo no mueve nada.
   ============================================================ */

/* EL HÉROE: la Matriz de São José en su plaza (no se camina) */
export const MATRIZ = { x: 6.9, y: 6.9, w: 3.6, d: 3.0, alto: 3.4 };
export const MURAL = { x: 9.7, y: 4.1 };                 // el mural de las familias silábicas: el marcador de progreso
export const SALA = { x: 8.6, y: 8.3 };                  // 126 · la sala del círculo: la ficha de la palabra encendida en la pared (el modal #palabra)
export const HORA40 = { x: 12.8, y: 6.7 };               // 128 · la plaza de la hora 40, con su estrado (la mesa de las firmas)
export const ESCUCHAR = { x: 4.5, y: 8.7 };              // 124 · escuchar al pueblo (el levantamiento del universo vocabular)
export const CAMPANA = { x: 4.0, y: 11.9 };              // 123 · la campaña y la cartilla (la escuela aislada de 1947)
export const FICHAS = { x: 4.0, y: 16.2 };               // 125 · las fichas de cultura
export const PASOS = { x: 15.5, y: 5.0 };                // 127 · pasos chicos (la herencia de Skinner: la teleaula)
export const FERIA = { x: 14.0, y: 3.8 };                // la feria del sábado
export const GUERRA = { x: 16.3, y: 7.8 };               // Marcos Guerra, el consejero
export const ESPERA_FREIRE = { x: 16.0, y: 6.3 };        // Paulo Freire llega por el camino de Natal
export const LUGAR_FREIRE = { x: 9.6, y: 9.6 };          // recibido: junto a la sala del círculo
export const MATERIAL = { x: 12.4, y: 16.9 };            // las palabras (el material), a mano del pulgar
export const SECRETO = { x: 8.5, y: 17.0 };              // la última casa, la que da a la caatinga: la benzedeira (al caer la tarde, en la seca)
export const HOGARES = [[6.2, 15.4], [10.6, 18.2], [15.2, 13.0], [12.0, 11.4], [17.0, 15.2]];
/* LOS CUATRO CÍRCULOS DEL GESTO: el rótulo (x, y) y la puerta (px, py) */
export const CIRCULOS = [
  { k: 'casa', n: 'el círculo de la casa', x: 5.5, y: 11.9, px: 7.5, py: 14.1 },
  { k: 'arbol', n: 'el círculo del árbol', x: 9.8, y: 13.9, px: 11.8, py: 16.1 },
  { k: 'carcel', n: 'el círculo de la cárcel', x: 14.1, y: 9.7, px: 16.1, py: 11.8 },
  { k: 'patio', n: 'el círculo del patio', x: 14.2, y: 14.2, px: 16.3, py: 16.3 },
];

/* MATRIZ (espejo de MATRIZ_AN) es el punto del rótulo, ante la fachada; el CUERPO de la Matriz en 3D va más atrás, girado π/4 de cara a
   la cámara (piezas.js: CENTROS.matriz, ×1,4): 3,1 de ancho de fachada y 4,3 de nave hacia el fondo */
export const MATRIZ_CUERPO = { x: 4.81, y: 4.81, ancho: 3.1, largo: 4.3 };
export const enMatriz = (x, y, m = 0) => { const C = MATRIZ_CUERPO, u = (x - y) / Math.SQRT2 - (C.x - C.y) / Math.SQRT2, v = (x + y - C.x - C.y) / Math.SQRT2; return Math.abs(u) < C.ancho / 2 + m && Math.abs(v) < C.largo / 2 + m; };

export function verificarEspejo() {
  if (typeof MATRIZ_AN === 'undefined') return;
  const pares = [[MATRIZ, MATRIZ_AN], [MURAL, MURAL_AN], [SALA, SALA_AN], [HORA40, HORA40_AN], [ESCUCHAR, ESCUCHAR_AN], [CAMPANA, CAMPANA_AN], [FICHAS, FICHAS_AN], [PASOS, PASOS_AN],
    [FERIA, FERIA_AN], [GUERRA, GUERRA_AN], [ESPERA_FREIRE, ESPERA_FREIRE_AN], [LUGAR_FREIRE, LUGAR_FREIRE_AN], [MATERIAL, MATERIAL_AN], [SECRETO, SECRETO_AN], [HOGARES, HOGARES_AN], [CIRCULOS, CIRCULOS_AN]];
  for (const [a, b] of pares) if (JSON.stringify(a) !== JSON.stringify(b)) console.warn('angicos/lugares no coincide con 09q-angicos', a, b);
}
