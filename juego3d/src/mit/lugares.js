/* ============================================================
   mit/lugares
   LAS ANCLAS DEL MIT (época id 19, la computadora en el aula, 1975-1995, vista desde el MIT, en Cambridge, a orillas del Charles:
   instruir a la tortuga): la única fuente de la geometría del tablero para el 3D (valle.js, piezas.js, maquetas.js y
   epocas/epoca19.js la importan de aquí) y el ESPEJO de juego/src/09r-mit.js (epoca19.js avisa en la consola si no coinciden).
   Es el tablero B de la hoja juego3d/bocetos/mit.html (mit/tablero.js, TABLEROS.B): el Charles por el borde del frente con
   Memorial Drive y sus veleros, que dobla por la izquierda (Boston en la otra orilla, el puente de Harvard); el Gran Domo mira al
   río sobre el patio Killian; detrás, la avenida Massachusetts y el campus que sube (el edificio 20, el Media Lab, BBN, el
   laboratorio Logo); a la derecha del domo, la sala de computación, la escuela Hennigan con su autobús y, en el césped junto a
   Memorial Drive, el gesto: los cuatro puestos, la fila, la paleta, la consejera, los disquetes y la mesa de las parejas.
   1 = una baldosa; x, y del motor = x, z del mundo; el fondo es la esquina de x + y chicas.
   SOBRE REPARTIR EL GESTO: la mitad de atrás del tablero queda vacía porque el domo con sus alas (7,8 × 5,8, de 2,6 a 3,4 de
   alto) tapa en la vista todo lo que está detrás de él; y el ala derecha llega a x = 11,1, así que a la izquierda de los puestos
   no cabe nada. Las anclas del motor quedan como en la hoja; lo que la época suma (abajo) va donde se ve.
   ============================================================ */

/* ---------- el espejo de 09r-mit.js ---------- */
export const DOMO = { x: 7.2, y: 10.0, w: 4.4, d: 3.2, alto: 3.4 };   // el Gran Domo (el edificio 10) sobre el patio Killian: el héroe (no se camina)
export const SECRETO = { x: 4.0, y: 3.2 };                           // el edificio 20: la ventana del secreto (noche de invierno)
export const MEDIALAB = { x: 8.3, y: 3.4 };                          // 134 · el Media Lab (el CD-ROM)
export const BBN = { x: 12.5, y: 3.75 };                             // 129 · BBN (la tortuga de piso)
export const LOGO = { x: 16.3, y: 3.3 };                             // 131 · el laboratorio Logo (los procedimientos y la depuración)
export const SALA = { x: 10.3, y: 7.0 };                             // 130 · la sala de computación (el modal #tortuga)
export const HENNIGAN = { x: 16.35, y: 6.95 };                       // 133 · la escuela Hennigan (la tortuga que se construye)
export const BUS = { x: 14.3, y: 5.5 };                              // el autobús amarillo de la escuela
export const PUESTOS = [{ x: 12.35, y: 9.65 }, { x: 15.1, y: 9.65 }, { x: 12.35, y: 12.05 }, { x: 14.85, y: 12.05 }];   // los cuatro puestos
export const FILA = { x: 12.3, y: 13.45 };                           // la fila de los proyectos que vienen
export const PALETA = { x: 13.6, y: 7.4 };                           // la paleta de procedimientos
export const SOLOMON = { x: 13.65, y: 10.95 };                       // Cynthia Solomon, la consejera
export const MATERIAL = { x: 11.75, y: 13.9 };                       // los disquetes (el material)
export const PAREJAS = { x: 17.15, y: 12.7 };                        // 132 · la mesa de las parejas
export const HERENCIA = { x: 17.35, y: 13.85 };                      // el libro de Vygotsky (1978)
export const ESPERA_PAPERT = { x: 2.9, y: 5.5 };                     // Papert llega por el puente de Harvard y la avenida
export const LUGAR_PAPERT = { x: 11.0, y: 10.6 };                    // donde se queda, recibido: junto a los puestos
export const CIERRE = { x: 7.2, y: 11.75 };                          // el cierre: la tortuga sale al patio
export const enDomo = (x, y, m = 0) => Math.abs(x - DOMO.x) < DOMO.w / 2 + m && Math.abs(y - DOMO.y) < DOMO.d / 2 + m;
export const enRio = (x, y) => y > 15.3 || x < 1.3;

/* ---------- lo que suma el 3D (no está en el motor) ---------- */
/* el conjunto del domo con sus alas (domo.js: 7,8 × 5,8 desde el pie del pórtico; las alas bajan hasta z = 13,0) */
export const DOMO_CONJUNTO = { x0: 3.3, x1: 11.1, y0: 7.2, y1: 13.0 };
export const enDomoConjunto = (x, y, m = 0) => x > DOMO_CONJUNTO.x0 - m && x < DOMO_CONJUNTO.x1 + m && y > DOMO_CONJUNTO.y0 - m && y < DOMO_CONJUNTO.y1 + m && !(y > 10.6 + m && x > 4.3 - m && x < 10.1 + m);   // el patio entre las alas sí se camina
/* la tortuga de piso de la llegada: la gran hoja de papel en el patio Killian, con el teletipo y su cable (tablero.js, llegada) */
export const PATIO_TORTUGA = { x: 7.75, y: 12.05 };
/* las calles del tablero B (TABLEROS.B.calles): Memorial Drive, su vuelta por la orilla y la avenida Massachusetts */
export const CALLES = [
  { p: [[2.0, 14.45], [18, 14.45]], w: 0.56 },
  { p: [[1.9, 3.6], [1.9, 14.45]], w: 0.42 },
  { p: [[-3, 5.5], [18, 5.5]], w: 0.8 },
];
export const VEREDA = { p: [[11.35, 6.0], [11.35, 14.1]], w: 0.24 };

export function verificarEspejo() {
  if (typeof DOMO_MIT === 'undefined') return;
  const pares = [[DOMO, DOMO_MIT], [SECRETO, SECRETO_MIT], [MEDIALAB, MEDIALAB_MIT], [BBN, BBN_MIT], [LOGO, LOGO_MIT], [SALA, SALA_MIT], [HENNIGAN, HENNIGAN_MIT],
    [BUS, BUS_MIT], [PUESTOS, PUESTOS_MIT], [FILA, FILA_MIT], [PALETA, PALETA_MIT], [SOLOMON, SOLOMON_MIT], [MATERIAL, MATERIAL_MIT], [PAREJAS, PAREJAS_MIT],
    [HERENCIA, HERENCIA_MIT], [ESPERA_PAPERT, ESPERA_PAPERT_MIT], [LUGAR_PAPERT, LUGAR_PAPERT_MIT], [CIERRE, CIERRE_MIT]];
  for (const [a, b] of pares) if (JSON.stringify(a) !== JSON.stringify(b)) console.warn('mit/lugares no coincide con 09r-mit', a, b);
}
