/* ============================================================
   exposicion/lugares
   La geometría de la Exposición de 1889 (época id 10) que el 3D necesita sin depender del motor cargado (el laboratorio de
   etapas, juego3d/qa.html, arma las piezas sin el motor). Es el ESPEJO de juego/src/09h-exposicion.js, que a su vez copia
   las anclas de exposicion/piezas.js (el tablero C, la verdad): si se mueve algo aquí, se mueve allá (epoca10.js avisa en
   la consola si no coinciden). 1 = una baldosa; x, y del motor = x, z del mundo.
   ============================================================ */

export const TORRE = { x: 10, y: 10, lado: 6.3, alto: 15 };
export const SENA = { a0: 29.44, a1: 32.56 };
export const IENA = { x: 15.5, y: 15.5, ancho: 0.8 };
export const MUELLE = { x: 15.45, y: 13.0 };
export const CAMPO = { x0: 6.83, y0: 6.83, x1: 13.17, y1: 13.17 };
export const PALACIO = { x: 14.93, y: 4.58, w: 5.45, d: 3.55 };
export const PUERTA_PALACIO = { x: 14.6, y: 6.2 };
export const NORMAL = { x: 4.9, y: 16.0 };
export const PATIO_NORMAL = { x: 4.9, y: 16.4 };
export const ANDEN = { x: 4.84, y: 17.07 };
export const PRUSIA = { x: 15.3, y: 7.63, w: 1.85, d: 2.36 };
export const KINDER = { x: 4.39, y: 9.99, w: 3.01, d: 3.33 };
export const LEY = { x: 10.07, y: 15.02, w: 3.4, d: 1.96 };
export const LECTURA = { x: 8.69, y: 3.25, w: 2.08, d: 2.01 };
export const CONGRESO = { x: 14.6, y: 4.0 };
export const PABELLONES = [{ k: 'argentina', n: 'el pabellón argentino', x: 16.25, y: 10.4 }, { k: 'chile', n: 'el pabellón de Chile', x: 6.0, y: 2.95 }];
export const ESPERA_SARMIENTO = { x: 15.55, y: 11.72 };
export const LUGAR_SARMIENTO = { x: 15.55, y: 11.72 };
export const KERGOMARD = { x: 2.45, y: 8.6 };
export const CAFE = { x: 10.85, y: 3.6 };
export const VENTANA_CAFE = { x: 11.05, y: 4.012, alto: 0.97 };
export const CAJAS = [{ x: 16.45, y: 12.0, r: 0.3 }, { x: 15.75, y: 13.15, r: 0.15 }, { x: 13.5, y: 6.75, r: 0.3 }];
export const HOGARES = [[17.6, 9.2], [12.3, 2.3], [2.3, 12.5], [10.6, 4.4], [16.25, 11.6]];

export const enTorre = (x, y, m = 0) => { const h = TORRE.lado / 2 + m; return Math.abs(x - TORRE.x) < h && Math.abs(y - TORRE.y) < h; };

/* las anclas de piezas.js que el motor copia (la verdad del tablero C): si alguien mueve una pieza, el aviso lo dice */
export function verificarEspejo(PZ) {
  if (typeof TORRE_EX === 'undefined') return;
  const pares = [[TORRE, TORRE_EX], [SENA, SENA_EX], [IENA, IENA_EX], [MUELLE, MUELLE_EX], [CAMPO, CAMPO_EX], [PALACIO, PALACIO_EX], [PUERTA_PALACIO, PUERTA_PALACIO_EX],
    [NORMAL, NORMAL_EX], [PATIO_NORMAL, PATIO_NORMAL_EX], [ANDEN, ANDEN_EX], [PRUSIA, PRUSIA_EX], [KINDER, KINDER_EX], [LEY, LEY_EX], [LECTURA, LECTURA_EX], [CONGRESO, CONGRESO_EX],
    [PABELLONES, PABELLONES_EX], [ESPERA_SARMIENTO, ESPERA_SARMIENTO_EX], [LUGAR_SARMIENTO, LUGAR_SARMIENTO_EX], [KERGOMARD, KERGOMARD_EX], [CAFE, CAFE_EX], [VENTANA_CAFE, VENTANA_CAFE_EX],
    [CAJAS, CAJAS_EX], [HOGARES, HOGARES_EX]];
  for (const [a, b] of pares) if (JSON.stringify(a) !== JSON.stringify(b)) console.warn('exposicion/lugares no coincide con 09h-exposicion', a, b);
  if (!PZ) return;
  /* y con las piezas: el ancla de la torre, el muelle, el baúl, el banco de Kergomard, el café, los pabellones y la lucarna */
  const F = PZ.FIJOS, W = PZ.SITIOS.ventana, cerca = (a, b) => Math.abs(a - b) < 0.011;
  const pz = [[TORRE, PZ.ANCLAS.torre], [ESPERA_SARMIENTO, { x: F.baul.x, y: F.baul.z }], [KERGOMARD, { x: F.bancoKergomard.x, y: F.bancoKergomard.z }],
    [CAFE, { x: F.cafe.x, y: F.cafe.z }], [PABELLONES[0], { x: F.argentina.x, y: F.argentina.z }], [PABELLONES[1], { x: F.chile.x, y: F.chile.z }], [VENTANA_CAFE, W],
    [CONGRESO, PZ.CUERPOS.palacio], [PUERTA_PALACIO, PZ.ANCLAS.palacio], [PATIO_NORMAL, PZ.SITIOS.normal.espera], [ANDEN, PZ.SITIOS.normal.anden[0]]];
  for (const [a, b] of pz) if (!cerca(a.x, b.x) || !cerca(a.y, b.y)) console.warn('exposicion/lugares no coincide con exposicion/piezas', a, b);
}
